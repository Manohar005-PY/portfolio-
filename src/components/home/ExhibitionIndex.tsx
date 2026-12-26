"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const ROWS = [
  {
    index: "01",
    title: "OrderFlow",
    subtitle: "FastAPI · PostgreSQL · RabbitMQ · 11 Alembic · 18 Pytest · CI",
    meta: "1,718 → 1 · ~244.69/s outbox",
    href: "/work/orderflow",
    repoUrl: "https://github.com/Manohar005-PY/OrderFlow",
    dot: "bg-warn",
  },
  {
    index: "02",
    title: "KAGE",
    subtitle: "Next.js 15 · FastAPI · Cloud SQL PG16 · Argon2id · 30 Pytest",
    meta: "mykage.in · Live",
    href: "/work/kage",
    repoUrl: "https://github.com/Manohar005-PY/anime_watch_list",
    dot: "bg-ok",
  },
  {
    index: "03",
    title: "FlowForge",
    subtitle: "FastAPI · PostgreSQL · Redis · 7 Alembic · 6 unittest",
    meta: "60s lease · In development",
    href: "/work/flowforge",
    repoUrl: "https://github.com/Manohar005-PY/FlowForge",
    dot: "bg-warn",
  },
  {
    index: "04",
    title: "IncidentHub",
    subtitle: "Java 21 · Spring Boot 4.1.1 · Flyway V1–V5 · 6 test classes + TC",
    meta: "@Version → 409",
    href: "/work/incidenthub",
    repoUrl: "https://github.com/Manohar005-PY/IncidentHub",
    dot: "bg-signal",
  },
];

export function ExhibitionIndex() {
  const [hovered, setHovered] = React.useState<string | null>(null);

  return (
    <section
      id="selected-projects"
      aria-label="Selected projects"
      className="scroll-mt-16 bg-silver py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[var(--container-max)] px-5 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-6 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-ink-muted">
          <span>Selected Projects · 04</span>
          <Link href="/work" className="text-ink underline decoration-line-strong underline-offset-4 hover:text-signal hover:decoration-signal">
            Compare in Matrix
          </Link>
        </div>

        <ul
          className="border-t border-line-strong"
          onMouseLeave={() => setHovered(null)}
        >
          {ROWS.map((row) => {
            const dimmed = hovered !== null && hovered !== row.index;
            const active = hovered === row.index;
            return (
              <li
                key={row.index}
                onMouseEnter={() => setHovered(row.index)}
                onFocus={() => setHovered(row.index)}
                onBlur={() => setHovered(null)}
                className={cn(
                  "flex flex-col gap-3 border-b border-line-strong py-7 transition-opacity duration-200 sm:flex-row sm:items-end sm:justify-between sm:py-8",
                  dimmed ? "opacity-25" : "opacity-100"
                )}
              >
                <Link
                  href={row.href}
                  className={cn(
                    "group min-w-0 flex-1 transition-transform duration-200",
                    active ? "translate-x-2 sm:translate-x-4" : "translate-x-0"
                  )}
                >
                  <div className="flex items-baseline gap-4 sm:gap-6">
                    <span
                      className={cn(
                        "font-mono text-[0.8rem] tabular transition-colors duration-150",
                        active ? "font-semibold text-signal" : "text-ink-muted"
                      )}
                    >
                      {row.index}
                    </span>
                    <span className="font-display text-[clamp(2.4rem,5.4vw,4.5rem)] font-medium leading-[0.96] tracking-[-0.04em] text-ink group-hover:text-ink">
                      {row.title}
                    </span>
                  </div>
                  <p className="mt-2 pl-9 font-mono text-[0.73rem] text-ink-muted sm:pl-[3.25rem]">
                    {row.subtitle}
                  </p>
                </Link>

                <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 pl-9 font-mono text-[0.74rem] text-ink-secondary sm:pl-0 sm:pb-1">
                  <span className="inline-flex items-center gap-2 whitespace-nowrap">
                    <span className={cn("h-1.5 w-1.5 rounded-full", row.dot)} aria-hidden="true" />
                    <span className="tabular">{row.meta}</span>
                  </span>
                  <a
                    href={row.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-ink hover:text-signal"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
                  </a>
                  <Link
                    href={row.href}
                    className="inline-flex items-center gap-0.5 font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:text-signal hover:decoration-signal"
                  >
                    <span>Case study</span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
