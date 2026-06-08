export default {
  day: 41, date: "2026-08-03", phase: 3, week: 9, weekday: "Monday",
  type: "project", title: "PROJECT 17: Rust Blockchain Fundamentals",
  shortTitle: "Blockchain in Rust", difficulty: "advanced",
  estimatedTime: "5 hours", techPills: ["rust", "blockchain"],
  topics: ["blockchain", "sha256", "merkle-tree", "blocks", "chain", "consensus", "proof-of-work"],
  description: "Build a complete blockchain from scratch in Rust — blocks, hashing, chain validation, Merkle trees, and Proof-of-Work consensus.",

  objectives: [
    "Implement a Block with SHA-256 hash linking",
    "Build a Merkle Tree for transaction integrity",
    "Create a Blockchain with chain validation",
    "Implement Proof-of-Work mining with adjustable difficulty",
    "Add a simple transaction pool and mempool",
    "Validate the chain integrity against tampering"
  ],

  theory: `
<h3>Blockchain from First Principles in Rust</h3>
<pre><code class="language-toml">[dependencies]
sha2 = "0.10"
hex = "0.4"
chrono = "0.4"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
uuid = { version = "1", features = ["v4"] }
</code></pre>

<pre><code class="language-rust">use sha2::{Sha256, Digest};
use chrono::Utc;
use serde::{Deserialize, Serialize};
use std::fmt;

// ── Transaction ───────────────────────────────────────────────
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Transaction {
    pub id:        String,
    pub from:      String,
    pub to:        String,
    pub amount:    f64,
    pub timestamp: i64,
}

impl Transaction {
    pub fn new(from: &str, to: &str, amount: f64) -> Self {
        Self {
            id:        uuid::Uuid::new_v4().to_string(),
            from:      from.to_string(),
            to:        to.to_string(),
            amount,
            timestamp: Utc::now().timestamp_millis(),
        }
    }

    pub fn hash(&self) -> String {
        let data = format!("{}{}{}{}",
            self.from, self.to, self.amount, self.timestamp);
        hex::encode(Sha256::digest(data.as_bytes()))
    }
}

// ── Merkle Tree ───────────────────────────────────────────────
pub struct MerkleTree;

impl MerkleTree {
    pub fn root(transactions: &[Transaction]) -> String {
        if transactions.is_empty() {
            return "0".repeat(64);
        }
        let mut hashes: Vec<String> = transactions.iter().map(|t| t.hash()).collect();
        while hashes.len() > 1 {
            if hashes.len() % 2 != 0 {
                hashes.push(hashes.last().unwrap().clone()); // Duplicate last
            }
            hashes = hashes.chunks(2).map(|pair| {
                let combined = format!("{}{}", pair[0], pair[1]);
                hex::encode(Sha256::digest(combined.as_bytes()))
            }).collect();
        }
        hashes.into_iter().next().unwrap()
    }
}

// ── Block ─────────────────────────────────────────────────────
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Block {
    pub index:        u64,
    pub timestamp:    i64,
    pub transactions: Vec<Transaction>,
    pub merkle_root:  String,
    pub previous_hash: String,
    pub nonce:        u64,
    pub hash:         String,
    pub difficulty:   u32,
}

impl Block {
    pub fn new(index: u64, transactions: Vec<Transaction>, previous_hash: String, difficulty: u32) -> Self {
        let merkle_root = MerkleTree::root(&transactions);
        let mut block = Self {
            index,
            timestamp: Utc::now().timestamp_millis(),
            transactions,
            merkle_root,
            previous_hash,
            nonce: 0,
            hash: String::new(),
            difficulty,
        };
        block.mine();
        block
    }

    pub fn calculate_hash(&self) -> String {
        let data = format!(
            "{}{}{}{}{}{}", self.index, self.timestamp,
            self.merkle_root, self.previous_hash, self.nonce, self.difficulty
        );
        hex::encode(Sha256::digest(data.as_bytes()))
    }

    pub fn mine(&mut self) {
        let target = "0".repeat(self.difficulty as usize);
        loop {
            self.hash = self.calculate_hash();
            if self.hash.starts_with(&target) {
                break;
            }
            self.nonce += 1;
        }
        println!("Block {} mined! Nonce: {}, Hash: {}", self.index, self.nonce, &self.hash[..12]);
    }

    pub fn is_valid(&self) -> bool {
        self.hash == self.calculate_hash() &&
        self.hash.starts_with(&"0".repeat(self.difficulty as usize)) &&
        self.merkle_root == MerkleTree::root(&self.transactions)
    }
}

// ── Blockchain ────────────────────────────────────────────────
pub struct Blockchain {
    pub chain:      Vec<Block>,
    pub mempool:    Vec<Transaction>,
    pub difficulty: u32,
}

impl Blockchain {
    pub fn new(difficulty: u32) -> Self {
        let mut bc = Self { chain: vec![], mempool: vec![], difficulty };
        // Genesis block
        let genesis = Block::new(0, vec![], "0".repeat(64), difficulty);
        bc.chain.push(genesis);
        bc
    }

    pub fn add_transaction(&mut self, tx: Transaction) { self.mempool.push(tx); }

    pub fn mine_block(&mut self, miner_address: &str) {
        // Coinbase transaction (mining reward)
        let reward = Transaction::new("COINBASE", miner_address, 50.0);
        let mut txs = vec![reward];
        txs.extend(self.mempool.drain(..));

        let prev_hash = self.chain.last().unwrap().hash.clone();
        let index = self.chain.len() as u64;
        let block = Block::new(index, txs, prev_hash, self.difficulty);
        self.chain.push(block);
    }

    pub fn is_valid(&self) -> bool {
        for i in 1..self.chain.len() {
            let current  = &self.chain[i];
            let previous = &self.chain[i - 1];
            if !current.is_valid() { return false; }
            if current.previous_hash != previous.hash { return false; }
        }
        true
    }

    pub fn get_balance(&self, address: &str) -> f64 {
        let mut balance = 0.0f64;
        for block in &self.chain {
            for tx in &block.transactions {
                if tx.to == address { balance += tx.amount; }
                if tx.from == address { balance -= tx.amount; }
            }
        }
        balance
    }
}

fn main() {
    let mut bc = Blockchain::new(3); // 3 leading zeros

    bc.add_transaction(Transaction::new("Alice", "Bob", 25.0));
    bc.add_transaction(Transaction::new("Bob", "Charlie", 10.0));
    bc.mine_block("Miner1");

    bc.add_transaction(Transaction::new("Charlie", "Alice", 5.0));
    bc.mine_block("Miner2");

    println!("\nChain valid: {}", bc.is_valid());
    println!("Alice balance: {}", bc.get_balance("Alice"));
    println!("Bob balance: {}", bc.get_balance("Bob"));

    // Test tampering detection
    bc.chain[1].transactions[0].amount = 9999.0; // Tamper!
    println!("Chain valid after tamper: {}", bc.is_valid()); // false!
}
</code></pre>
  `,

  project: {
    icon: "⛓️",
    num: 17,
    title: "Rust Blockchain Fundamentals",
    requirements: [
      "Block struct with SHA-256 hash linking",
      "Merkle tree for transaction integrity",
      "Proof-of-Work mining with configurable difficulty",
      "Blockchain validation: chain integrity + individual blocks",
      "Balance calculation by scanning all transactions"
    ],
    deliverables: [
      "Working blockchain in Rust: cargo run produces mined blocks",
      "Tamper detection demo: modify a transaction, show chain invalid",
      "Benchmark: mining time at difficulty=[1,2,3,4,5]",
      "Test: serialize/deserialize chain to/from JSON",
      "README explaining each component"
    ],
    steps: [
      "Create new Rust project: cargo new blockchain-rs",
      "Implement Transaction with SHA-256 hash",
      "Implement MerkleTree::root() for transaction integrity",
      "Implement Block with mining (Proof-of-Work)",
      "Implement Blockchain with add_transaction, mine_block",
      "Add chain validation (is_valid)",
      "Add get_balance(address) method",
      "Demo: mine 3 blocks, show balances, demonstrate tamper detection"
    ]
  },

  resources: [
    { title: "Bitcoin Whitepaper (Nakamoto 2008)", url: "https://bitcoin.org/bitcoin.pdf", type: "article" },
    { title: "sha2 crate (Rust SHA-256)", url: "https://docs.rs/sha2/", type: "official" },
    { title: "How Bitcoin Mining Works", url: "https://en.bitcoin.it/wiki/Mining", type: "article" },
    { title: "Merkle Tree Explained", url: "https://en.bitcoin.it/wiki/Protocol_specification#Merkle_trees", type: "article" },
    { title: "rust-bitcoin — Bitcoin Library", url: "https://docs.rs/bitcoin/", type: "official" }
  ],

  exercises: [
    {
      title: "Add Difficulty Adjustment",
      description: "Implement Bitcoin-style difficulty adjustment: every 10 blocks, adjust difficulty so that the average block time is ~10 seconds. If blocks are coming faster, increase difficulty; slower, decrease. Track mining times per block.",
      hint: "Store block timestamps. Every 10 blocks: avg_time = sum(times) / 10. If avg_time < 10s: difficulty++, else difficulty--."
    },
    {
      title: "Longest Chain Rule",
      description: "Create 2 Blockchain instances (simulating 2 nodes). Mine blocks independently to create a fork. Implement a resolve_conflicts(other: &Blockchain) method that adopts the longer chain. This is how Bitcoin handles network partitions.",
      hint: "The 'longest chain' = chain with most accumulated Proof-of-Work (total nonces is a rough approximation)."
    }
  ],

  aiCode: `
<pre><code class="language-rust">// AI-generated: Digital signatures for transactions (secp256k1)
use sha2::{Sha256, Digest};

pub struct Wallet {
    pub address: String,
    private_key_bytes: Vec<u8>,  // Simplified — use secp256k1 crate in production
}

impl Wallet {
    pub fn new() -> Self {
        use uuid::Uuid;
        let pk = format!("{:x}", Uuid::new_v4().as_u128());
        let address = format!("0x{}", &hex::encode(Sha256::digest(pk.as_bytes()))[..40]);
        Self { address, private_key_bytes: pk.into_bytes() }
    }

    pub fn sign(&self, data: &str) -> String {
        // SIMPLIFIED: in production use secp256k1 ECDSA
        let combined = format!("{}{}", String::from_utf8_lossy(&self.private_key_bytes), data);
        hex::encode(Sha256::digest(combined.as_bytes()))
    }
}

pub fn verify_signature(address: &str, data: &str, signature: &str) -> bool {
    // In real crypto: verify ECDSA signature using public key derived from address
    // This is a placeholder — real verification uses elliptic curve math
    !signature.is_empty() && !address.is_empty()
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Wallets & Signatures:</strong>
  <ol>
    <li>This "signature" is just a hash — why is this NOT a real digital signature? What can an attacker do?</li>
    <li>Bitcoin uses secp256k1 ECDSA. What are the 3 components of a proper digital signature scheme?</li>
    <li>In real blockchains, your "address" is derived from your public key. How does this enable trustless verification?</li>
    <li>What Rust crate would you use for real secp256k1? (Hint: look at the bitcoin crate's dependencies.)</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "Why does SHA-256's avalanche effect make blockchain tamper-evident?",
    options: [
      "SHA-256 is reversible, so any change can be detected",
      "Changing even 1 bit of input produces a completely different hash — a tampered block gets a new hash, breaking the chain because the next block's previous_hash no longer matches",
      "SHA-256 is encrypted, so tampered data can't be re-hashed",
      "The Merkle tree prevents any changes to transactions"
    ],
    answer: 1,
    explanation: "SHA-256 is deterministic and exhibits avalanche effect: 'hello' and 'hellp' produce completely different hashes. If you tamper with block N's data, its hash changes. But block N+1 stores block N's original hash as previous_hash. They no longer match — chain breaks. To fix this, an attacker must re-mine ALL subsequent blocks — computationally infeasible on a live network."
  }]
};
