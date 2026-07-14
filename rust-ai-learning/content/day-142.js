// ═══════════════════════════════════════════════════════════════
// DAY 142 — PROJECT 55: Decentralized Federated RAG Mesh — Part 1
// Phase 12, Week 29 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 142, phase: 12, week: 29,
  weekday: "Tuesday",
  type: "project",
  title: "PROJECT 55: Decentralized Federated RAG Mesh — Part 1: P2P Network Setup & Libp2p",
  shortTitle: "libp2p Go Network",
  description: "Begin Capstone 3: Build a peer-to-peer network layer using libp2p in Go, allowing nodes to advertise vector indexes and discover neighbor peers.",
  topics: ["libp2p-networking", "peer-to-peer", "go-networking", "dht-routing"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang", "ai"],

  objectives: [
    "Design decentralized, peer-to-peer architectures suitable for distributed AI retrieval",
    "Configure custom libp2p hosts in Go with TCP/QUIC transport protocols",
    "Implement peer discovery mechanisms using mDNS and Kademlia Distributed Hash Tables (DHT)",
    "Configure libp2p PubSub (Gossipsub) streams for real-time gossip routing",
    "Manage peer connections, handle stream terminations, and prevent protocol negotiation locks"
  ],

  theory: `<h3>Decentralized AI and Federated Search</h3>
<p>Dedicated vector databases are powerful but centralize document indexing. In federated or private local network configurations (e.g. edge networks or branch offices), we design a **peer-to-peer vector mesh**. Rather than uploading sensitive files to a single host, each local node index sits on its own hardware. The nodes connect via a peer-to-peer mesh using <strong>libp2p</strong>, allowing them to search adjacent indexes cooperatively without intermediate central registry hops.</p>

<h3>libp2p for Go</h3>
<p>libp2p is a modular network stack that handles connection multiplexing, NAT traversal, transport protocol negotiation (TCP, WebSockets, QUIC), and decentralized peer routing (using Kademlia DHT). Its Go implementation is robust, serving as the foundational networking engine of IPFS and Filecoin.</p>`,

  project: {
    icon: "🕸️",
    num: 55,
    title: "Decentralized RAG Mesh: P2P Communication Layer",
    requirements: [
      "A Go command-line tool initializing a libp2p Host with QUIC transport enabled",
      "mDNS configuration for automatic discovery of nodes on local networks",
      "Kademlia Distributed Hash Table (DHT) configuration to route messages across peer networks",
      "Expose a PubSub Gossipsub topic where nodes announce their active collection names",
      "Verify connection establishes between three local nodes started on separate ports"
    ],
    deliverables: [
      "Completed main.go source file configuring libp2p hosts, DHT routers, discovery, and pubsub",
      "Console logs showing: Node A boot -> Node B boot -> Auto-discovery -> Node A/B/C fully connected mesh topology"
    ],
    steps: [
      "Create project folder and run `go mod init p2prag`",
      "Add dependencies: `go get github.com/libp2p/go-libp2p`, `github.com/libp2p/go-libp2p-pubsub`, `github.com/libp2p/go-libp2p-kad-dht`",
      "Write host constructor: use `libp2p.New(...)` setting up TCP and QUIC listeners, generating private keys, and returning a `host.Host`",
      "Configure mDNS discovery: instantiate `mdns.NewMdnsService` pointing to a custom service tag",
      "Configure DHT: instantiate `dht.NewDHT` in Server Mode to facilitate DHT routing lookups",
      "Subscribe to Gossipsub: create a GossipSub instance and join a topic named `rag-mesh-sync`",
      "Start three instances of the app concurrently in separate shells, and verify they connect and log each other's peer IDs"
    ]
  },

  exercises: [
    {
      title: "Add Peer Connection Monitor",
      description: "Extend your libp2p host configuration. Log the multi-addresses of peers when they connect or disconnect, keeping track of active peer counts.",
      hint: "Use `host.Network().Notify(&network.NotifyBundle{ ... })` to listen to connection events."
    }
  ],

  resources: [
    { title: "libp2p Go Tutorials and Documentation", url: "https://docs.libp2p.io/guides/getting-started/go/", type: "official" },
    { title: "go-libp2p-pubsub package specification", url: "https://pkg.go.dev/github.com/libp2p/go-libp2p-pubsub", type: "official" }
  ],

  quiz: [
    {
      question: "Which libp2p discovery mechanism is designed to automatically find neighbor nodes on the same local network subgrid without external lookups?",
      options: [
        "Kademlia DHT",
        "mDNS (Multicast DNS)",
        "Bootstrap peer list",
        "Gossipsub routing"
      ],
      answer: 1,
      explanation: "mDNS broadcasts multicast packets over local network domains, allowing nodes in the same local subnet to locate and connect to each other automatically without bootstrap servers or DHT lookups."
    }
  ]
};
