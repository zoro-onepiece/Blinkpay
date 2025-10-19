use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount};

declare_id!("DAO1111111111111111111111111111111111111111");

#[program]
pub mod dao_governance {
    use super::*;

    /// Initialize the DAO
    pub fn initialize_dao(
        ctx: Context<InitializeDAO>,
        voting_period: i64,
        quorum_threshold: u64,
    ) -> Result<()> {
        let dao = &mut ctx.accounts.dao;
        dao.authority = ctx.accounts.authority.key();
        dao.token_mint = ctx.accounts.token_mint.key();
        dao.voting_period = voting_period;
        dao.quorum_threshold = quorum_threshold;
        dao.proposal_count = 0;
        dao.bump = ctx.bumps.dao;
        
        msg!("DAO initialized with {} second voting period", voting_period);
        Ok(())
    }

    /// Create a new proposal
    pub fn create_proposal(
        ctx: Context<CreateProposal>,
        title: String,
        description: String,
        proposal_type: ProposalType,
    ) -> Result<()> {
        require!(title.len() <= 200, ErrorCode::TitleTooLong);
        require!(description.len() <= 1000, ErrorCode::DescriptionTooLong);

        let dao = &mut ctx.accounts.dao;
        let proposal = &mut ctx.accounts.proposal;
        let clock = Clock::get()?;

        // Require minimum voting power to create proposal (1000 tokens)
        require!(
            ctx.accounts.proposer_token_account.amount >= 1_000_000_000_000, // 1000 tokens with 9 decimals
            ErrorCode::InsufficientVotingPower
        );

        proposal.dao = dao.key();
        proposal.proposer = ctx.accounts.proposer.key();
        proposal.title = title;
        proposal.description = description;
        proposal.proposal_type = proposal_type;
        proposal.votes_for = 0;
        proposal.votes_against = 0;
        proposal.status = ProposalStatus::Active;
        proposal.created_at = clock.unix_timestamp;
        proposal.voting_ends_at = clock.unix_timestamp + dao.voting_period;
        proposal.proposal_id = dao.proposal_count;
        proposal.bump = ctx.bumps.proposal;

        dao.proposal_count += 1;

        emit!(ProposalCreatedEvent {
            proposal_id: proposal.proposal_id,
            proposer: proposal.proposer,
            title: proposal.title.clone(),
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }

    /// Cast a vote on a proposal
    pub fn vote(
        ctx: Context<Vote>,
        support: bool,
    ) -> Result<()> {
        let proposal = &mut ctx.accounts.proposal;
        let vote_record = &mut ctx.accounts.vote_record;
        let clock = Clock::get()?;

        require!(
            proposal.status == ProposalStatus::Active,
            ErrorCode::ProposalNotActive
        );
        require!(
            clock.unix_timestamp < proposal.voting_ends_at,
            ErrorCode::VotingPeriodEnded
        );

        let voting_power = ctx.accounts.voter_token_account.amount / 1_000_000_000; // Convert to whole tokens

        if support {
            proposal.votes_for += voting_power;
        } else {
            proposal.votes_against += voting_power;
        }

        vote_record.proposal = proposal.key();
        vote_record.voter = ctx.accounts.voter.key();
        vote_record.support = support;
        vote_record.voting_power = voting_power;
        vote_record.timestamp = clock.unix_timestamp;
        vote_record.bump = ctx.bumps.vote_record;

        emit!(VoteEvent {
            proposal_id: proposal.proposal_id,
            voter: vote_record.voter,
            support,
            voting_power,
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }

    /// Finalize a proposal after voting period
    pub fn finalize_proposal(ctx: Context<FinalizeProposal>) -> Result<()> {
        let proposal = &mut ctx.accounts.proposal;
        let dao = &ctx.accounts.dao;
        let clock = Clock::get()?;

        require!(
            proposal.status == ProposalStatus::Active,
            ErrorCode::ProposalNotActive
        );
        require!(
            clock.unix_timestamp >= proposal.voting_ends_at,
            ErrorCode::VotingPeriodNotEnded
        );

        let total_votes = proposal.votes_for + proposal.votes_against;
        
        // Check if quorum reached
        if total_votes >= dao.quorum_threshold {
            // Check if majority voted for
            if proposal.votes_for > proposal.votes_against {
                proposal.status = ProposalStatus::Passed;
            } else {
                proposal.status = ProposalStatus::Rejected;
            }
        } else {
            proposal.status = ProposalStatus::Rejected;
        }

        emit!(ProposalFinalizedEvent {
            proposal_id: proposal.proposal_id,
            status: proposal.status.clone(),
            votes_for: proposal.votes_for,
            votes_against: proposal.votes_against,
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }

    /// Execute a passed proposal (simplified - would have specific execution logic)
    pub fn execute_proposal(ctx: Context<ExecuteProposal>) -> Result<()> {
        let proposal = &mut ctx.accounts.proposal;

        require!(
            proposal.status == ProposalStatus::Passed,
            ErrorCode::ProposalNotPassed
        );
        require!(
            ctx.accounts.authority.key() == ctx.accounts.dao.authority,
            ErrorCode::Unauthorized
        );

        proposal.status = ProposalStatus::Executed;

        emit!(ProposalExecutedEvent {
            proposal_id: proposal.proposal_id,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }
}

// Account Structures
#[derive(Accounts)]
pub struct InitializeDAO<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + DAO::INIT_SPACE,
        seeds = [b"dao"],
        bump
    )]
    pub dao: Account<'info, DAO>,
    
    pub token_mint: Account<'info, token::Mint>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(title: String)]
pub struct CreateProposal<'info> {
    #[account(
        mut,
        seeds = [b"dao"],
        bump = dao.bump,
    )]
    pub dao: Account<'info, DAO>,
    
    #[account(
        init,
        payer = proposer,
        space = 8 + Proposal::INIT_SPACE,
        seeds = [b"proposal", dao.proposal_count.to_le_bytes().as_ref()],
        bump
    )]
    pub proposal: Account<'info, Proposal>,
    
    #[account(
        constraint = proposer_token_account.owner == proposer.key(),
        constraint = proposer_token_account.mint == dao.token_mint
    )]
    pub proposer_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub proposer: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Vote<'info> {
    #[account(
        seeds = [b"dao"],
        bump = dao.bump,
    )]
    pub dao: Account<'info, DAO>,
    
    #[account(mut)]
    pub proposal: Account<'info, Proposal>,
    
    #[account(
        init,
        payer = voter,
        space = 8 + VoteRecord::INIT_SPACE,
        seeds = [b"vote", proposal.key().as_ref(), voter.key().as_ref()],
        bump
    )]
    pub vote_record: Account<'info, VoteRecord>,
    
    #[account(
        constraint = voter_token_account.owner == voter.key(),
        constraint = voter_token_account.mint == dao.token_mint
    )]
    pub voter_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub voter: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct FinalizeProposal<'info> {
    #[account(
        seeds = [b"dao"],
        bump = dao.bump,
    )]
    pub dao: Account<'info, DAO>,
    
    #[account(mut)]
    pub proposal: Account<'info, Proposal>,
}

#[derive(Accounts)]
pub struct ExecuteProposal<'info> {
    #[account(
        seeds = [b"dao"],
        bump = dao.bump,
    )]
    pub dao: Account<'info, DAO>,
    
    #[account(mut)]
    pub proposal: Account<'info, Proposal>,
    
    pub authority: Signer<'info>,
}

// State Accounts
#[account]
#[derive(InitSpace)]
pub struct DAO {
    pub authority: Pubkey,
    pub token_mint: Pubkey,
    pub voting_period: i64,
    pub quorum_threshold: u64,
    pub proposal_count: u64,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Proposal {
    pub dao: Pubkey,
    pub proposer: Pubkey,
    #[max_len(200)]
    pub title: String,
    #[max_len(1000)]
    pub description: String,
    pub proposal_type: ProposalType,
    pub votes_for: u64,
    pub votes_against: u64,
    pub status: ProposalStatus,
    pub created_at: i64,
    pub voting_ends_at: i64,
    pub proposal_id: u64,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct VoteRecord {
    pub proposal: Pubkey,
    pub voter: Pubkey,
    pub support: bool,
    pub voting_power: u64,
    pub timestamp: i64,
    pub bump: u8,
}

// Enums
#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum ProposalType {
    ParameterChange,
    TreasuryAllocation,
    ProtocolUpgrade,
    General,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum ProposalStatus {
    Active,
    Passed,
    Rejected,
    Executed,
}

// Events
#[event]
pub struct ProposalCreatedEvent {
    pub proposal_id: u64,
    pub proposer: Pubkey,
    pub title: String,
    pub timestamp: i64,
}

#[event]
pub struct VoteEvent {
    pub proposal_id: u64,
    pub voter: Pubkey,
    pub support: bool,
    pub voting_power: u64,
    pub timestamp: i64,
}

#[event]
pub struct ProposalFinalizedEvent {
    pub proposal_id: u64,
    pub status: ProposalStatus,
    pub votes_for: u64,
    pub votes_against: u64,
    pub timestamp: i64,
}

#[event]
pub struct ProposalExecutedEvent {
    pub proposal_id: u64,
    pub timestamp: i64,
}

// Errors
#[error_code]
pub enum ErrorCode {
    #[msg("Title is too long (max 200 characters)")]
    TitleTooLong,
    #[msg("Description is too long (max 1000 characters)")]
    DescriptionTooLong,
    #[msg("Insufficient voting power to create proposal")]
    InsufficientVotingPower,
    #[msg("Proposal is not active")]
    ProposalNotActive,
    #[msg("Voting period has ended")]
    VotingPeriodEnded,
    #[msg("Voting period has not ended")]
    VotingPeriodNotEnded,
    #[msg("Proposal has not passed")]
    ProposalNotPassed,
    #[msg("Unauthorized")]
    Unauthorized,
}
