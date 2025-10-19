use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

declare_id!("MrchEsc1111111111111111111111111111111111111");

#[program]
pub mod merchant_escrow {
    use super::*;

    /// Create a merchant account
    pub fn create_merchant(
        ctx: Context<CreateMerchant>,
        business_name: String,
        merchant_id: String,
    ) -> Result<()> {
        require!(business_name.len() <= 100, ErrorCode::NameTooLong);
        require!(merchant_id.len() <= 50, ErrorCode::IdTooLong);

        let merchant = &mut ctx.accounts.merchant;
        merchant.owner = ctx.accounts.owner.key();
        merchant.business_name = business_name;
        merchant.merchant_id = merchant_id;
        merchant.total_processed = 0;
        merchant.invoice_count = 0;
        merchant.active = true;
        merchant.bump = ctx.bumps.merchant;

        msg!("Merchant account created: {}", merchant.business_name);
        Ok(())
    }

    /// Create an invoice with escrow
    pub fn create_invoice(
        ctx: Context<CreateInvoice>,
        amount: u64,
        description: String,
        due_date: i64,
    ) -> Result<()> {
        require!(description.len() <= 500, ErrorCode::DescriptionTooLong);

        let merchant = &mut ctx.accounts.merchant;
        let invoice = &mut ctx.accounts.invoice;
        let clock = Clock::get()?;

        invoice.merchant = merchant.key();
        invoice.customer = ctx.accounts.customer.key();
        invoice.amount = amount;
        invoice.description = description;
        invoice.status = InvoiceStatus::Pending;
        invoice.created_at = clock.unix_timestamp;
        invoice.due_date = due_date;
        invoice.invoice_number = merchant.invoice_count;
        invoice.bump = ctx.bumps.invoice;

        merchant.invoice_count += 1;

        emit!(InvoiceCreatedEvent {
            merchant: merchant.key(),
            invoice_number: invoice.invoice_number,
            amount,
            customer: invoice.customer,
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }

    /// Pay an invoice (funds go to escrow)
    pub fn pay_invoice(ctx: Context<PayInvoice>) -> Result<()> {
        let invoice = &mut ctx.accounts.invoice;

        require!(
            invoice.status == InvoiceStatus::Pending,
            ErrorCode::InvoiceNotPending
        );

        // Transfer tokens to escrow
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.customer_token_account.to_account_info(),
                    to: ctx.accounts.escrow_token_account.to_account_info(),
                    authority: ctx.accounts.customer.to_account_info(),
                },
            ),
            invoice.amount,
        )?;

        invoice.status = InvoiceStatus::Paid;
        invoice.paid_at = Some(Clock::get()?.unix_timestamp);

        emit!(InvoicePaidEvent {
            invoice_number: invoice.invoice_number,
            amount: invoice.amount,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Settle invoice (release funds to merchant)
    pub fn settle_invoice(ctx: Context<SettleInvoice>) -> Result<()> {
        let invoice = &mut ctx.accounts.invoice;
        let merchant = &mut ctx.accounts.merchant;

        require!(
            invoice.status == InvoiceStatus::Paid,
            ErrorCode::InvoiceNotPaid
        );

        let seeds = &[
            b"escrow",
            invoice.key().as_ref(),
            &[invoice.bump],
        ];
        let signer = &[&seeds[..]];

        // Transfer tokens from escrow to merchant
        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.escrow_token_account.to_account_info(),
                    to: ctx.accounts.merchant_token_account.to_account_info(),
                    authority: ctx.accounts.invoice.to_account_info(),
                },
                signer,
            ),
            invoice.amount,
        )?;

        invoice.status = InvoiceStatus::Settled;
        invoice.settled_at = Some(Clock::get()?.unix_timestamp);
        merchant.total_processed += invoice.amount;

        emit!(InvoiceSettledEvent {
            invoice_number: invoice.invoice_number,
            merchant: merchant.key(),
            amount: invoice.amount,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Refund invoice (return funds to customer)
    pub fn refund_invoice(ctx: Context<RefundInvoice>) -> Result<()> {
        let invoice = &mut ctx.accounts.invoice;
        let merchant = &ctx.accounts.merchant;

        require!(
            invoice.status == InvoiceStatus::Paid,
            ErrorCode::InvoiceNotPaid
        );
        require!(
            ctx.accounts.merchant_owner.key() == merchant.owner,
            ErrorCode::Unauthorized
        );

        let seeds = &[
            b"escrow",
            invoice.key().as_ref(),
            &[invoice.bump],
        ];
        let signer = &[&seeds[..]];

        // Transfer tokens from escrow back to customer
        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.escrow_token_account.to_account_info(),
                    to: ctx.accounts.customer_token_account.to_account_info(),
                    authority: ctx.accounts.invoice.to_account_info(),
                },
                signer,
            ),
            invoice.amount,
        )?;

        invoice.status = InvoiceStatus::Refunded;

        emit!(InvoiceRefundedEvent {
            invoice_number: invoice.invoice_number,
            amount: invoice.amount,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }
}

// Account Structures
#[derive(Accounts)]
#[instruction(business_name: String, merchant_id: String)]
pub struct CreateMerchant<'info> {
    #[account(
        init,
        payer = owner,
        space = 8 + Merchant::INIT_SPACE,
        seeds = [b"merchant", owner.key().as_ref()],
        bump
    )]
    pub merchant: Account<'info, Merchant>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CreateInvoice<'info> {
    #[account(
        mut,
        seeds = [b"merchant", merchant.owner.as_ref()],
        bump = merchant.bump,
    )]
    pub merchant: Account<'info, Merchant>,
    
    #[account(
        init,
        payer = merchant_owner,
        space = 8 + Invoice::INIT_SPACE,
        seeds = [b"invoice", merchant.key().as_ref(), merchant.invoice_count.to_le_bytes().as_ref()],
        bump
    )]
    pub invoice: Account<'info, Invoice>,
    
    /// CHECK: Customer wallet address
    pub customer: AccountInfo<'info>,
    
    #[account(mut)]
    pub merchant_owner: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct PayInvoice<'info> {
    #[account(mut)]
    pub invoice: Account<'info, Invoice>,
    
    #[account(
        init_if_needed,
        payer = customer,
        token::mint = customer_token_account.mint,
        token::authority = invoice,
        seeds = [b"escrow", invoice.key().as_ref()],
        bump
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub customer_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub customer: Signer<'info>,
    
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct SettleInvoice<'info> {
    #[account(mut)]
    pub merchant: Account<'info, Merchant>,
    
    #[account(mut)]
    pub invoice: Account<'info, Invoice>,
    
    #[account(
        mut,
        seeds = [b"escrow", invoice.key().as_ref()],
        bump,
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub merchant_token_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct RefundInvoice<'info> {
    #[account(
        seeds = [b"merchant", merchant.owner.as_ref()],
        bump = merchant.bump,
    )]
    pub merchant: Account<'info, Merchant>,
    
    #[account(mut)]
    pub invoice: Account<'info, Invoice>,
    
    #[account(
        mut,
        seeds = [b"escrow", invoice.key().as_ref()],
        bump,
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub customer_token_account: Account<'info, TokenAccount>,
    
    pub merchant_owner: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

// State Accounts
#[account]
#[derive(InitSpace)]
pub struct Merchant {
    pub owner: Pubkey,
    #[max_len(100)]
    pub business_name: String,
    #[max_len(50)]
    pub merchant_id: String,
    pub total_processed: u64,
    pub invoice_count: u64,
    pub active: bool,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Invoice {
    pub merchant: Pubkey,
    pub customer: Pubkey,
    pub amount: u64,
    #[max_len(500)]
    pub description: String,
    pub status: InvoiceStatus,
    pub created_at: i64,
    pub due_date: i64,
    pub paid_at: Option<i64>,
    pub settled_at: Option<i64>,
    pub invoice_number: u64,
    pub bump: u8,
}

// Enums
#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum InvoiceStatus {
    Pending,
    Paid,
    Settled,
    Refunded,
    Cancelled,
}

// Events
#[event]
pub struct InvoiceCreatedEvent {
    pub merchant: Pubkey,
    pub invoice_number: u64,
    pub amount: u64,
    pub customer: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct InvoicePaidEvent {
    pub invoice_number: u64,
    pub amount: u64,
    pub timestamp: i64,
}

#[event]
pub struct InvoiceSettledEvent {
    pub invoice_number: u64,
    pub merchant: Pubkey,
    pub amount: u64,
    pub timestamp: i64,
}

#[event]
pub struct InvoiceRefundedEvent {
    pub invoice_number: u64,
    pub amount: u64,
    pub timestamp: i64,
}

// Errors
#[error_code]
pub enum ErrorCode {
    #[msg("Business name is too long")]
    NameTooLong,
    #[msg("Merchant ID is too long")]
    IdTooLong,
    #[msg("Description is too long")]
    DescriptionTooLong,
    #[msg("Invoice is not in pending status")]
    InvoiceNotPending,
    #[msg("Invoice has not been paid")]
    InvoiceNotPaid,
    #[msg("Unauthorized")]
    Unauthorized,
}
