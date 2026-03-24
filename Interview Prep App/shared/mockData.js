export const AUTH_USERS = [
  { email: "student@test.com", password: "123456", role: "student" },
  { email: "admin@test.com", password: "123456", role: "admin" },
  { email: "recruiter@test.com", password: "123456", role: "recruiter" },
];

export const SUBJECTS = [
  {
    id: "dsa",
    name: "DSA",
    topics: [
      {
        id: "deadlock",
        title: "Deadlock",
        markdown: `## Deadlock

Deadlock is a situation where a set of processes are blocked because each process holds a resource and waits for another resource held by another process.

### Key conditions (Coffman)
1. Mutual Exclusion
2. Hold and Wait
3. No Preemption
4. Circular Wait

### How to avoid it
- **Prevention**: break one of the conditions above.
- **Avoidance**: use safe-state algorithms (e.g., *Banker's Algorithm*).
- **Detection & Recovery**: periodically detect cycles and recover.

### Interview answers
When asked, explain **the four conditions**, then give one approach to handle it, and mention a real-world analogy (e.g., two people holding chairs and waiting for a table).`,
      },
      {
        id: "arrays-strings",
        title: "Arrays & Strings",
        markdown: `## Arrays & Strings (Interview Patterns)

- Two pointers
- Sliding window
- Prefix sums
- Hash maps for frequency / last index
- Binary search on answer / monotonic predicates

### Examples to practice
- Longest substring without repeating characters
- Find minimum window substring
- Two sum / three sum variants

### Tips
State constraints, pick the pattern, then walk through complexity. Judges love structured thinking.`,
      },
    ],
  },
  {
    id: "os",
    name: "Operating Systems",
    topics: [
      {
        id: "process-vs-thread",
        title: "Processes vs Threads",
        markdown: `## Processes vs Threads

### Process
- Independent address space
- Higher overhead to create/communicate

### Thread
- Shares the same address space
- Lower overhead; needs synchronization

### Key differences
- **Isolation**: processes provide isolation
- **Communication**: threads communicate faster but require locks
- **Context switch cost**: threads are typically cheaper

### Interview framing
Explain with a real scenario: browser tabs vs tasks inside a tab.`,
      },
    ],
  },
  {
    id: "dbms",
    name: "DBMS",
    topics: [
      {
        id: "indexing",
        title: "Indexing & Performance",
        markdown: `## Indexing & Performance

Indexes speed up reads, but cost extra on writes and storage.

### Common types
- B-Tree / B+Tree (most common for range queries)
- Hash indexes (equality lookups)

### Interview points
- Explain **why** indexes help (reduce scanned rows)
- Mention trade-offs (write overhead, memory/storage)
- Talk about query planning and selectivity.`,
      },
    ],
  },
  {
    id: "cn",
    name: "Computer Networks",
    topics: [
      {
        id: "tcp-udp",
        title: "TCP vs UDP",
        markdown: `## TCP vs UDP

### TCP
- Connection-oriented
- Reliable, ordered delivery
- Congestion control

### UDP
- Connectionless
- Best-effort delivery
- Lower latency (used for VoIP / gaming / streaming)

### Interview answer
Compare reliability, ordering, overhead, and typical use cases.`,
      },
    ],
  },
  {
    id: "oops",
    name: "OOPS",
    topics: [
      {
        id: "inheritance",
        title: "Inheritance & Polymorphism",
        markdown: `## Inheritance & Polymorphism

### Inheritance
Establishes an "is-a" relationship and enables code reuse.

### Polymorphism
- **Compile-time**: method overloading
- **Run-time**: method overriding via virtual dispatch

### Interview tip
Give one example with "base pointer to derived object" to explain run-time polymorphism.`,
      },
    ],
  },
  {
    id: "system-design",
    name: "System Design",
    topics: [
      {
        id: "rate-limiting",
        title: "Rate Limiting",
        markdown: `## Rate Limiting

Rate limiting controls the number of requests per client over time to protect services.

### Common strategies
- Token bucket
- Leaky bucket
- Fixed window / sliding window

### Interview talking points
- Choose algorithm based on burst tolerance
- Consider distributed environments (shared counters, consistent hashing)
- Add proper HTTP status codes (429) and headers.`,
      },
    ],
  },
  {
    id: "hr",
    name: "HR Interview",
    topics: [
      {
        id: "star",
        title: "STAR Storytelling",
        markdown: `## STAR Storytelling

Use STAR: **Situation**, **Task**, **Action**, **Result**.

### Make it impressive
- Quantify impact (metrics)
- Mention trade-offs and what you learned
- Keep actions concrete and results verifiable.`,
      },
    ],
  },
];

export const COMPANY_PREP = [
  {
    id: "amazon",
    name: "Amazon",
    pattern: "Bar Raiser style, leadership + strong DSA foundations",
    questionTypes: ["Behavioral (Leadership)", "DSA (patterns)", "System Design (scalable services)"],
    timeline: [
      { week: 1, focus: "DSA patterns + STAR stories" },
      { week: 2, focus: "System design fundamentals + OS/DBMS refresh" },
      { week: 3, focus: "Mock interviews + targeted weak-topic notes" },
      { week: 4, focus: "Final revisions + recruiter-style practice" },
    ],
    tips: [
      { title: "Answer with ownership", body: "Use leadership principles language: scope, trade-offs, and impact." },
      { title: "Talk like an engineer", body: "Explain edge cases and complexity clearly." },
    ],
    stories: [
      { title: "Saved a late-stage bug", body: "I traced logs to isolate the root cause, added a small guardrail test, and prevented regressions." },
      { title: "Led migration", body: "I coordinated phased rollouts with metrics, rolled back safely, and documented learnings." },
    ],
  },
  {
    id: "zoho",
    name: "Zoho",
    pattern: "Product thinking + structured answers",
    questionTypes: ["DSA (medium)", "OOPS + DBMS basics", "Scenario-based HR questions"],
    timeline: [
      { week: 1, focus: "OOPS + DBMS basics" },
      { week: 2, focus: "DSA patterns (sliding window, two pointers)" },
      { week: 3, focus: "Mock rounds + feedback iteration" },
      { week: 4, focus: "Revision + confidence building" },
    ],
    tips: [
      { title: "Keep answers structured", body: "Start with approach, then steps, then complexity." },
      { title: "Show learning", body: "Mention what you changed after feedback." },
    ],
    stories: [
      { title: "Improved query performance", body: "I redesigned the index strategy and reduced latency by batching requests." },
    ],
  },
  {
    id: "tcs",
    name: "TCS",
    pattern: "Consistency + fundamentals",
    questionTypes: ["Core CS (OS/Networks)", "DSA easy-to-medium", "HR: teamwork & conflict handling"],
    timeline: [
      { week: 1, focus: "OS + TCP/UDP + STAR practice" },
      { week: 2, focus: "DSA basics & complexity drills" },
      { week: 3, focus: "Mock interviews (record + review)" },
      { week: 4, focus: "Formula + key-fact revision" },
    ],
    tips: [
      { title: "Be crisp", body: "Use crisp definitions; judges reward clarity." },
    ],
    stories: [
      { title: "Team effort", body: "I broke a task into parts and aligned deliverables weekly to stay on track." },
    ],
  },
  {
    id: "infosys",
    name: "Infosys",
    pattern: "Communication + problem-solving",
    questionTypes: ["DSA (patterns)", "DBMS/Networks fundamentals", "HR: collaboration & clarity"],
    timeline: [
      { week: 1, focus: "DBMS indexing + TCP/UDP" },
      { week: 2, focus: "DSA pattern sets" },
      { week: 3, focus: "System design mini prompts" },
      { week: 4, focus: "Final mock rounds" },
    ],
    tips: [
      { title: "Explain trade-offs", body: "Say what you chose and why, including constraints." },
    ],
    stories: [{ title: "Handled ambiguity", body: "I clarified requirements early and validated assumptions before coding." }],
  },
  {
    id: "soliton",
    name: "Soliton",
    pattern: "Execution + technical depth",
    questionTypes: ["System design (depth)", "OOPS design", "Coding basics + edge cases"],
    timeline: [
      { week: 1, focus: "OOPS design patterns + rate limiting" },
      { week: 2, focus: "DSA practice sets" },
      { week: 3, focus: "System design mocks + weak topic fixes" },
      { week: 4, focus: "Rapid revision + confidence" },
    ],
    tips: [
      { title: "Depth over breadth", body: "Pick one design approach and go deep with reasoning." },
    ],
    stories: [{ title: "Design review", body: "I led a design discussion, resolved concerns, and improved the final architecture." }],
  },
  {
    id: "google",
    name: "Google",
    pattern: "Strong fundamentals + structured thinking",
    questionTypes: ["DSA + complexity", "Behavioral stories", "System design (scalability)"],
    timeline: [
      { week: 1, focus: "DSA patterns + metrics" },
      { week: 2, focus: "System design blocks (APIs, data, caching)" },
      { week: 3, focus: "Mock interviews (timed) + feedback loop" },
      { week: 4, focus: "Top-weak-topic sprint" },
    ],
    tips: [
      { title: "Make it readable", body: "Use structured steps and clear assumptions." },
    ],
    stories: [{ title: "Results mindset", body: "I owned deliverables end-to-end and delivered measurable improvements." }],
  },
];

export const REVISION_FORMULAS = [
  { title: "Binary Search (Invariant)", body: "Keep a monotonic predicate and shrink bounds until l > r." },
  { title: "Sliding Window", body: "Maintain window validity; move left/right to restore constraints." },
  { title: "Prefix Sums", body: "Precompute cumulative sums to answer range queries fast." },
];

export const REVISION_FACTS = [
  { title: "Deadlock", body: "Four conditions: mutual exclusion, hold-and-wait, no preemption, circular wait." },
  { title: "TCP reliability", body: "Seq/ACK + retransmission + congestion control (conceptually)." },
  { title: "DBMS index trade-off", body: "Faster reads, slower writes, more storage usage." },
];

export const MOCK_QUESTIONS = [
  {
    id: "q1",
    text: "Explain deadlock and how you would handle it in an OS.",
    tags: ["os", "dsa", "deadlock"],
    difficulty: "medium",
  },
  {
    id: "q2",
    text: "Design a rate limiter for an API. Compare token bucket vs fixed window.",
    tags: ["system-design", "rate-limiting"],
    difficulty: "hard",
  },
  {
    id: "q3",
    text: "How would you index a database table to speed up range queries?",
    tags: ["dbms", "indexing"],
    difficulty: "medium",
  },
  {
    id: "q4",
    text: "What is polymorphism? Give an example in OOP.",
    tags: ["oops", "polymorphism"],
    difficulty: "easy",
  },
];

export const CODING_PROBLEMS = [
  { id: "p1", title: "Two Sum Variants", difficulty: "easy", tags: ["arrays", "hashmap"] },
  { id: "p2", title: "Longest Substring Without Repeating Characters", difficulty: "medium", tags: ["sliding-window", "strings"] },
  { id: "p3", title: "Minimum Window Substring", difficulty: "hard", tags: ["sliding-window", "strings"] },
  { id: "p4", title: "Indexing & Query Optimization (Concept)", difficulty: "medium", tags: ["dbms", "concept"] },
];

export const DEFAULT_CHAT_SUGGESTIONS = [
  "Explain Deadlock in simple terms",
  "How to structure a behavioral answer (STAR)?",
  "Give me 3 system design questions to practice",
];

export const SEEDED_LEADERBOARD = [
  { name: "Aarav", xp: 4200, role: "student" },
  { name: "Meera", xp: 3800, role: "student" },
  { name: "Sanya", xp: 3550, role: "student" },
  { name: "Rohit (Admin)", xp: 5100, role: "admin" },
];

