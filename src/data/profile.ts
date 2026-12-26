import { ProfileSchema, type Profile } from "@/data/schemas";

const rawProfile: Profile = {
  name: "Manohar D",
  wordmark: "The Systems Atlas",
  targetRole: "Python Backend Developer Internship",
  location: "Bengaluru, Karnataka, India",
  email: "dmanoharwork@gmail.com",
  heroHeadline: "I build things that work beneath the surface.",
  heroSupport:
    "Computer Science student in Bengaluru building backend services with FastAPI, PostgreSQL, Redis, and RabbitMQ — from job queues to idempotent payment flows.",
  summaryShort:
    "Computer Science student (B.E., expected 2027) seeking a Python Backend Developer internship. Builds backend services with FastAPI, PostgreSQL, Redis, and RabbitMQ, including a distributed job processor and an idempotent payment API load-tested locally (1,718 same-key requests, 1 payment row). Deployed a full-stack app on Google Cloud Run.",
  ethosQuote: "Building. Breaking. Understanding. Improving.",
  // Drop a phone-redacted PDF into public/manohar-d-resume.pdf and set this path to enable direct download.
  redactedResumePdfPath: null,
  education: {
    degree: "Bachelor of Engineering (B.E.) — Computer Science and Engineering",
    institution: "MVJ College of Engineering",
    location: "Bengaluru, Karnataka",
    timeline: "2023 – 2027 (Expected)",
    cgpa: "7.5",
  },
  certifications: [
    {
      title: "Python for Machine Learning Training",
      issuer: "Spoken Tutorial",
    },
    {
      title: "Java Training",
      issuer: "Spoken Tutorial",
    },
    {
      title: "Git Training",
      issuer: "Spoken Tutorial",
    },
  ],
  principles: [
    {
      index: "01",
      title: "Build before collecting technologies",
      detail:
        "Learn a tool when a real constraint demands it — PostgreSQL leases for worker crashes, outbox tables for broker outages, optimistic locks for concurrent edits.",
    },
    {
      index: "02",
      title: "Understand before implementing",
      detail:
        "Trace what crosses each boundary: raw webhook bytes before JSON parsing, database transaction commits before broker publish, session lookups before resource access.",
    },
    {
      index: "03",
      title: "Test beyond the happy path",
      detail:
        "Write checks for duplicates, expired leases, invalid state jumps, stale versions, SSRF URLs, and cross-user isolation — not only successful 200 OK flows.",
    },
    {
      index: "04",
      title: "Prefer simple, maintainable solutions",
      detail:
        "Clear layering, explicit enums, Alembic and Flyway migrations, and predictable error envelopes beat clever abstractions.",
    },
    {
      index: "05",
      title: "Separate storage internals from API contracts",
      detail:
        "IncidentResponse omits internal JPA @Version columns while still rejecting stale writes with 409; OrderFlow computes payment amounts from persisted orders, never client payloads.",
    },
  ],
  skills: [
    {
      id: "languages",
      label: "Languages",
      note: "Core languages used across backend APIs and a full-stack web app.",
      items: [
        { name: "Python", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "SQL", projectSlug: "flowforge", projectLabel: "FlowForge" },
        { name: "Java", projectSlug: "incidenthub", projectLabel: "IncidentHub" },
        { name: "TypeScript", projectSlug: "kage", projectLabel: "KAGE" },
      ],
    },
    {
      id: "frameworks",
      label: "Frameworks & Libraries",
      note: "API frameworks, ORMs, JVM services, and frontend UI.",
      items: [
        { name: "FastAPI", projectSlug: "flowforge", projectLabel: "FlowForge" },
        { name: "SQLAlchemy", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "Pydantic", projectSlug: "kage", projectLabel: "KAGE" },
        { name: "Spring Boot", projectSlug: "incidenthub", projectLabel: "IncidentHub" },
        { name: "Next.js", projectSlug: "kage", projectLabel: "KAGE" },
        { name: "Scikit-learn" },
      ],
    },
    {
      id: "data-messaging",
      label: "Databases & Messaging",
      note: "Relational storage, caching, and message brokers.",
      items: [
        { name: "PostgreSQL", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "Redis", projectSlug: "flowforge", projectLabel: "FlowForge" },
        { name: "RabbitMQ", projectSlug: "orderflow", projectLabel: "OrderFlow" },
      ],
    },
    {
      id: "patterns",
      label: "Backend Engineering",
      note: "Reliability, concurrency, and security patterns applied across my projects.",
      items: [
        { name: "REST APIs", projectSlug: "incidenthub", projectLabel: "IncidentHub" },
        { name: "JWT Authentication", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "Argon2id Password Hashing", projectSlug: "kage", projectLabel: "KAGE" },
        { name: "Database Transactions", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "Transactional Outbox", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "Idempotency", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "Asynchronous Processing", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "Distributed Job Processing", projectSlug: "flowforge", projectLabel: "FlowForge" },
        { name: "SSRF Prevention", projectSlug: "kage", projectLabel: "KAGE" },
      ],
    },
    {
      id: "tools-cloud",
      label: "Tools & Cloud",
      note: "Migrations, containers, testing, load testing, and cloud deployment.",
      items: [
        { name: "Docker", projectSlug: "flowforge", projectLabel: "FlowForge" },
        { name: "Docker Compose", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "Git" },
        { name: "Linux" },
        { name: "Pytest", projectSlug: "kage", projectLabel: "KAGE" },
        { name: "Locust", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "Alembic", projectSlug: "orderflow", projectLabel: "OrderFlow" },
        { name: "Google Cloud Run", projectSlug: "kage", projectLabel: "KAGE" },
        { name: "Cloud SQL", projectSlug: "kage", projectLabel: "KAGE" },
        { name: "Artifact Registry", projectSlug: "kage", projectLabel: "KAGE" },
      ],
    },
  ],
  channels: [
    {
      id: "email",
      label: "Email",
      handle: "dmanoharwork@gmail.com",
      href: "mailto:dmanoharwork@gmail.com",
      description: "Best for Python Backend Developer internship inquiries and technical conversations.",
      copyableValue: "dmanoharwork@gmail.com",
    },
    {
      id: "github",
      label: "GitHub",
      handle: "github.com/Manohar005-PY",
      href: "https://github.com/Manohar005-PY",
      description: "Source repositories, Alembic/Flyway migrations, tests, and CI workflows.",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "linkedin.com/in/manohar-d-821a19303",
      href: "https://www.linkedin.com/in/manohar-d-821a19303/",
      description: "Academic background and professional profile.",
    },
    {
      id: "leetcode",
      label: "LeetCode",
      handle: "leetcode.com/u/DManohar005",
      href: "https://leetcode.com/u/DManohar005/",
      description: "Algorithm and data structure problem-solving profile.",
    },
    {
      id: "portfolio",
      label: "Previous Portfolio",
      handle: "dev-manohar.is-a.dev",
      href: "https://dev-manohar.is-a.dev/",
      description: "Previously published portfolio site.",
    },
    {
      id: "kage",
      label: "Deployed App — KAGE",
      handle: "mykage.in",
      href: "https://mykage.in/",
      description: "Live full-stack anime library deployed on Google Cloud Run.",
    },
  ],
};

export const profile = ProfileSchema.parse(rawProfile);

export const LAYER_LABELS: Record<string, string> = {
  all: "All layers",
  distributed: "Distributed jobs",
  messaging: "Outbox & messaging",
  security: "Security & cloud",
  api: "REST & locking",
};

export const STATUS_FILTER_LABELS: Record<string, string> = {
  all: "All statuses",
  deployed: "Deployed app",
  "ci-validated": "Load-tested locally",
  foundation: "In development",
  "rest-api": "REST API",
};
