export default {
  day: 43, date: "2026-08-05", phase: 3, week: 9, weekday: "Wednesday",
  type: "lesson", title: "Solana: PDAs, Account Model & SPL Tokens",
  shortTitle: "PDAs & SPL Tokens", difficulty: "advanced",
  estimatedTime: "3.5 hours", techPills: ["rust", "blockchain"],
  topics: ["pda", "spl-tokens", "mint", "token-account", "ata", "metadata"],
  description: "Master Solana's account model and build with SPL Tokens — the foundation of all DeFi protocols and NFTs on Solana.",
  objectives: [
    "Understand Solana's account model in depth",
    "Create and mint SPL tokens",
    "Work with Associated Token Accounts",
    "Use Metaplex for NFT metadata",
    "Implement a token vault with PDA authority",
    "Read on-chain data with web3.js"
  ],
  theory: `
<h3>Solana Account Model Deep Dive</h3>
<pre><code class="language-rust">// Key Solana Account properties:
// - lamports: SOL balance (1 SOL = 1_000_000_000 lamports)
// - data: arbitrary byte array (serialized program state)
// - owner: program that controls this account
// - executable: if true, account is a program
// - rent_epoch: when rent was last collected

// SPL Token operations with Anchor
use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount};
use anchor_spl::associated_token::AssociatedToken;

#[program]
pub mod spl_demo {
    use super::*;

    // Create a new token mint (like creating an ERC-20 contract on Ethereum)
    pub fn create_token(ctx: Context<CreateToken>, decimals: u8) -> Result<()> {
        msg!("Token mint created: {}", ctx.accounts.mint.key());
        msg!("Decimals: {}", decimals);
        // Anchor handles the creation via account constraints
        Ok(())
    }

    // Mint tokens to a user's Associated Token Account
    pub fn mint_tokens(ctx: Context<MintTokens>, amount: u64) -> Result<()> {
        let cpi_accounts = token::MintTo {
            mint: ctx.accounts.mint.to_account_info(),
            to: ctx.accounts.token_account.to_account_info(),
            authority: ctx.accounts.mint_authority.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts);
        token::mint_to(cpi_ctx, amount)?;
        msg!("Minted {} tokens to {}", amount, ctx.accounts.token_account.key());
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(decimals: u8)]
pub struct CreateToken<'info> {
    #[account(
        init,
        payer = payer,
        mint::decimals = decimals,
        mint::authority = payer,  // payer can mint
        mint::freeze_authority = payer,
    )]
    pub mint: Account<'info, Mint>,

    #[account(mut)]
    pub payer: Signer<'info>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct MintTokens<'info> {
    #[account(mut)]
    pub mint: Account<'info, Mint>,

    #[account(
        init_if_needed,
        payer = mint_authority,
        associated_token::mint = mint,
        associated_token::authority = recipient,
    )]
    pub token_account: Account<'info, TokenAccount>,

    pub recipient: SystemAccount<'info>,
    #[account(mut)] pub mint_authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}
</code></pre>
  `,
  resources: [
    { title: "SPL Token Program Docs", url: "https://spl.solana.com/token", type: "official" },
    { title: "Metaplex Token Metadata", url: "https://developers.metaplex.com/token-metadata", type: "official" },
    { title: "Solana Account Model", url: "https://docs.solana.com/developing/programming-model/accounts", type: "official" },
    { title: "ATA (Associated Token Account)", url: "https://spl.solana.com/associated-token-account", type: "official" }
  ],
  exercises: [
    { title: "Create Your Own SPL Token", description: "Deploy a new SPL token with name, symbol, and logo. Mint 1 million tokens to your wallet. Transfer some to another devnet wallet. View your token on Solana Explorer.", hint: "Use the Solana CLI: spl-token create-token, spl-token mint <mint> <amount>. Or use the Anchor program above." },
    { title: "Token Vault", description: "Build a token vault program: users deposit tokens, receive a receipt, and can withdraw their original deposit. The vault PDA is the token account authority. Add a 5% withdrawal fee sent to a treasury.", hint: "seeds = [b'vault', user.key().as_ref()]. On deposit: transfer tokens to vault PDA. On withdraw: CpiContext::new_with_signer for PDA signing." }
  ],
  aiCode: `
<pre><code class="language-rust">// AI-generated: Staking pool (simplified) using PDAs
pub fn stake(ctx: Context<Stake>, amount: u64) -> Result<()> {
    // 1. Transfer tokens from user to staking vault
    let cpi_accounts = Transfer {
        from: ctx.accounts.user_token_account.to_account_info(),
        to: ctx.accounts.staking_vault.to_account_info(),
        authority: ctx.accounts.user.to_account_info(),
    };
    token::transfer(CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts), amount)?;

    // 2. Record stake
    let stake_info = &mut ctx.accounts.stake_info;
    stake_info.owner = *ctx.accounts.user.key;
    stake_info.amount += amount;
    stake_info.staked_at = Clock::get()?.unix_timestamp;
    Ok(())
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>The stake_info records staked_at — how would you compute rewards based on time staked? (Annual Percentage Rate?)</li>
    <li>What happens if two users call stake() simultaneously? Is there a race condition on Solana?</li>
    <li>Why does the vault need to be a PDA account? Who would own it if it were a regular account?</li>
    <li>Real staking contracts also issue "receipt tokens" (like stSOL). What is the purpose of these?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "Why does Solana separate programs (code) from accounts (data)?",
    options: [
      "To make programs easier to write",
      "Stateless programs enable parallel execution: transactions touching different accounts can run concurrently. Solana's Sealevel runtime parallelizes transactions with non-overlapping account sets — achieving 50,000+ TPS.",
      "It reduces storage costs",
      "It's inherited from Bitcoin's UTXO model"
    ],
    answer: 1,
    explanation: "Ethereum's EVM executes transactions sequentially — one at a time. Solana's Sealevel can process transactions simultaneously IF they don't access the same accounts. By requiring programs to declare all accounts they'll access upfront (in the Accounts structs), Sealevel can statically determine which transactions conflict and schedule non-conflicting ones in parallel."
  }]
};
