export default {
  day: 45, date: "2026-08-07", phase: 3, week: 9, weekday: "Friday",
  type: "lesson", title: "Polkadot Substrate: Build a Custom Parachain",
  shortTitle: "Substrate Framework", difficulty: "expert",
  estimatedTime: "4 hours", techPills: ["rust", "blockchain"],
  topics: ["substrate", "polkadot", "parachain", "pallets", "runtime", "xcm", "ink"],
  description: "Build a custom blockchain runtime using Substrate — Polkadot's modular framework for building specialized blockchains.",
  objectives: [
    "Understand Substrate's modular FRAME architecture",
    "Write a custom pallet (Substrate module)",
    "Configure a runtime with multiple pallets",
    "Test pallets with mock runtime",
    "Understand Polkadot's cross-chain messaging (XCM)",
    "Connect your chain to Polkadot as a parachain"
  ],
  theory: `
<h3>Substrate FRAME: Pallets = Lego Blocks</h3>
<pre><code class="language-bash">cargo install --git https://github.com/paritytech/polkadot-sdk --package polkadot-parachain-lib
</code></pre>

<pre><code class="language-rust">// A custom Substrate pallet: Decentralized Identity
#![cfg_attr(not(feature = "std"), no_std)]
pub use pallet::*;

#[frame_support::pallet]
pub mod pallet {
    use frame_support::{pallet_prelude::*, BoundedVec};
    use frame_system::pallet_prelude::*;

    #[pallet::config]
    pub trait Config: frame_system::Config {
        type RuntimeEvent: From<Event<Self>> + IsType<<Self as frame_system::Config>::RuntimeEvent>;
        #[pallet::constant]
        type MaxNameLength: Get<u32>;
    }

    #[pallet::pallet]
    pub struct Pallet<T>(_);

    // ── Storage ───────────────────────────────────────────────
    #[pallet::storage]
    #[pallet::getter(fn identities)]
    pub type Identities<T: Config> = StorageMap<
        _,
        Blake2_128Concat,          // Hashing for map key
        T::AccountId,              // Key: account address
        Identity<T>,               // Value: identity struct
        OptionQuery,               // Returns Option<Identity>
    >;

    // ── Events ────────────────────────────────────────────────
    #[pallet::event]
    #[pallet::generate_deposit(pub(super) fn deposit_event)]
    pub enum Event<T: Config> {
        IdentitySet { who: T::AccountId, name: BoundedVec<u8, T::MaxNameLength> },
        IdentityCleared { who: T::AccountId },
    }

    // ── Errors ────────────────────────────────────────────────
    #[pallet::error]
    pub enum Error<T> {
        IdentityAlreadySet,
        IdentityNotFound,
        NameTooLong,
    }

    // ── Calls (Extrinsics) ────────────────────────────────────
    #[pallet::call]
    impl<T: Config> Pallet<T> {
        #[pallet::call_index(0)]
        #[pallet::weight(10_000)]
        pub fn set_identity(
            origin: OriginFor<T>,
            name: BoundedVec<u8, T::MaxNameLength>,
        ) -> DispatchResult {
            let who = ensure_signed(origin)?;
            ensure!(!Identities::<T>::contains_key(&who), Error::<T>::IdentityAlreadySet);

            let identity = Identity { name: name.clone(), verified: false };
            Identities::<T>::insert(&who, identity);
            Self::deposit_event(Event::IdentitySet { who, name });
            Ok(())
        }

        #[pallet::call_index(1)]
        #[pallet::weight(5_000)]
        pub fn clear_identity(origin: OriginFor<T>) -> DispatchResult {
            let who = ensure_signed(origin)?;
            ensure!(Identities::<T>::contains_key(&who), Error::<T>::IdentityNotFound);
            Identities::<T>::remove(&who);
            Self::deposit_event(Event::IdentityCleared { who });
            Ok(())
        }
    }

    // ── Types ─────────────────────────────────────────────────
    #[derive(Clone, Encode, Decode, Eq, PartialEq, RuntimeDebug, TypeInfo, MaxEncodedLen)]
    #[scale_info(skip_type_params(T))]
    pub struct Identity<T: Config> {
        pub name: BoundedVec<u8, T::MaxNameLength>,
        pub verified: bool,
    }
}
</code></pre>
  `,
  resources: [
    { title: "Substrate Documentation", url: "https://docs.substrate.io/", type: "official" },
    { title: "Polkadot SDK Repository", url: "https://github.com/paritytech/polkadot-sdk", type: "tool" },
    { title: "FRAME Pallet Tutorial", url: "https://docs.substrate.io/tutorials/build-application-logic/", type: "official" },
    { title: "Polkadot Parachain Guide", url: "https://wiki.polkadot.network/docs/build-index", type: "official" },
    { title: "ink! Smart Contracts for Substrate", url: "https://use.ink/", type: "official" }
  ],
  exercises: [
    { title: "Add Pallet Tests", description: "Write comprehensive tests for the identity pallet using Substrate's mock runtime. Test: set_identity, duplicate set (should fail), clear_identity, clear non-existent (should fail). Achieve 100% dispatchable coverage.", hint: "new_test_ext().execute_with(|| { ... }). Use assert_ok! and assert_noop! macros." },
    { title: "Governance Pallet Integration", description: "Add the FRAME Collective pallet to your runtime. Configure it so that identity verification requires a 2/3 majority vote from the council. The council can call verify_identity(account) to mark an identity as verified.", hint: "T::VerifyOrigin: EnsureOrigin. Use EnsureProportionAtLeast for the collective threshold." }
  ],
  aiCode: `
<pre><code class="language-rust">// AI-generated: Pallet with hooks (on_initialize, on_finalize)
#[pallet::hooks]
impl<T: Config> Hooks<BlockNumberFor<T>> for Pallet<T> {
    fn on_initialize(n: BlockNumberFor<T>) -> Weight {
        // Called at the START of every block
        if n % 100u32.into() == 0u32.into() {
            // Periodic cleanup every 100 blocks
            let removed = Identities::<T>::iter()
                .filter(|(_, identity)| !identity.verified)
                .count();
            log::info!("Block {}: {} unverified identities pending", n, removed);
        }
        Weight::from_parts(1_000, 0)  // Return weight consumed
    }

    fn on_finalize(_n: BlockNumberFor<T>) {
        // Called at the END of every block
        // Good for settling state, finalizing auctions, etc.
    }
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Substrate Hooks:</strong>
  <ol>
    <li>on_initialize returns Weight — why must you declare weight consumed? What happens if you underestimate?</li>
    <li>The cleanup runs every 100 blocks — but it only logs, doesn't remove. How would you safely remove unverified identities?</li>
    <li>Why is on_finalize NOT paid by extrinsic fees? Who pays for its computation?</li>
    <li>What is the risk of doing heavy computation in on_initialize? (Hint: block time guarantee)</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "What is the key architectural difference between Substrate pallets and Ethereum smart contracts?",
    options: [
      "Pallets are written in Rust, contracts in Solidity",
      "Pallets are runtime-level modules compiled into the blockchain itself, upgradeable via governance without a hard fork. Contracts are user-deployed code that pays fees to the runtime for execution.",
      "Pallets have no storage costs, contracts pay for storage",
      "Pallets can only be written by Parity Technologies"
    ],
    answer: 1,
    explanation: "Substrate's runtime (including pallets) IS the blockchain logic — compiled to WASM and stored on-chain. Governance can upgrade the entire runtime logic without a hard fork! Smart contracts (via ink! or EVM pallet) are user-deployed code that executes within the runtime sandbox. Pallets get direct access to storage and can interact with each other via tight coupling — much more efficient than contract-to-contract calls."
  }]
};
