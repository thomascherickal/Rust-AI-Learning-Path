export default {
  day: 44, date: "2026-08-06", phase: 3, week: 9, weekday: "Thursday",
  type: "project", title: "PROJECT 18: Solana Token Staking Program",
  shortTitle: "Solana Staking", difficulty: "expert",
  estimatedTime: "6 hours", techPills: ["rust", "blockchain"],
  topics: ["anchor", "staking", "rewards", "vault", "cpi", "pda", "tokenomics"],
  description: "Build a complete token staking program on Solana with APY rewards, lockup periods, and emergency withdrawal.",
  project: {
    icon: "💎",
    num: 18,
    title: "Solana Token Staking Program",
    requirements: [
      "Stake tokens to earn APY rewards (e.g., 12% per year)",
      "Lockup period: tokens locked for N days, withdraw only after",
      "Rewards calculated per-second using Clock::get()",
      "Emergency unstake with 10% penalty",
      "Full Anchor test coverage: stake, wait, claim, unstake"
    ],
    deliverables: [
      "Deployed Anchor program on Solana devnet",
      "Transaction IDs for: initialize, stake, claim_rewards, unstake",
      "Test suite passing with anchor test",
      "README: tokenomics, APY formula, lockup logic",
      "Devnet explorer link showing live staking"
    ],
    steps: [
      "anchor init staking-program",
      "Define StakePool and UserStake account structs",
      "Implement initialize(annual_rate, lockup_days)",
      "Implement stake(amount) — transfer tokens to vault PDA",
      "Implement claim_rewards() — compute and mint reward tokens",
      "Implement unstake() — check lockup, transfer back",
      "Implement emergency_unstake() — 10% penalty to treasury",
      "Write full TypeScript test suite"
    ]
  },
  theory: `
<h3>Staking APY Formula</h3>
<pre><code class="language-rust">pub fn calculate_rewards(staked_amount: u64, annual_rate_bps: u64, staked_at: i64) -> u64 {
    let now = Clock::get().unwrap().unix_timestamp;
    let seconds_staked = (now - staked_at).max(0) as u64;
    let seconds_per_year: u64 = 365 * 24 * 3600;
    // rewards = principal * rate * time_fraction
    // rate is in basis points (10000 = 100%)
    staked_amount
        .checked_mul(annual_rate_bps).unwrap()
        .checked_mul(seconds_staked).unwrap()
        .checked_div(10000).unwrap()
        .checked_div(seconds_per_year).unwrap()
}
</code></pre>
  `,
  resources: [
    { title: "Anchor Staking Example", url: "https://github.com/coral-xyz/anchor/tree/master/tests/staking", type: "tool" },
    { title: "Solana Clock Sysvar", url: "https://docs.rs/solana-program/latest/solana_program/sysvar/clock/index.html", type: "official" },
    { title: "SPL Token CPI Guide", url: "https://spl.solana.com/token#example-transferring-tokens", type: "official" }
  ],
  exercises: [
    { title: "Add Staking Tiers", description: "Implement 3 staking tiers: Bronze (1-30 days, 5% APY), Silver (31-90 days, 10% APY), Gold (91+ days, 20% APY). The user's tier is determined by their chosen lockup duration at stake time.", hint: "Store tier in UserStake. Use match in calculate_rewards to select the APY rate." },
    { title: "Governor Voting", description: "Add governance: stakers can vote on proposals proportional to their staked amount × lockup_duration. A proposal passes if 60% vote YES within 3 days.", hint: "Create Proposal account. Store votes in a HashMap<Pubkey, u64>. On vote: weight = stake_amount * lockup_days_remaining." }
  ],
  aiCode: `
<pre><code class="language-rust">// AI-generated: Compound staking rewards
pub fn compound_rewards(ctx: Context<CompoundRewards>) -> Result<()> {
    let stake_info = &mut ctx.accounts.stake_info;
    let rewards = calculate_rewards(
        stake_info.staked_amount,
        ctx.accounts.pool.annual_rate_bps,
        stake_info.last_compound_at,
    );
    // Add rewards to principal — this is compounding!
    stake_info.staked_amount = stake_info.staked_amount.checked_add(rewards)
        .ok_or(ErrorCode::Overflow)?;
    stake_info.last_compound_at = Clock::get()?.unix_timestamp;
    msg!("Compounded {} rewards. New principal: {}", rewards, stake_info.staked_amount);
    Ok(())
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>This is discrete compounding — how does this compare to continuous compounding (e^(rt))? Which gives more rewards?</li>
    <li>Why does the function use last_compound_at instead of staked_at? What's the difference?</li>
    <li>Checked arithmetic (checked_add, ok_or) — what happens without these checks? (Hint: integer overflow in Solana)</li>
    <li>How often should users call compound_rewards? What determines the optimal compounding frequency?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "Why does Solana use u64 for token amounts instead of floating point?",
    options: [
      "u64 is faster than f64 on modern CPUs",
      "Floating point has precision errors (0.1 + 0.2 ≠ 0.3). Financial transactions require exact arithmetic — u64 with a known decimal places (e.g., 9 for SOL) eliminates rounding errors that could be exploited",
      "Solana programs can't use floating point",
      "u64 uses less account storage space"
    ],
    answer: 1,
    explanation: "Float arithmetic is deterministic on a single machine, but blockchain consensus requires all validators to compute identical results. Minor float rounding differences between platforms would cause fork. More importantly, financial smart contracts must be exact — a 0.000001% rounding error across millions of transactions could be exploited. u64 with explicit decimals guarantees exact arithmetic."
  }]
};
