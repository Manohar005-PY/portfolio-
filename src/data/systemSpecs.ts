export type SystemSlug = "orderflow" | "kage" | "flowforge" | "incidenthub";

export type ProvenanceTone = "ok" | "amber" | "signal" | "neutral";

export interface BoundaryNode {
  id: string;
  step: string;
  label: string;
  sublabel: string;
  role: "ingress" | "db" | "broker" | "security" | "worker" | "fault";
  contractTitle: string;
  contractRule: string;
  outcome: string;
  sourceRef: string;
  faultExample?: string;
}

export interface RouteContract {
  method: "GET" | "POST" | "PATCH";
  path: string;
  behavior: string;
  statusCodes: string;
}

export interface InvariantRow {
  fault: string;
  guard: string;
  outcome: string;
  evidence: string;
}

export interface MigrationMilestone {
  rev: string;
  label: string;
  detail: string;
}

export interface SystemSpec {
  slug: SystemSlug;
  index: string;
  title: string;
  shortRole: string;
  statusBadge: string;
  provenanceStamp: string;
  provenanceTone: ProvenanceTone;
  headlineProof: string;
  headlineProofContext: string;
  oneLineInvariant: string;
  proofTokens: string[];
  stackShort: string[];
  persistence: string;
  migrationsCount: string;
  testsSummary: string;
  repoUrl: string;
  liveUrl?: string;
  labHref?: string;
  labLabel?: string;
  nodes: BoundaryNode[];
  routes: RouteContract[];
  constraints: { table: string; rule: string; protects: string }[];
  invariants: InvariantRow[];
  migrations: MigrationMilestone[];
  faultTraceSteps: {
    step: string;
    component: string;
    happy: { status: string; detail: string };
    fault: { status: string; detail: string; tone: "signal" | "amber" | "ok" };
  }[];
  faultTraceLabel: string;
}

export const SYSTEM_SPECS: Record<SystemSlug, SystemSpec> = {
  orderflow: {
    slug: "orderflow",
    index: "01",
    title: "OrderFlow",
    shortRole: "Payment & Outbox API",
    statusBadge: "LOCAL LOCUST · CI",
    provenanceStamp: "LOCAL LOCUST RUN · MOCK GATEWAY",
    provenanceTone: "amber",
    headlineProof: "1,718 → 1",
    headlineProofContext: "Same-key requests → 1 payment row (4 workers, 30s)",
    oneLineInvariant:
      "Payments, webhook_events, and outbox_events commit atomically in PostgreSQL before RabbitMQ publish.",
    proofTokens: [
      "1,718 → 1 dedup",
      "33 / 99 of 100 reserved",
      "1,000 outbox @ ~244.69/s",
      "2,000 → 1,000 consumer",
      "pending=0 / remaining_unpublished=0",
      "11 Alembic · 18 Pytest",
    ],
    stackShort: ["Python", "FastAPI", "PostgreSQL", "RabbitMQ", "Redis", "Alembic"],
    persistence: "PostgreSQL (11 Alembic) + Redis readiness",
    migrationsCount: "11 Alembic revisions",
    testsSummary: "18 Pytest modules · 3 Locust/load scripts · CI",
    repoUrl: "https://github.com/Manohar005-PY/OrderFlow",
    labHref: "/lab#exp-02",
    labLabel: "Lab exp-02 / 03",
    nodes: [
      {
        id: "of-ingress",
        step: "01",
        label: "FastAPI / HMAC",
        sublabel: "raw body verify",
        role: "ingress",
        contractTitle: "StripeStyleWebhookVerifier",
        contractRule: "HMAC-SHA256 over timestamp + '.' + raw_body before JSON parse",
        outcome: "401 rejected on bad signature or stale timestamp; zero DB writes",
        sourceRef: "app/gateway/payment_gateway.py",
        faultExample: "Tampered payload bytes -> HMAC mismatch -> 401 Unauthorized",
      },
      {
        id: "of-pg",
        step: "02",
        label: "PostgreSQL TX",
        sublabel: "UNIQUE + outbox",
        role: "db",
        contractTitle: "Atomic commit (payments + outbox_events)",
        contractRule: "UNIQUE(idempotency_key) · UNIQUE(provider, event_id)",
        outcome: "1 INSERT wins (201), duplicate key replays (200) or rejects mismatch (409)",
        sourceRef: "app/models/payment.py",
        faultExample: "100 Locust users (4 workers) -> 1,718 same-key reqs -> 1 row",
      },
      {
        id: "of-worker",
        step: "03",
        label: "outbox_worker",
        sublabel: "polls NULL rows",
        role: "worker",
        contractTitle: "Transactional Outbox relay",
        contractRule: "SELECT ... WHERE published_at IS NULL -> publish -> set timestamp",
        outcome: "Outage keeps rows durable; drains to remaining_unpublished=0 on recovery",
        sourceRef: "app/workers/outbox_worker.py",
        faultExample: "RabbitMQ stopped mid-flight -> 0 events lost; ~244.69/s drain",
      },
      {
        id: "of-rmq",
        step: "04",
        label: "RabbitMQ Topology",
        sublabel: "5s TTL + DLQ",
        role: "broker",
        contractTitle: "orderflow.events / .retry / .dlq.queue",
        contractRule: "x-message-ttl: 5000ms DLX loop back to orderflow.events",
        outcome: "Transient failures retry after 5s; exhausted events route to DLQ",
        sourceRef: "app/messaging/topology.py",
        faultExample: "Poison message after retries -> orderflow.payment.dlq.queue",
      },
      {
        id: "of-consumer",
        step: "05",
        label: "payment_consumer",
        sublabel: "processed_events",
        role: "worker",
        contractTitle: "Internal consumer deduplication",
        contractRule: "UNIQUE(event_id, consumer_name); ACK only after DB commit",
        outcome: "2,000 duplicate deliveries -> 1,000 handler effects & DB rows",
        sourceRef: "app/workers/payment_consumer.py",
        faultExample: "Redelivered broker msg -> duplicate caught -> safe ACK skip",
      },
    ],
    routes: [
      { method: "POST", path: "/api/v1/payments", behavior: "Creates server-priced payment from persisted order (Numeric 10,2) with idempotency key", statusCodes: "201 · 200 · 409" },
      { method: "POST", path: "/api/v1/webhooks/payment", behavior: "Verifies raw-body Stripe-Signature HMAC & timestamp before webhook_events insert", statusCodes: "200 · 401" },
      { method: "GET", path: "/health/ready", behavior: "Checks PostgreSQL, RabbitMQ, Redis with bounded timeouts", statusCodes: "200 · 503" },
    ],
    constraints: [
      { table: "payments", rule: "idempotency_key VARCHAR(255) UNIQUE; amount NUMERIC(10,2)", protects: "Blocks duplicate charges under concurrent retries" },
      { table: "outbox_events", rule: "published_at IS NULL poll index", protects: "Prevents dual-write event loss during broker outages" },
      { table: "webhook_events", rule: "UNIQUE(provider, event_id)", protects: "External webhook callback deduplication" },
      { table: "processed_events", rule: "UNIQUE(event_id, consumer_name)", protects: "Internal at-least-once RabbitMQ consumer deduplication" },
    ],
    invariants: [
      { fault: "1,718 concurrent same-key POSTs", guard: "payments.idempotency_key UNIQUE", outcome: "1 row created; safe replays", evidence: "tests/load/locustfile.py" },
      { fault: "Tampered webhook payload", guard: "StripeStyleWebhookVerifier HMAC", outcome: "401 before JSON parse", evidence: "Pytest webhook suite" },
      { fault: "RabbitMQ broker down during TX", guard: "outbox_events atomic commit", outcome: "Drains remaining_unpublished=0", evidence: "outbox_throughput.py" },
      { fault: "Duplicate broker redelivery", guard: "processed_events UNIQUE", outcome: "2,000 deliveries → 1,000 effects", evidence: "consumer_throughput.py" },
    ],
    migrations: [
      { rev: "01–04", label: "Identity & Catalog", detail: "users, roles, products, inventory" },
      { rev: "05–06", label: "Orders & Payments", detail: "orders, Numeric(10,2) payments" },
      { rev: "07", label: "Idempotency", detail: "payments.idempotency_key UNIQUE" },
      { rev: "08–10", label: "Outbox & Dedupe", detail: "outbox_events, processed_events, webhook_events" },
      { rev: "11", label: "Final Schema Head", detail: "Compose migrate service + CI" },
    ],
    faultTraceLabel: "Payment webhook & outbox path (mock_gateway.py)",
    faultTraceSteps: [
      { step: "01", component: "HMAC Verify", happy: { status: "OK", detail: "timestamp valid · SHA-256 matches raw body" }, fault: { status: "401", detail: "tampered byte rejected before JSON parse", tone: "signal" } },
      { step: "02", component: "PG Atomic TX", happy: { status: "COMMIT", detail: "payment + webhook_events + outbox_events (NULL)" }, fault: { status: "SKIP", detail: "UNIQUE(provider, event_id) blocks duplicate callback", tone: "amber" } },
      { step: "03", component: "outbox_worker", happy: { status: "PUBLISH", detail: "sent to orderflow.events · published_at set" }, fault: { status: "HOLD", detail: "broker down -> row waits safely (remaining_unpublished > 0)", tone: "amber" } },
      { step: "04", component: "RabbitMQ Queue", happy: { status: "ROUTED", detail: "orderflow.payment.events" }, fault: { status: "5s TTL", detail: "orderflow.payment.retry -> DLQ if exhausted", tone: "signal" } },
      { step: "05", component: "payment_consumer", happy: { status: "ACK", detail: "effect + processed_events committed together" }, fault: { status: "DEDUPE", detail: "UNIQUE(event_id, consumer_name) skips duplicate effect", tone: "ok" } },
    ],
  },

  kage: {
    slug: "kage",
    index: "03",
    title: "KAGE",
    shortRole: "Full-Stack Cloud App",
    statusBadge: "LIVE · CLOUD RUN",
    provenanceStamp: "LIVE APP · MYKAGE.IN",
    provenanceTone: "ok",
    headlineProof: "mykage.in",
    headlineProofContext: "Google Cloud Run · Cloud SQL PG16 · 30 Pytest tests",
    oneLineInvariant:
      "Every query derives user identity solely from SHA-256 hashed HttpOnly sessions and scopes by user_id (404 on mismatch).",
    proofTokens: [
      "mykage.in live",
      "Cloud Run + Cloud SQL PG16",
      "Cron 0 */6 * * *",
      "Argon2id m=65536,t=3,p=4",
      "IDOR 404 · SSRF blocklist",
      "30 Pytest tests",
    ],
    stackShort: ["Next.js 15", "FastAPI", "PostgreSQL 16", "Argon2id", "Cloud Run", "Pytest"],
    persistence: "Cloud SQL PostgreSQL 16 (Alembic job)",
    migrationsCount: "Alembic · Cloud SQL PG16",
    testsSummary: "30 Pytest unit & integration tests (9 modules)",
    repoUrl: "https://github.com/Manohar005-PY/anime_watch_list",
    liveUrl: "https://mykage.in/",
    nodes: [
      {
        id: "kg-client",
        step: "01",
        label: "kage-web",
        sublabel: "Next.js 15 · CSP",
        role: "ingress",
        contractTitle: "Cookie & Browser Headers",
        contractRule: "HttpOnly · SameSite=Lax · Secure · CSP · nosniff · X-Frame-Options: DENY",
        outcome: "Session token never readable by browser JavaScript",
        sourceRef: "deploy/gcp/cloudrun-frontend.yaml",
      },
      {
        id: "kg-auth",
        step: "02",
        label: "Argon2id & Hash",
        sublabel: "64 MB / t=3 / p=4",
        role: "security",
        contractTitle: "Password & Opaque Session Storage",
        contractRule: "Argon2id (m=65536, t=3, p=4) · SHA-256(token_urlsafe(32))",
        outcome: "DB leak exposes neither plaintext passwords nor raw session cookies",
        sourceRef: "test_auth.py",
        faultExample: "Revoked or expired cookie -> 401; instant logout revocation",
      },
      {
        id: "kg-idor",
        step: "03",
        label: "IDOR Guard",
        sublabel: "user_id -> 404",
        role: "security",
        contractTitle: "Strict Ownership Isolation",
        contractRule: "WHERE user_id = :authenticated_user_id on every read/write/stats",
        outcome: "Cross-user entry ID returns 404 Not Found (no enumeration leak)",
        sourceRef: "test_security_isolation.py",
        faultExample: "User B PATCHes User A's entry ID -> 404 Not Found",
      },
      {
        id: "kg-ssrf",
        step: "04",
        label: "SSRF Blocklist",
        sublabel: "169.254.* denied",
        role: "fault",
        contractTitle: "Poster URL Validation",
        contractRule: "HTTPS only; blocks 127.0.0.1, 169.254.169.254, metadata.google.internal, RFC1918",
        outcome: "Prevents fetches targeting GCP metadata server or internal networks",
        sourceRef: "test_metadata_refresh.py",
        faultExample: "http://169.254.169.254/... rejected before outbound fetch",
      },
      {
        id: "kg-sched",
        step: "05",
        label: "Scheduler 6h",
        sublabel: "CONFLICT_EPISODES",
        role: "db",
        contractTitle: "Non-Destructive Metadata Refresh",
        contractRule: "Cron 0 */6 * * * · X-Scheduler-Token · never lowers watched_episodes",
        outcome: "Upstream total drop flags CONFLICT_EPISODES while preserving progress",
        sourceRef: "deploy/gcp/cloud-scheduler-refresh.yaml",
      },
    ],
    routes: [
      { method: "POST", path: "/api/v1/auth/login", behavior: "Verifies Argon2id hash, rotates opaque SHA-256 session cookie", statusCodes: "200 · 401" },
      { method: "GET", path: "/api/v1/anime/{id}", behavior: "Filters strictly by authenticated session user_id", statusCodes: "200 · 404" },
      { method: "POST", path: "/api/v1/metadata/refresh/batch", behavior: "Guarded by X-Scheduler-Token; invoked every 6h via Cloud Scheduler", statusCodes: "200 · 401" },
    ],
    constraints: [
      { table: "sessions", rule: "UNIQUE(session_token_hash) + expires_at", protects: "No raw bearer token stored in DB; instant server-side revocation" },
      { table: "password_resets", rule: "single-use token_hash + is_used", protects: "Blocks reset link replay" },
      { table: "anime_entries", rule: "UNIQUE(user_id, normalized_title); CHECK watched_episodes >= 0, rating 1–10", protects: "Per-user library isolation & bounds" },
    ],
    invariants: [
      { fault: "Cross-user entry ID access", guard: "WHERE user_id = :auth_id", outcome: "404 Not Found (no leak)", evidence: "test_security_isolation.py" },
      { fault: "GCP metadata URL in poster", guard: "HTTPS + IP blocklist", outcome: "Rejected pre-fetch", evidence: "test_metadata_refresh.py" },
      { fault: "Upstream total < watched_episodes", guard: "CONFLICT_EPISODES flag", outcome: "User progress untouched", evidence: "test_metadata_refresh.py" },
      { fault: "Unauthenticated batch refresh call", guard: "X-Scheduler-Token header", outcome: "Rejected without secret", evidence: "test_metadata_refresh.py" },
    ],
    migrations: [
      { rev: "users", label: "Accounts", detail: "unique email, Argon2id password_hash" },
      { rev: "sessions", label: "Opaque Auth", detail: "SHA-256 hash, UA, IP, expiry" },
      { rev: "resets", label: "Recovery", detail: "single-use token_hash, is_used" },
      { rev: "entries", label: "Library", detail: "composite unique + CHECK bounds" },
      { rev: "deploy", label: "Cloud Run Job", detail: "kage-db-migrate (Alembic head)" },
    ],
    faultTraceLabel: "Authenticated request & security guard path",
    faultTraceSteps: [
      { step: "01", component: "Browser Cookie", happy: { status: "SENT", detail: "HttpOnly + SameSite=Lax + Secure" }, fault: { status: "401", detail: "missing/revoked session hash rejected", tone: "signal" } },
      { step: "02", component: "Session Lookup", happy: { status: "OK", detail: "SHA-256 digest matches active sessions row" }, fault: { status: "401", detail: "expired session denied; no token stored raw", tone: "signal" } },
      { step: "03", component: "IDOR Filter", happy: { status: "SCOPED", detail: "WHERE user_id = :authenticated_user_id" }, fault: { status: "404", detail: "other user's entry ID masked as Not Found", tone: "signal" } },
      { step: "04", component: "SSRF / URL Gate", happy: { status: "ALLOW", detail: "https:// public poster host verified" }, fault: { status: "BLOCK", detail: "169.254.169.254 / 127.0.0.1 / RFC1918 denied", tone: "signal" } },
      { step: "05", component: "Refresh Guard", happy: { status: "UPDATE", detail: "metadata refreshed safely via Kitsu JSON:API" }, fault: { status: "FLAG", detail: "CONFLICT_EPISODES set; watched_episodes kept", tone: "amber" } },
    ],
  },

  flowforge: {
    slug: "flowforge",
    index: "02",
    title: "FlowForge",
    shortRole: "Distributed Job Queue",
    statusBadge: "IN DEVELOPMENT",
    provenanceStamp: "IN DEVELOPMENT · CORE TESTED",
    provenanceTone: "amber",
    headlineProof: "60s lease",
    headlineProofContext: "PG durable state + Redis dispatch · 7 Alembic · 6 unittest",
    oneLineInvariant:
      "PostgreSQL owns durable job metadata and lease_expires_at; Redis carries only transient rebuildable dispatch signals.",
    proofTokens: [
      "lease_seconds=60",
      "interval_seconds=15",
      "max_retries=5 default",
      "7 Alembic revisions",
      "6 unittest modules",
      "In development",
    ],
    stackShort: ["Python", "FastAPI", "PostgreSQL", "Redis", "Alembic", "Docker"],
    persistence: "PostgreSQL (7 Alembic) + Redis queue",
    migrationsCount: "7 Alembic revisions",
    testsSummary: "6 unittest modules (concurrency, recovery, scheduling)",
    repoUrl: "https://github.com/Manohar005-PY/FlowForge",
    labHref: "/lab#exp-01",
    labLabel: "Lab exp-01",
    nodes: [
      {
        id: "ff-api",
        step: "01",
        label: "FastAPI /jobs",
        sublabel: "enqueue / cancel",
        role: "ingress",
        contractTitle: "Job API Routes",
        contractRule: "POST /jobs/ · GET /jobs/?status=&limit=50 · POST /jobs/{id}/cancel",
        outcome: "Persists row before pushing transient Redis dispatch signal",
        sourceRef: "app/api/routes/job.py",
      },
      {
        id: "ff-pg",
        step: "02",
        label: "PostgreSQL jobs",
        sublabel: "source of truth",
        role: "db",
        contractTitle: "Durable Lifecycle & Leases",
        contractRule: "JOB_STATUS enum · attempt_count / max_retries=5 · lease_expires_at",
        outcome: "Jobs survive Redis flushes and worker SIGKILL crashes",
        sourceRef: "app/models/job.py",
      },
      {
        id: "ff-redis",
        step: "03",
        label: "Redis Dispatch",
        sublabel: "transient signal",
        role: "broker",
        contractTitle: "Priority Dispatch Layer",
        contractRule: "Rebuildable queue; worker pulls higher priority & ready scheduled_at",
        outcome: "Queue drop does not lose PostgreSQL job records",
        sourceRef: "app/redis/queue.py",
      },
      {
        id: "ff-worker",
        step: "04",
        label: "Worker Pool",
        sublabel: "UUID + heartbeat",
        role: "worker",
        contractTitle: "Claim & Heartbeat Tracking",
        contractRule: "worker_id UUID FK -> workers.id (SET NULL) · last_heartbeat",
        outcome: "Healthy workers renew lease; stalled workers stop heartbeating",
        sourceRef: "app/worker/worker.py",
      },
      {
        id: "ff-rec",
        step: "05",
        label: "RecoveryWorker",
        sublabel: "sweep every 15s",
        role: "fault",
        contractTitle: "flowforge-recovery daemon thread",
        contractRule: "lease_seconds=60 · interval_seconds=15 · reclaim expired RUNNING rows",
        outcome: "Requeues if attempt < max_retries, else terminal FAILED",
        sourceRef: "app/service/recovery_service.py",
        faultExample: "worker-A stalls -> t=60s lease expires -> reclaimed to QUEUED",
      },
    ],
    routes: [
      { method: "POST", path: "/jobs/", behavior: "Persists durable job record with optional idempotency_key & dispatches to Redis", statusCodes: "200 · 201" },
      { method: "GET", path: "/jobs/?status=&limit=50", behavior: "Filters by JOB_STATUS enum (limit 1–200)", statusCodes: "200" },
      { method: "POST", path: "/jobs/{job_id}/cancel", behavior: "Records cancellation timestamp and reason ('Cancelled via API')", statusCodes: "200 · 404" },
    ],
    constraints: [
      { table: "jobs", rule: "JOB_STATUS enum (6 states) · attempt_count / max_retries=5", protects: "Explicit lifecycle & bounded retries" },
      { table: "jobs", rule: "lease_expires_at timestamptz · worker_id FK SET NULL", protects: "Stale-lease detection without losing history" },
      { table: "jobs", rule: "idempotency_key indexed nullable", protects: "Supports duplicate submission suppression" },
      { table: "workers", rule: "UUID PK · last_heartbeat timestamptz", protects: "Worker liveness tracking" },
    ],
    invariants: [
      { fault: "Worker SIGKILL mid-job", guard: "lease_seconds=60 + 15s sweep", outcome: "Reclaimed to QUEUED", evidence: "test_recovery_service.py" },
      { fault: "attempt_count == max_retries", guard: "RecoveryService retry bound", outcome: "Terminal FAILED state", evidence: "test_recovery_service.py" },
      { fault: "Two workers polling concurrently", guard: "DB claim ownership", outcome: "No duplicate execution", evidence: "test_multi_worker_concurrency.py" },
      { fault: "Redis queue flushed", guard: "PostgreSQL durable row", outcome: "Job metadata preserved", evidence: "Architecture invariant" },
    ],
    migrations: [
      { rev: "01", label: "Base Jobs", detail: "jobs table + JOB_STATUS" },
      { rev: "02–03", label: "Results & Cancel", detail: "result JSON, cancellation fields" },
      { rev: "04–05", label: "Workers FK", detail: "workers UUID table + worker_id" },
      { rev: "06", label: "Leases", detail: "lease_expires_at deadline" },
      { rev: "07", label: "Timestamps", detail: "updated_at head revision" },
    ],
    faultTraceLabel: "Job execution & expired-lease recovery (no fabricated benchmarks)",
    faultTraceSteps: [
      { step: "01", component: "POST /jobs/", happy: { status: "QUEUED", detail: "row saved in PostgreSQL + pushed to Redis" }, fault: { status: "DEDUPE", detail: "existing idempotency_key skips duplicate enqueue", tone: "ok" } },
      { step: "02", component: "Worker Claim", happy: { status: "RUNNING", detail: "worker_id set · lease_expires_at = t+60s" }, fault: { status: "STALL", detail: "worker-A dies; heartbeat stops updating", tone: "signal" } },
      { step: "03", component: "Redis Flush", happy: { status: "OK", detail: "worker executes handler & saves result JSON" }, fault: { status: "DURABLE", detail: "Redis signal lost, PG row stays intact", tone: "amber" } },
      { step: "04", component: "Recovery Sweep", happy: { status: "NOOP", detail: "interval_seconds=15 finds 0 expired leases" }, fault: { status: "RECLAIM", detail: "t>=60s clears worker_id & checks max_retries", tone: "amber" } },
      { step: "05", component: "Final State", happy: { status: "SUCCESS", detail: "result persisted, lease cleared" }, fault: { status: "FAILED", detail: "attempt_count == max_retries -> terminal FAILED", tone: "signal" } },
    ],
  },

  incidenthub: {
    slug: "incidenthub",
    index: "04",
    title: "IncidentHub",
    shortRole: "Java 21 REST API",
    statusBadge: "JAVA REST API",
    provenanceStamp: "JAVA 21 · SPRING BOOT 4.1.1",
    provenanceTone: "signal",
    headlineProof: "@Version → 409",
    headlineProofContext: "Flyway V1–V5 · Hibernate validate · Testcontainers",
    oneLineInvariant:
      "Only adjacent OPEN → ACKNOWLEDGED → INVESTIGATING → RESOLVED → OPEN transitions pass; stale @Version writes return 409 Conflict.",
    proofTokens: [
      "Java 21 · Boot 4.1.1",
      "Flyway V1–V5",
      "Hibernate validate",
      "@Version → 409",
      "DTO omits version",
      "JUnit + Testcontainers",
    ],
    stackShort: ["Java 21", "Spring Boot", "JPA", "PostgreSQL", "Flyway", "Testcontainers"],
    persistence: "PostgreSQL (Flyway V1–V5, Hibernate validate)",
    migrationsCount: "5 Flyway SQL migrations",
    testsSummary: "JUnit unit/MVC + PostgreSQL Testcontainers",
    repoUrl: "https://github.com/Manohar005-PY/IncidentHub",
    labHref: "/lab#exp-04",
    labLabel: "Lab exp-04",
    nodes: [
      {
        id: "ih-ctrl",
        step: "01",
        label: "IncidentController",
        sublabel: "allowlist + size 1-100",
        role: "ingress",
        contractTitle: "Validated Query & Request Layer",
        contractRule: "page>=0, size 1–100, allowlisted sortBy, direction ASC|DESC (id tie-breaker)",
        outcome: "Invalid sortBy or page size returns 400 Bad Request",
        sourceRef: "IncidentController.java (line 81)",
      },
      {
        id: "ih-graph",
        step: "02",
        label: "State Guard",
        sublabel: "4-state cycle",
        role: "security",
        contractTitle: "Explicit Transition Graph",
        contractRule: "OPEN → ACKNOWLEDGED → INVESTIGATING → RESOLVED → OPEN",
        outcome: "Illegal jump (e.g. OPEN → RESOLVED) returns 400 Bad Request",
        sourceRef: "IncidentServiceTest.java",
        faultExample: "PATCH OPEN -> RESOLVED -> InvalidStatusTransitionException (400)",
      },
      {
        id: "ih-flyway",
        step: "03",
        label: "Flyway V1–V5",
        sublabel: "schema validate",
        role: "db",
        contractTitle: "Managed SQL Migrations",
        contractRule: "Flyway owns DDL; Hibernate runs validate mode (no auto-DDL)",
        outcome: "Schema drift fails startup loudly instead of mutating DB",
        sourceRef: "src/main/resources/db/migration/",
      },
      {
        id: "ih-lock",
        step: "04",
        label: "JPA @Version",
        sublabel: "optimistic lock",
        role: "fault",
        contractTitle: "Concurrent Write Protection",
        contractRule: "UPDATE incidents SET ... WHERE id=? AND version=?",
        outcome: "0 rows updated -> GlobalExceptionHandler maps to 409 Conflict",
        sourceRef: "Incident.java (Flyway V2)",
        faultExample: "Stale Tx B (version=0) vs committed version=1 -> 409 Conflict",
      },
      {
        id: "ih-dto",
        step: "05",
        label: "IncidentResponse",
        sublabel: "version hidden",
        role: "worker",
        contractTitle: "Decoupled Public DTO",
        contractRule: "Omits internal @Version field from API JSON response",
        outcome: "Clients insulated from internal persistence locking column",
        sourceRef: "IncidentControllerTest.java",
      },
    ],
    routes: [
      { method: "POST", path: "/api/incidents", behavior: "Validates non-blank title (<=255) & severity; returns 201 + Location", statusCodes: "201 · 400" },
      { method: "PATCH", path: "/api/incidents/{id}/status", behavior: "Adjacent lifecycle step check + JPA @Version optimistic lock", statusCodes: "200 · 400 · 404 · 409" },
      { method: "GET", path: "/api/incidents", behavior: "Case-insensitive filters, size 1–100, allowlisted sortBy, direction ASC|DESC", statusCodes: "200 · 400" },
      { method: "GET", path: "/api/health", behavior: "Returns { status: 'UP', application: 'IncidentHub API' }", statusCodes: "200" },
    ],
    constraints: [
      { table: "incidents", rule: "version BIGINT (@Version, Flyway V2)", protects: "Detects concurrent lost updates without long row locks" },
      { table: "incidents", rule: "title <=255, severity enum, status cycle", protects: "Domain validity enforced before DB write" },
      { table: "app_users", rule: "Flyway V5 Spring Security schema", protects: "User persistence for AuthController" },
    ],
    invariants: [
      { fault: "OPEN → RESOLVED jump", guard: "IncidentService transition check", outcome: "400 Bad Request", evidence: "IncidentServiceTest.java" },
      { fault: "Concurrent stale PATCH (v=0)", guard: "JPA @Version WHERE version=0", outcome: "409 Conflict", evidence: "GlobalExceptionHandler" },
      { fault: "Unlisted sortBy / size=500", guard: "Query allowlist & bounds", outcome: "400 Bad Request", evidence: "IncidentControllerTest.java" },
      { fault: "Schema mismatch vs entity", guard: "Hibernate validate + Flyway", outcome: "Startup fails explicitly", evidence: "IncidentIntegrationTest.java" },
    ],
    migrations: [
      { rev: "V1", label: "incidents table", detail: "V1__create_incidents_table.sql" },
      { rev: "V2", label: "@Version column", detail: "V2__add_version_to_incidents.sql" },
      { rev: "V3", label: "timestamps & idx", detail: "V3__add_incident_timestamps_and_indexes.sql" },
      { rev: "V4", label: "index migration", detail: "V4__createdindex.sql" },
      { rev: "V5", label: "app_users auth", detail: "V5__create_users_table.sql" },
    ],
    faultTraceLabel: "PATCH /api/incidents/{id}/status dual-operator write path",
    faultTraceSteps: [
      { step: "01", component: "Bean Validation", happy: { status: "VALID", detail: "status enum parsed, id exists" }, fault: { status: "400", detail: "invalid query param or malformed body", tone: "signal" } },
      { step: "02", component: "Transition Check", happy: { status: "NEXT", detail: "OPEN -> ACKNOWLEDGED allowed" }, fault: { status: "400", detail: "OPEN -> RESOLVED blocked by state graph", tone: "signal" } },
      { step: "03", component: "JPA UPDATE", happy: { status: "1 ROW", detail: "WHERE id=1 AND version=0 sets version=1" }, fault: { status: "0 ROWS", detail: "Tx B stale version=0 misses committed v=1", tone: "signal" } },
      { step: "04", component: "Exception Map", happy: { status: "200 OK", detail: "clean transaction commit" }, fault: { status: "409", detail: "GlobalExceptionHandler returns 409 Conflict", tone: "signal" } },
      { step: "05", component: "Response DTO", happy: { status: "CLEAN", detail: "IncidentResponse omits internal version" }, fault: { status: "MSG", detail: "{ \"message\": \"...\" } error envelope", tone: "amber" } },
    ],
  },
};

export const SYSTEM_LIST: SystemSpec[] = [
  SYSTEM_SPECS.orderflow,
  SYSTEM_SPECS.flowforge,
  SYSTEM_SPECS.kage,
  SYSTEM_SPECS.incidenthub,
];

export interface SkillEvidenceRow {
  skill: string;
  category: string;
  projectSlug?: SystemSlug;
  projectTitle?: string;
  artifact: string;
  verification: string;
}

export const SKILL_EVIDENCE: SkillEvidenceRow[] = [
  { skill: "Python", category: "Language", projectSlug: "orderflow", projectTitle: "OrderFlow", artifact: "app/services/, app/workers/outbox_worker.py", verification: "18 Pytest + 6 unittest + 30 Pytest" },
  { skill: "SQL / PostgreSQL", category: "Database", projectSlug: "orderflow", projectTitle: "OrderFlow", artifact: "UNIQUE(idempotency_key), UNIQUE(provider, event_id)", verification: "11 + 7 Alembic · 5 Flyway" },
  { skill: "FastAPI / Pydantic", category: "Framework", projectSlug: "flowforge", projectTitle: "FlowForge", artifact: "app/api/routes/job.py, app/schemas/job.py", verification: "Typed request/response contracts" },
  { skill: "SQLAlchemy 2.0", category: "ORM", projectSlug: "kage", projectTitle: "KAGE", artifact: "Parameterized queries + CHECK bounds", verification: "30 Pytest integration tests" },
  { skill: "RabbitMQ", category: "Messaging", projectSlug: "orderflow", projectTitle: "OrderFlow", artifact: "orderflow.events / .retry (5s TTL) / .dlq.queue", verification: "app/messaging/topology.py" },
  { skill: "Redis", category: "Cache / Queue", projectSlug: "flowforge", projectTitle: "FlowForge", artifact: "app/redis/queue.py (transient dispatch)", verification: "Readiness probe in OrderFlow" },
  { skill: "Argon2id & Sessions", category: "Security", projectSlug: "kage", projectTitle: "KAGE", artifact: "m=65536,t=3,p=4 · SHA-256 HttpOnly cookies", verification: "test_auth.py · test_security_isolation.py" },
  { skill: "Java 21 / Spring Boot", category: "Framework", projectSlug: "incidenthub", projectTitle: "IncidentHub", artifact: "Incident.java (@Version) · IncidentController.java", verification: "JUnit + PostgreSQL Testcontainers" },
  { skill: "Flyway / Alembic", category: "Migrations", projectSlug: "incidenthub", projectTitle: "IncidentHub", artifact: "V1–V5 SQL scripts + Hibernate validate", verification: "OrderFlow 11 · FlowForge 7 revs" },
  { skill: "Docker / Cloud Run", category: "Cloud & Infra", projectSlug: "kage", projectTitle: "KAGE", artifact: "deploy/gcp/ · Cloud SQL · Scheduler (0 */6 * * *)", verification: "Live at mykage.in" },
  { skill: "Pytest / Locust / CI", category: "Testing", projectSlug: "orderflow", projectTitle: "OrderFlow", artifact: "tests/load/locustfile.py · GitHub Actions CI", verification: "1,718 → 1 local Locust run" },
  { skill: "TypeScript / Next.js", category: "Frontend", projectSlug: "kage", projectTitle: "KAGE", artifact: "kage-web (:3000) standalone container", verification: "CSP & security headers" },
  { skill: "Git / Linux / Scikit-learn", category: "Foundations", artifact: "Version control, CLI ops & Spoken Tutorial ML", verification: "Spoken Tutorial certifications" },
];
