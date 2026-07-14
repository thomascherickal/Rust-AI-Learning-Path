// ═══════════════════════════════════════════════════════════════
// DAY 117 — Database Access in Go: database/sql & pgx Connection Pools
// Phase 11, Week 24 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 117, phase: 11, week: 24,
  weekday: "Tuesday",
  type: "lesson",
  title: "Database Access in Go: database/sql & pgx Connection Pools",
  shortTitle: "Database Access in Go",
  description: "Connect to databases using pgx and database/sql, use connection pools, write SQL queries safely against injection, and manage database transactions.",
  topics: ["database-sql", "pgx-pool", "sql-queries", "transactions", "migrations"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Connect to PostgreSQL databases using Go's `database/sql` driver abstraction",
    "Configure pgx connection pools (`pgxpool`) for optimized performance in concurrent environments",
    "Write parameterized queries to guarantee prevention of SQL injection attacks",
    "Execute database mutations safely using transactions (`Tx`) to ensure ACID compliance",
    "Scan query result rows into Go structs and handle null values correctly"
  ],

  theory: `<h3>Go Database Abstraction (database/sql)</h3>
<p>The standard library provides <code>database/sql</code>, a generic interface for SQL databases. You import a driver (like <code>github.com/jackc/pgx/v5/stdlib</code>) anonymously to register it, and instantiate a thread-safe connection pool using <code>sql.Open</code>:</p>
<pre><code class="language-go">db, err := sql.Open("pgx", "postgres://user:pass@localhost:5432/mydb")
if err != nil {
    log.Fatal(err)
}
defer db.Close()
</code></pre>

<h3>pgx: Native PostgreSQL Client</h3>
<p>For PostgreSQL, using the native <code>github.com/jackc/pgx/v5</code> package is generally preferred over database/sql due to better performance, support for PostgreSQL-specific data types, and simplified connection pool configuration using <code>pgxpool</code>:</p>
<pre><code class="language-go">ctx := context.Background()
pool, err := pgxpool.New(ctx, "postgres://user:pass@localhost:5432/mydb")
if err != nil {
    log.Fatal(err)
}
defer pool.Close()
</code></pre>

<h3>SQL Injection Prevention</h3>
<p>Never construct SQL strings using string concatenation (e.g. <code>"SELECT * FROM users WHERE name = " + input</code>). Always use placeholders (parameterized queries) which pass parameters separately to the database engine, rendering injection payloads harmless:</p>
<pre><code class="language-go">// PostgreSQL placeholder is $1, $2, etc.
row := db.QueryRowContext(ctx, "SELECT email FROM users WHERE id = $1", userID)
err := row.Scan(&email)
</code></pre>

<h3>Transactions (ACID Compliance)</h3>
<p>To run multiple dependent database commands (like checking a balance and deducting funds), use Transactions. Call <code>db.BeginTx()</code>, run queries against the returned <code>Tx</code> object, and call <code>Commit()</code> or <code>Rollback()</code>:</p>
<pre><code class="language-go">tx, err := db.BeginTx(ctx, nil)
if err != nil {
    return err
}
defer tx.Rollback() // Safe: does nothing if tx has been committed

_, err = tx.ExecContext(ctx, "UPDATE accounts SET balance = balance - $1 WHERE id = $2", amount, fromID)
if err != nil {
    return err // Rollback fires automatically
}

err = tx.Commit() // Commit transaction
</code></pre>`,

  exercises: [
    {
      title: "Query Multi-Row Scanner",
      description: "Write a function `GetActiveUsers(db *sql.DB) ([]User, error)` that queries a database table, loops through result rows, scans data into User structs, and returns the slice.",
      hint: "Remember to check `rows.Err()` after the `rows.Next()` loop finishes to catch connection failures mid-stream."
    },
    {
      title: "Secure User Insertion",
      description: "Implement a function `CreateUser(db *sql.DB, name, email string) error` executing an INSERT query with placeholders, handling duplicate key constraint errors.",
      hint: "Use `ExecContext` and inspect returned error structures to capture primary key breaches."
    }
  ],

  resources: [
    { title: "Accessing Relational Databases in Go Tutorial", url: "https://go.dev/doc/tutorial/database-access", type: "official" },
    { title: "pgx PostgreSQL Driver Repo", url: "https://github.com/jackc/pgx", type: "official" },
    { title: "SQL Injection Mitigation in Go", url: "https://go.dev/doc/security/", type: "official" }
  ],

  quiz: [
    {
      question: "Which pattern guarantees that database connections are returned to the pool and connection leaks are prevented during row queries?",
      options: [
        "Calling `db.Close()` at the end of every database query handler",
        "Calling `rows.Close()` using the `defer` keyword immediately after checking `db.Query` errors",
        "Setting database timeouts to 1 second in the system configuration",
        "Relying solely on Garbage Collection to close active sockets"
      ],
      answer: 1,
      explanation: "Executing `db.Query` keeps a connection active until all rows are read or `rows.Close()` is explicitly called. Deferring `rows.Close()` immediately after checking the query errors guarantees that connection resources return back to the pool, preventing resource exhaustion."
    },
    {
      question: "Why should SQL queries use placeholder variables ($1, ?, etc.) instead of string formatting?",
      options: [
        "Placeholder variables compile faster in the Go compiler",
        "It prevents SQL injection vulnerabilities by separating SQL statements from data parameters inside the database execution query plan",
        "Placeholders convert types to JSON automatically",
        "String formatting causes syntax compiler errors in Go"
      ],
      answer: 1,
      explanation: "Using placeholders separates execution logic from user input data. The database compiles the SQL statement once, and then injects raw parameters safely, neutralizing SQL injection scripts."
    }
  ]
};
