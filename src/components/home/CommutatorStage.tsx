"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, Copy, ExternalLink } from "lucide-react";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

interface InstrumentItem {
  id: string;
  index: string;
  title: string;
  fact: string;
  badge: string;
  badgeTone: "amber" | "ok" | "signal";
  href: string;
  repoUrl: string;
  externalHref?: string;
  externalLabel?: string;
}

const INSTRUMENTS: InstrumentItem[] = [
  {
    id: "orderflow",
    index: "01",
    title: "OrderFlow",
    fact: "1,718 → 1 payment row · 1,000 outbox @ ~244.69/s (local Locust)",
    badge: "LOCAL LOCUST · CI",
    badgeTone: "amber",
    href: "/work/orderflow",
    repoUrl: "https://github.com/Manohar005-PY/OrderFlow",
  },
  {
    id: "kage",
    index: "02",
    title: "KAGE",
    fact: "Argon2id · IDOR 404 · SSRF guard · 30 Pytest tests",
    badge: "LIVE · MYKAGE.IN",
    badgeTone: "ok",
    href: "/work/kage",
    repoUrl: "https://github.com/Manohar005-PY/anime_watch_list",
    externalHref: "https://mykage.in/",
    externalLabel: "Live: mykage.in",
  },
  {
    id: "flowforge",
    index: "03",
    title: "FlowForge",
    fact: "60s worker lease · PG durable state + Redis · 6 unittest",
    badge: "IN DEVELOPMENT",
    badgeTone: "amber",
    href: "/work/flowforge",
    repoUrl: "https://github.com/Manohar005-PY/FlowForge",
  },
  {
    id: "incidenthub",
    index: "04",
    title: "IncidentHub",
    fact: "Java 21 · Flyway V1–V5 · @Version → 409 · 6 test classes",
    badge: "JAVA REST API",
    badgeTone: "signal",
    href: "/work/incidenthub",
    repoUrl: "https://github.com/Manohar005-PY/IncidentHub",
  },
];

function OrderFlowSculpture({ reduced }: { reduced: boolean }) {
  const ys = Array.from({ length: 17 }, (_, i) => 66 + i * 16.5);
  return (
    <svg
      viewBox="0 0 520 336"
      className="h-full w-full"
      role="img"
      aria-label="OrderFlow idempotency gate collapsing concurrent retries into a single payment row"
    >
      {ys.map((y, i) => (
        <path
          key={y}
          d={`M 36 ${y} C 138 ${y}, 168 176, 232 176`}
          fill="none"
          stroke={i % 4 === 0 ? "var(--vermilion-bright)" : "var(--obsidian-line-strong)"}
          strokeWidth={i % 4 === 0 ? 1.15 : 0.85}
          strokeOpacity={i % 4 === 0 ? 0.6 : 0.45}
          className={!reduced && i % 3 === 0 ? "commutator-flow" : undefined}
        />
      ))}

      <text x="36" y="48" fill="var(--obsidian-muted)" fontSize="9.5" fontFamily="var(--font-mono)" letterSpacing="0.08em">
        1,718 SAME-KEY
      </text>

      <rect x="232" y="96" width="10" height="160" rx="2" fill="var(--vermilion-bright)" />
      <line x1="237" y1="62" x2="237" y2="290" stroke="var(--vermilion-bright)" strokeOpacity="0.28" strokeDasharray="3 4" />
      <text x="237" y="298" textAnchor="middle" fill="var(--vermilion-bright)" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.08em">
        UNIQUE(idempotency_key)
      </text>

      <line x1="242" y1="176" x2="394" y2="176" stroke="var(--emerald-bright)" strokeWidth="2.5" />
      {!reduced ? (
        <motion.circle
          r="4"
          cy="176"
          fill="var(--emerald-bright)"
          initial={{ cx: 248, opacity: 0.9 }}
          animate={{ cx: 388, opacity: [0.9, 1, 0.2] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}

      <circle cx="424" cy="176" r="44" fill="none" stroke="var(--obsidian-line)" strokeWidth="1" />
      <circle cx="424" cy="176" r="28" fill="var(--obsidian-stage)" stroke="var(--emerald-bright)" strokeWidth="1.5" />
      <text x="424" y="182" textAnchor="middle" fill="var(--emerald-bright)" fontSize="18" fontFamily="var(--font-mono)" fontWeight="600">
        1
      </text>
      <text x="424" y="242" textAnchor="middle" fill="var(--obsidian-muted)" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.08em">
        DB ROW
      </text>
    </svg>
  );
}

function FlowForgeSculpture({ reduced }: { reduced: boolean }) {
  const [stalled, setStalled] = React.useState(false);
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  const cx = 260;
  const cy = 166;
  const rOuter = 104;

  return (
    <div
      className="relative h-full w-full"
      onMouseEnter={() => setStalled(true)}
      onMouseLeave={() => setStalled(false)}
      onFocus={() => setStalled(true)}
      onBlur={() => setStalled(false)}
    >
      <svg
        viewBox="0 0 520 336"
        className="h-full w-full"
        role="img"
        aria-label="FlowForge 60-second lease escapement dial; hovering stalls worker A and triggers recovery handoff"
      >
        {ticks.map((t) => {
          const angle = (t / 60) * Math.PI * 2 - Math.PI / 2;
          const isMajor = t % 5 === 0;
          const r1 = isMajor ? rOuter - 14 : rOuter - 8;
          const r2 = rOuter;
          return (
            <line
              key={t}
              x1={cx + Math.cos(angle) * r1}
              y1={cy + Math.sin(angle) * r1}
              x2={cx + Math.cos(angle) * r2}
              y2={cy + Math.sin(angle) * r2}
              stroke={
                t === 0
                  ? "var(--emerald-bright)"
                  : stalled && t >= 45
                  ? "var(--vermilion-bright)"
                  : isMajor
                  ? "var(--obsidian-muted)"
                  : "var(--obsidian-line-strong)"
              }
              strokeWidth={isMajor ? 1.5 : 0.85}
            />
          );
        })}

        <circle cx={cx} cy={cy} r="72" fill="var(--obsidian-stage)" stroke="var(--obsidian-line)" strokeWidth="1" />

        <motion.g
          style={{ transformOrigin: `${cx}px ${cy}px` }}
          animate={reduced ? { rotate: 210 } : stalled ? { rotate: 315 } : { rotate: 360 }}
          transition={
            reduced
              ? { duration: 0 }
              : stalled
              ? { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
              : { duration: 6, repeat: Infinity, ease: "linear" }
          }
        >
          <line x1={cx} y1={cy} x2={cx} y2={cy - 82} stroke={stalled ? "var(--vermilion-bright)" : "var(--amber-bright)"} strokeWidth="2" />
          <circle cx={cx} cy={cy - 82} r="3.5" fill={stalled ? "var(--vermilion-bright)" : "var(--amber-bright)"} />
        </motion.g>

        <circle cx={cx} cy={cy} r="5" fill={stalled ? "var(--vermilion-bright)" : "var(--emerald-bright)"} />

        <text x={cx} y={cy + 34} textAnchor="middle" fill="var(--obsidian-ink)" fontSize="14" fontFamily="var(--font-mono)" fontWeight="600">
          {stalled ? "RECLAIM" : "60s LEASE"}
        </text>
        <text x={cx} y={cy + 50} textAnchor="middle" fill={stalled ? "var(--vermilion-bright)" : "var(--obsidian-muted)"} fontSize="8.5" fontFamily="var(--font-mono)" letterSpacing="0.08em">
          {stalled ? "A → B HANDOFF" : "SWEEP 15s"}
        </text>

        <circle cx="72" cy={cy} r="10" fill="var(--obsidian-stage)" stroke={stalled ? "var(--vermilion-bright)" : "var(--emerald-bright)"} strokeWidth="1.5" />
        <text x="72" y={cy + 28} textAnchor="middle" fill={stalled ? "var(--vermilion-bright)" : "var(--obsidian-muted)"} fontSize="8.5" fontFamily="var(--font-mono)">
          WORKER-A
        </text>
        <line x1="82" y1={cy} x2={cx - rOuter - 6} y2={cy} stroke={stalled ? "var(--vermilion-bright)" : "var(--obsidian-line-strong)"} strokeDasharray={stalled ? "3 3" : undefined} />

        <circle cx="448" cy={cy} r="10" fill="var(--obsidian-stage)" stroke={stalled ? "var(--emerald-bright)" : "var(--obsidian-line-strong)"} strokeWidth="1.5" />
        <text x="448" y={cy + 28} textAnchor="middle" fill={stalled ? "var(--emerald-bright)" : "var(--obsidian-muted)"} fontSize="8.5" fontFamily="var(--font-mono)">
          WORKER-B
        </text>
        <line x1={cx + rOuter + 6} y1={cy} x2="438" y2={cy} stroke={stalled ? "var(--emerald-bright)" : "var(--obsidian-line)"} strokeWidth={stalled ? 1.8 : 1} />

        <text x={cx} y="308" textAnchor="middle" fill="var(--obsidian-muted)" fontSize="8.5" fontFamily="var(--font-mono)" letterSpacing="0.08em">
          {stalled ? "STALE LEASE DETECTED" : "HOVER TO SIMULATE STALL"}
        </text>
      </svg>
    </div>
  );
}

function KageSculpture({ reduced }: { reduced: boolean }) {
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: nx * 16, y: ny * 10 });
  }

  return (
    <div
      className="h-full w-full"
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
    >
      <svg
        viewBox="0 0 520 336"
        className="h-full w-full"
        role="img"
        aria-label="KAGE three-layer Cloud Run architecture: Next.js client, FastAPI security layer, and Cloud SQL PostgreSQL 16"
      >
        <g style={{ transform: `translate(${-offset.x * 0.4}px, ${-offset.y * 0.4}px)`, transition: "transform 160ms ease-out" }}>
          <polygon points="260,188 410,232 260,276 110,232" fill="var(--obsidian-stage)" stroke="var(--obsidian-line-strong)" strokeWidth="1.2" />
          <text x="260" y="236" textAnchor="middle" fill="var(--obsidian-muted)" fontSize="9.5" fontFamily="var(--font-mono)" letterSpacing="0.08em">
            CLOUD SQL · PG 16
          </text>
        </g>

        <line x1="260" y1="88" x2="260" y2="232" stroke="var(--emerald-bright)" strokeWidth="1" strokeDasharray="3 4" strokeOpacity="0.65" />

        <g style={{ transform: `translate(${offset.x * 0.35}px, ${offset.y * 0.35}px)`, transition: "transform 160ms ease-out" }}>
          <polygon points="260,124 410,168 260,212 110,168" fill="#111115" stroke="var(--vermilion-bright)" strokeWidth="1.3" />
          <text x="260" y="171" textAnchor="middle" fill="var(--vermilion-bright)" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.07em">
            ARGON2ID · IDOR 404 · SSRF
          </text>
        </g>

        <g style={{ transform: `translate(${offset.x}px, ${offset.y}px)`, transition: "transform 160ms ease-out" }}>
          <polygon points="260,58 410,102 260,146 110,102" fill="var(--obsidian-bg)" stroke="var(--emerald-bright)" strokeWidth="1.4" />
          <text x="260" y="106" textAnchor="middle" fill="var(--obsidian-ink)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="600" letterSpacing="0.09em">
            MYKAGE.IN · LIVE
          </text>
          <circle cx="332" cy="102" r="4" fill="var(--emerald-bright)" className={!reduced ? "commutator-beacon" : undefined} />
        </g>

        <text x="260" y="308" textAnchor="middle" fill="var(--obsidian-muted)" fontSize="8.5" fontFamily="var(--font-mono)" letterSpacing="0.08em">
          CLOUD RUN · CRON 0 */6 * * * · 30 TESTS
        </text>
      </svg>
    </div>
  );
}

function IncidentHubSculpture({ reduced }: { reduced: boolean }) {
  return (
    <svg
      viewBox="0 0 520 336"
      className="h-full w-full"
      role="img"
      aria-label="IncidentHub optimistic locking race where writer A seals version 2 and stale writer B rebounds with 409 Conflict"
    >
      <line x1="48" y1="168" x2="472" y2="168" stroke="var(--obsidian-line)" strokeWidth="1.2" />

      <rect x="220" y="128" width="80" height="80" rx="4" fill="var(--obsidian-stage)" stroke="var(--emerald-bright)" strokeWidth="1.6" />
      <text x="260" y="164" textAnchor="middle" fill="var(--obsidian-muted)" fontSize="9" fontFamily="var(--font-mono)">
        @VERSION
      </text>
      <text x="260" y="186" textAnchor="middle" fill="var(--emerald-bright)" fontSize="20" fontFamily="var(--font-mono)" fontWeight="600">
        v2
      </text>

      <motion.g
        initial={{ x: reduced ? 0 : -46 }}
        animate={reduced ? { x: 0 } : { x: [-46, 0, 0, -46] }}
        transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.35, 0.85, 1], ease: [0.22, 1, 0.36, 1] }}
      >
        <rect x="136" y="150" width="76" height="36" rx="2" fill="var(--obsidian-bg)" stroke="var(--emerald-bright)" strokeWidth="1.4" />
        <text x="174" y="172" textAnchor="middle" fill="var(--emerald-bright)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="600">
          TX-A · 200
        </text>
      </motion.g>

      <motion.g
        initial={{ x: reduced ? 36 : 48 }}
        animate={reduced ? { x: 36 } : { x: [48, 2, 42, 48] }}
        transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.42, 0.65, 1], ease: [0.22, 1, 0.36, 1] }}
      >
        <rect x="308" y="150" width="76" height="36" rx="2" fill="var(--obsidian-bg)" stroke="var(--vermilion-bright)" strokeWidth="1.4" />
        <text x="346" y="172" textAnchor="middle" fill="var(--vermilion-bright)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="600">
          TX-B · 409
        </text>
      </motion.g>

      <line x1="305" y1="122" x2="305" y2="214" stroke="var(--vermilion-bright)" strokeWidth="2.5" />

      <text x="260" y="76" textAnchor="middle" fill="var(--obsidian-muted)" fontSize="8.8" fontFamily="var(--font-mono)" letterSpacing="0.08em">
        OPEN  →  ACKNOWLEDGED  →  INVESTIGATING  →  RESOLVED
      </text>
      <text x="260" y="268" textAnchor="middle" fill="var(--obsidian-muted)" fontSize="8.5" fontFamily="var(--font-mono)" letterSpacing="0.08em">
        FLYWAY V1–V5 · STALE WRITE REJECTED
      </text>
    </svg>
  );
}

export function CommutatorStage() {
  const router = useRouter();
  const reduced = !!useReducedMotion();
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [copied, setCopied] = React.useState(false);
  const railRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const swipeStart = React.useRef<number | null>(null);
  const dragging = React.useRef(false);

  const current = INSTRUMENTS[activeIdx];

  const selectIndex = React.useCallback((idx: number) => {
    setActiveIdx(((idx % INSTRUMENTS.length) + INSTRUMENTS.length) % INSTRUMENTS.length);
  }, []);

  function handleProjectKeyDown(e: React.KeyboardEvent, idx: number) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      nextIndex = (idx + 1) % INSTRUMENTS.length;
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      nextIndex = (idx - 1 + INSTRUMENTS.length) % INSTRUMENTS.length;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIndex = INSTRUMENTS.length - 1;
    }

    if (nextIndex !== null) {
      selectIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA" ||
        document.activeElement?.tagName === "SELECT"
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        selectIndex(activeIdx + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectIndex(activeIdx - 1);
      } else if (["1", "2", "3", "4"].includes(e.key)) {
        selectIndex(Number(e.key) - 1);
      } else if (e.key === "Enter" && document.activeElement === document.body) {
        router.push(current.href);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, current.href, router, selectIndex]);

  function scrubFromClientX(clientX: number) {
    if (!railRef.current) return;
    const rect = railRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (clientX - rect.left) / rect.width));
    setActiveIdx(Math.floor(ratio * INSTRUMENTS.length));
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      const el = document.createElement("textarea");
      el.value = profile.email;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand("copy");
        setCopied(true);
      } finally {
        document.body.removeChild(el);
      }
    }
    window.setTimeout(() => setCopied(false), 1800);
  }

  const badgeClass =
    current.badgeTone === "ok"
      ? "text-ok"
      : current.badgeTone === "amber"
      ? "text-warn"
      : "text-signal";

  const needlePct = ((activeIdx + 0.5) / INSTRUMENTS.length) * 100;

  return (
    <section
      aria-label="Manohar D introduction and interactive backend systems showcase"
      className="relative flex min-h-[100svh] flex-col justify-center bg-canvas px-5 pt-20 pb-12 sm:px-7 lg:py-16"
    >
      <div className="mx-auto grid w-full max-w-[var(--container-max)] grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
        {/* LEFT (5 cols): Identity, immediate hiring context, and proof */}
        <div className="min-w-0 lg:col-span-5">
          <p className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
            <span>Available for backend internships · Bengaluru</span>
          </p>

          <p className="mt-5 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-signal">
            Manohar D · Backend engineering
          </p>
          <h1 className="mt-2 max-w-[11ch] font-display text-[clamp(2.7rem,4.7vw,4.35rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-ink">
            Systems that stay correct under pressure<span className="text-signal">.</span>
          </h1>

          <p className="mt-5 font-display text-[1.16rem] font-medium tracking-[-0.02em] text-ink">
            Python Backend Developer
          </p>
          <p className="mt-1 font-mono text-[0.74rem] text-ink-muted tabular">
            B.E. CSE · MVJ College of Engineering · 2023–2027 · CGPA {profile.education.cgpa}
          </p>

          <p className="mt-5 max-w-[42ch] text-[0.98rem] leading-[1.6] text-ink-secondary">
            I build FastAPI, PostgreSQL, Redis, and RabbitMQ services that stay consistent through retries, crashes, and load — then document the engineering evidence behind them.
          </p>

          {/* Primary Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href="/work"
              className="inline-flex h-10 items-center gap-2 rounded-[2px] bg-obsidian px-5 font-mono text-[0.76rem] font-semibold text-stage-ink transition-colors duration-150 hover:bg-signal"
            >
              <span>Explore engineering work</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
            </Link>
            <Link
              href="/contact#resume"
              className="inline-flex h-10 items-center font-mono text-[0.78rem] font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-signal hover:decoration-signal"
            >
              Resume Summary
            </Link>
            <Link
              href="/lab"
              className="font-mono text-[0.78rem] text-ink-muted transition-colors duration-150 hover:text-ink"
            >
              Lab
            </Link>
          </div>

          {/* Scan-friendly proof without inventing unverified experience metrics. */}
          <dl className="recruiter-proof mt-8 grid grid-cols-1 border-y border-line sm:grid-cols-3">
            <div className="py-4 sm:border-r sm:border-line sm:pr-4">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.07em] text-ink-muted">
                Reliability proof
              </dt>
              <dd className="mt-1 font-display text-[1.3rem] font-semibold tracking-[-0.035em] text-ink tabular">
                1,718 → 1
              </dd>
              <p className="mt-1 font-mono text-[0.66rem] leading-[1.45] text-ink-muted">
                Same-key retries → one payment row
              </p>
            </div>
            <div className="border-t border-line py-4 sm:border-t-0 sm:border-r sm:border-line sm:px-4">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.07em] text-ink-muted">
                Security checks
              </dt>
              <dd className="mt-1 font-display text-[1.3rem] font-semibold tracking-[-0.035em] text-ink tabular">
                30 tests
              </dd>
              <p className="mt-1 font-mono text-[0.66rem] leading-[1.45] text-ink-muted">
                Auth, IDOR, SSRF, and API behavior
              </p>
            </div>
            <div className="border-t border-line py-4 sm:border-t-0 sm:pl-4">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.07em] text-ink-muted">
                Deployment
              </dt>
              <dd className="mt-1 font-display text-[1.3rem] font-semibold tracking-[-0.035em] text-ink">
                Live on Cloud Run
              </dd>
              <p className="mt-1 font-mono text-[0.66rem] leading-[1.45] text-ink-muted">
                Full-stack app at mykage.in
              </p>
            </div>
          </dl>

          {/* Direct Recruiter Profile Links */}
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5 font-mono text-[0.73rem] text-ink-muted">
            <a
              href="https://github.com/Manohar005-PY"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 text-ink hover:text-signal"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
            </a>
            <a
              href="https://www.linkedin.com/in/manohar-d-821a19303/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 text-ink hover:text-signal"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
            </a>
            <a
              href="https://leetcode.com/u/DManohar005/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 hover:text-ink"
            >
              <span>LeetCode</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
            </a>
            <a
              href="https://mykage.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-ok hover:underline underline-offset-4"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
              <span>Live: mykage.in</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
            </a>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.73rem]">
            <a
              href={`mailto:${profile.email}`}
              className="text-ink underline decoration-line-strong underline-offset-4 hover:text-signal hover:decoration-signal"
            >
              {profile.email}
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className={cn(
                "inline-flex items-center gap-1 text-ink-muted transition-colors duration-150",
                copied ? "text-ok font-semibold" : "hover:text-ink"
              )}
            >
              {copied ? <Check className="h-3 w-3" aria-hidden={true} /> : <Copy className="h-3 w-3" aria-hidden={true} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </div>

        {/* RIGHT (7 cols): Beloved Anodized Obsidian Commutator Plate */}
        <div className="min-w-0 lg:col-span-7">
          <div className="flex items-start justify-between gap-4 pb-3 font-mono text-[0.7rem]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-signal tabular">{current.index}</span>
              <span className="uppercase tracking-[0.06em] text-ink-muted">
                Source-derived schematic · Drag or 1–4
              </span>
            </div>

            {/* 4 Clean Hairline Detents with tooltips */}
            <div role="tablist" aria-label="Select featured project" className="flex items-center gap-3">
              {INSTRUMENTS.map((item, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    title={item.title}
                    aria-label={`${item.index} ${item.title}`}
                    aria-selected={active}
                    aria-controls="featured-project-panel"
                    id={`featured-project-tab-${item.id}`}
                    tabIndex={active ? 0 : -1}
                    ref={(element) => {
                      tabRefs.current[idx] = element;
                    }}
                    onClick={() => selectIndex(idx)}
                    onKeyDown={(e) => handleProjectKeyDown(e, idx)}
                    className="group flex flex-col items-center gap-1 py-0.5 tabular"
                  >
                    <span
                      className={cn(
                        "text-[0.68rem] transition-colors duration-150",
                        active ? "font-semibold text-ink" : "text-ink-muted group-hover:text-ink"
                      )}
                    >
                      {item.index}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-[1.5px] transition-[width,background-color] duration-200",
                        active ? "w-6 bg-signal" : "w-2 bg-line-strong group-hover:w-4 group-hover:bg-ink"
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="commutator-plate overflow-hidden select-none"
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest("[data-vernier]")) return;
              swipeStart.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (swipeStart.current === null) return;
              const delta = e.clientX - swipeStart.current;
              swipeStart.current = null;
              if (Math.abs(delta) > 48) {
                selectIndex(delta < 0 ? activeIdx + 1 : activeIdx - 1);
              }
            }}
          >
            {/* 48-tick draggable Vernier Rail */}
            <div
              ref={railRef}
              data-vernier="true"
              role="slider"
              tabIndex={0}
              aria-label="Scrub between backend systems"
              aria-valuemin={1}
              aria-valuemax={4}
              aria-valuenow={activeIdx + 1}
              aria-valuetext={`${current.index} ${current.title}`}
              onPointerDown={(e) => {
                dragging.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                scrubFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (!dragging.current) return;
                scrubFromClientX(e.clientX);
              }}
              onPointerUp={() => {
                dragging.current = false;
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  selectIndex(activeIdx + 1);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  selectIndex(activeIdx - 1);
                } else if (e.key === "Home") {
                  e.preventDefault();
                  selectIndex(0);
                } else if (e.key === "End") {
                  e.preventDefault();
                  selectIndex(INSTRUMENTS.length - 1);
                }
              }}
              className="relative flex h-11 cursor-ew-resize items-end justify-between border-b border-stage-line bg-stage px-5 pb-2"
            >
              {Array.from({ length: 48 }, (_, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={cn(
                    "w-[1px]",
                    i % 12 === 0 || i === 47
                      ? "h-3.5 bg-stage-muted/70"
                      : i % 4 === 0
                      ? "h-2.5 bg-stage-line-strong"
                      : "h-1.5 bg-stage-line"
                  )}
                />
              ))}
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-signal-bright"
                animate={{ left: `calc(${needlePct}% - 1px)` }}
                transition={
                  reduced
                    ? { duration: 0.01 }
                    : { type: "spring", stiffness: 420, damping: 34, mass: 0.8 }
                }
              />
            </div>

            {/* Living SVG Chamber */}
            <div
              id="featured-project-panel"
              role="tabpanel"
              aria-labelledby={`featured-project-tab-${current.id}`}
              className="spec-grid-dark relative aspect-[520/336] w-full bg-obsidian"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                  transition={{ duration: reduced ? 0.12 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full"
                >
                  {current.id === "orderflow" ? <OrderFlowSculpture reduced={reduced} /> : null}
                  {current.id === "flowforge" ? <FlowForgeSculpture reduced={reduced} /> : null}
                  {current.id === "kage" ? <KageSculpture reduced={reduced} /> : null}
                  {current.id === "incidenthub" ? <IncidentHubSculpture reduced={reduced} /> : null}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Flush Caption Strip */}
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-display text-[1.45rem] font-semibold leading-none tracking-[-0.03em] text-ink">
                  {current.title}
                </span>
                <span className={cn("font-mono text-[0.65rem] font-semibold uppercase tracking-[0.08em]", badgeClass)}>
                  {current.badge}
                </span>
              </div>
              <p className="mt-1.5 font-mono text-[0.74rem] text-ink-muted tabular">
                {current.fact}
              </p>
            </div>

            <div className="flex items-center gap-4 font-mono text-[0.75rem]">
              {current.externalHref ? (
                <a
                  href={current.externalHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-ok hover:underline underline-offset-4"
                >
                  <span>{current.externalLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden={true} />
                </a>
              ) : null}
              <a
                href={current.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 text-ink-muted hover:text-ink"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
              </a>
              <Link
                href={current.href}
                className="group inline-flex items-center gap-1 font-semibold text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-signal hover:decoration-signal"
              >
                <span>Case study</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden={true} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet bottom scroll cue */}
      <div className="pointer-events-none hidden lg:flex absolute inset-x-0 bottom-5 items-center justify-between px-7 font-mono text-[0.66rem] uppercase tracking-[0.08em] text-ink-muted">
        <span>Scroll · Projects · Approach · Stack</span>
        <span>← → Scrub · 1–4 Jump</span>
      </div>
      <span className="sr-only" aria-live="polite">
        {copied ? `${profile.email} copied to clipboard` : ""}
      </span>
    </section>
  );
}
