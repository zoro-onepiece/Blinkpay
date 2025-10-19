use anchor_lang::prelude::*;
use anchor_spl::token::{self, Burn, Mint, MintTo, Token, TokenAccount, Transfer};

declare_id!("StbPKR111111111111111111111111111111111111");

#[program]
pub mod stablepkr {
    use super::*;

    /// Initialize the StablePKR token program
    pub fn initialize(
        ctx: Context<Initialize>,
        reserve_ratio_bps: u16, // basis points (10000 = 100%)
    ) -> Result<()> {
        let state = &mut ctx.accounts.state;
        state.authority = ctx.accounts.authority.key();
        state.mint = ctx.accounts.mint.key();
        state.reserve_ratio_bps = reserve_ratio_bps;
        state.total_supply = 0;
        state.reserve_balance = 0;
        state.paused = false;
        state.bump = ctx.bumps.state;
        
        msg!("StablePKR initialized with reserve ratio: {}%", reserve_ratio_bps / 100);
        Ok(())
    }

    /// Mint new StablePKR tokens (requires proof of reserves)
    pub fn mint_stablepkr(
        ctx: Context<MintStablePKR>,
        amount: u64,
        reserve_proof: [u8; 32], // Hash of reserve proof
    ) -> Result<()> {
        let state = &mut ctx.accounts.state;
        
        require!(!state.paused, ErrorCode::ProgramPaused);
        require!(
            ctx.accounts.authority.key() == state.authority,
            ErrorCode::Unauthorized
        );

        // Verify reserve backing
        let required_reserve = (amount as u128)
            .checked_mul(state.reserve_ratio_bps as u128)
            .unwrap()
            .checked_div(10000)
            .unwrap() as u64;

        require!(
            state.reserve_balance >= state.total_supply + required_reserve,
            ErrorCode::InsufficientReserves
        );

        // Mint tokens
        let seeds = &[
            b"state".as_ref(),
            &[state.bump],
        ];
        let signer = &[&seeds[..]];

        token::mint_to(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                MintTo {
                    mint: ctx.accounts.mint.to_account_info(),
                    to: ctx.accounts.recipient.to_account_info(),
                    authority: ctx.accounts.state.to_account_info(),
                },
                signer,
            ),
            amount,
        )?;

        state.total_supply = state.total_supply.checked_add(amount).unwrap();
        
        emit!(MintEvent {
            recipient: ctx.accounts.recipient.key(),
            amount,
            reserve_proof,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Burn StablePKR tokens
    pub fn burn_stablepkr(ctx: Context<BurnStablePKR>, amount: u64) -> Result<()> {
        let state = &mut ctx.accounts.state;
        
        require!(!state.paused, ErrorCode::ProgramPaused);

        token::burn(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Burn {
                    mint: ctx.accounts.mint.to_account_info(),
                    from: ctx.accounts.from.to_account_info(),
                    authority: ctx.accounts.authority.to_account_info(),
                },
            ),
            amount,
        )?;

        state.total_supply = state.total_supply.checked_sub(amount).unwrap();

        emit!(BurnEvent {
            burner: ctx.accounts.authority.key(),
            amount,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Update reserve balance (called by oracle or admin)
    pub fn update_reserves(
        ctx: Context<UpdateReserves>,
        new_reserve_balance: u64,
        oracle_signature: [u8; 64],
    ) -> Result<()> {
        let state = &mut ctx.accounts.state;
        
        require!(
            ctx.accounts.authority.key() == state.authority,
            ErrorCode::Unauthorized
        );

        state.reserve_balance = new_reserve_balance;

        emit!(ReserveUpdateEvent {
            new_balance: new_reserve_balance,
            ratio_bps: state.reserve_ratio_bps,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Transfer tokens (with optional merchant receipt)
    pub fn transfer_with_receipt(
        ctx: Context<TransferWithReceipt>,
        amount: u64,
        receipt_data: Option<String>,
    ) -> Result<()> {
        let state = &ctx.accounts.state;
        require!(!state.paused, ErrorCode::ProgramPaused);

        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.from.to_account_info(),
                    to: ctx.accounts.to.to_account_info(),
                    authority: ctx.accounts.authority.to_account_info(),
                },
            ),
            amount,
        )?;

        emit!(TransferEvent {
            from: ctx.accounts.from.key(),
            to: ctx.accounts.to.key(),
            amount,
            receipt: receipt_data,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Pause/unpause the program (emergency)
    pub fn set_paused(ctx: Context<SetPaused>, paused: bool) -> Result<()> {
        let state = &mut ctx.accounts.state;
        
        require!(
            ctx.accounts.authority.key() == state.authority,
            ErrorCode::Unauthorized
        );

        state.paused = paused;
        
        msg!("Program paused status set to: {}", paused);
        Ok(())
    }
}

// Account Structures
#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + ProgramState::INIT_SPACE,
        seeds = [b"state"],
        bump
    )]
    pub state: Account<'info, ProgramState>,
    
    #[account(
        init,
        payer = authority,
        mint::decimals = 9,
        mint::authority = state,
    )]
    pub mint: Account<'info, Mint>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct MintStablePKR<'info> {
    #[account(
        mut,
        seeds = [b"state"],
        bump = state.bump,
    )]
    pub state: Account<'info, ProgramState>,
    
    #[account(
        mut,
        address = state.mint
    )]
    pub mint: Account<'info, Mint>,
    
    #[account(mut)]
    pub recipient: Account<'info, TokenAccount>,
    
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct BurnStablePKR<'info> {
    #[account(
        mut,
        seeds = [b"state"],
        bump = state.bump,
    )]
    pub state: Account<'info, ProgramState>,
    
    #[account(
        mut,
        address = state.mint
    )]
    pub mint: Account<'info, Mint>,
    
    #[account(mut)]
    pub from: Account<'info, TokenAccount>,
    
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct UpdateReserves<'info> {
    #[account(
        mut,
        seeds = [b"state"],
        bump = state.bump,
    )]
    pub state: Account<'info, ProgramState>,
    
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct TransferWithReceipt<'info> {
    #[account(
        seeds = [b"state"],
        bump = state.bump,
    )]
    pub state: Account<'info, ProgramState>,
    
    #[account(mut)]
    pub from: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub to: Account<'info, TokenAccount>,
    
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct SetPaused<'info> {
    #[account(
        mut,
        seeds = [b"state"],
        bump = state.bump,
    )]
    pub state: Account<'info, ProgramState>,
    
    pub authority: Signer<'info>,
}

// State
#[account]
#[derive(InitSpace)]
pub struct ProgramState {
    pub authority: Pubkey,
    pub mint: Pubkey,
    pub reserve_ratio_bps: u16,
    pub total_supply: u64,
    pub reserve_balance: u64,
    pub paused: bool,
    pub bump: u8,
}

// Events
#[event]
pub struct MintEvent {
    pub recipient: Pubkey,
    pub amount: u64,
    pub reserve_proof: [u8; 32],
    pub timestamp: i64,
}

#[event]
pub struct BurnEvent {
    pub burner: Pubkey,
    pub amount: u64,
    pub timestamp: i64,
}

#[event]
pub struct ReserveUpdateEvent {
    pub new_balance: u64,
    pub ratio_bps: u16,
    pub timestamp: i64,
}

#[event]
pub struct TransferEvent {
    pub from: Pubkey,
    pub to: Pubkey,
    pub amount: u64,
    pub receipt: Option<String>,
    pub timestamp: i64,
}

// Errors
#[error_code]
pub enum ErrorCode {
    #[msg("Unauthorized access")]
    Unauthorized,
    #[msg("Insufficient reserves to mint tokens")]
    InsufficientReserves,
    #[msg("Program is paused")]
    ProgramPaused,
}
