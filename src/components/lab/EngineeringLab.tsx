"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FlowForgeLeaseLab } from "@/components/lab/FlowForgeLeaseLab";
import { OrderFlowOutboxLab } from "@/components/lab/OrderFlowOutboxLab";
import { OrderFlowIdempotencyLab } from "@/components/lab/OrderFlowIdempotencyLab";
import { IncidentHubLockLab } from "@/components/lab/IncidentHubLockLab";
import { cn } from "@/lib/utils";

type ExpId = "exp-01" | "exp-02" | "exp-03" | "exp-04";

const EXPERIMENTS: {
  id: ExpId;
  code: string;
  label: string;
  repo: string;
  summary: string;
  sourceFile: string;
  sourceUrl: string;
  caseStudyHref: string;
}[] = [
  {
    id: "exp-01",
    code: "01",
    label: "Lease Recovery",
    repo: "FlowForge",
    summary: "Priority queue, heartbeats, Redis drop & 60s lease sweep.",
    sourceFile: "app/service/recovery_service.py",
    sourceUrl: "https://github.com/Manohar005-PY/FlowForge/blob/main/app/service/recovery_service.py",
    caseStudyHref: "/work/flowforge",
  },
  {
    id: "exp-02",
    code: "02",
    label: "Outbox & DLQ",
    repo: "OrderFlow",
    summary: "HMAC check, broker outage drain, 5s TTL retry & DLQ.",
    sourceFile: "app/messaging/topology.py",
    sourceUrl: "https://github.com/Manohar005-PY/OrderFlow/blob/main/app/messaging/topology.py",
    caseStudyHref: "/work/orderflow",
  },
  {
    id: "exp-03",
    code: "03",
    label: "Idempotency Burst",
    repo: "OrderFlow",
    summary: "4-worker same-key burst, 409 mismatch & unsafe toggle.",
    sourceFile: "app/models/payment.py",
    sourceUrl: "https://github.com/Manohar005-PY/OrderFlow/blob/main/app/models/payment.py",
    caseStudyHref: "/work/orderflow#verification",
  },
  {
    id: "exp-04",
    code: "04",
    label: "@Version Lock Race",
    repo: "IncidentHub",
    summary: "Explicit status cycle, 400 jump & stale 409 race desk.",
    sourceFile: "IncidentController.java",
    sourceUrl: "https://github.com/Manohar005-PY/IncidentHub/blob/main/src/main/java/com/manohar/incidenthub/IncidentController.java",
    caseStudyHref: "/work/incidenthub",
  },
];

function isValidExp(hash: string): hash is ExpId {
  const clean = hash.replace(/^#/, "");
  return clean === "exp-01" || clean === "exp-02" || clean === "exp-03" || clean === "exp-04";
}

export function EngineeringLab() {
  const [active, setActive] = React.useState<ExpId>("exp-01");
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  React.useEffect(() => {
    function syncFromHash() {
      const h = window.location.hash.replace(/^#/, "");
      if (isValidExp(h)) setActive(h);
    }
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  function selectExp(id: ExpId) {
    setActive(id);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${id}`);
    }
  }

  function onTabKeyDown(e: React.KeyboardEvent, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") nextIdx = (idx + 1) % EXPERIMENTS.length;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") nextIdx = (idx - 1 + EXPERIMENTS.length) % EXPERIMENTS.length;
    if (e.key === "Home") nextIdx = 0;
    if (e.key === "End") nextIdx = EXPERIMENTS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const target = EXPERIMENTS[nextIdx];
      selectExp(target.id);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  const current = EXPERIMENTS.find((e) => e.id === active) ?? EXPERIMENTS[0];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Vertical Instrument Selector */}
      <aside className="space-y-4 lg:col-span-3">
        <div
          role="tablist"
          aria-label="Engineering Lab simulations"
          className="grid grid-cols-1 divide-y divide-stage-line border border-stage-line-strong sm:grid-cols-2 sm:divide-x lg:grid-cols-1 lg:divide-x-0"
        >
          {EXPERIMENTS.map((exp, idx) => {
            const isSelected = active === exp.id;
            return (
              <button
                key={exp.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`tab-${exp.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`panel-${exp.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectExp(exp.id)}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
                className={cn(
                  "touch-target relative flex flex-col items-start px-4 py-3.5 text-left transition-colors duration-150",
                  isSelected
                    ? "bg-stage-elev text-stage-ink after:absolute after:inset-y-0 after:left-0 after:w-[3px] after:bg-signal-bright"
                    : "bg-stage text-stage-muted hover:bg-stage-elev/60 hover:text-stage-ink"
                )}
              >
                <div className="flex w-full items-center justify-between gap-2 font-mono text-[0.68rem]">
                  <span className={isSelected ? "font-semibold text-signal-bright tabular" : "tabular"}>
                    EXP-{exp.code}
                  </span>
                  <span className={isSelected ? "text-ok-bright" : "text-stage-muted"}>
                    {exp.repo}
                  </span>
                </div>
                <span className="mt-1 font-heading text-[0.96rem] font-bold">
                  {exp.label}
                </span>
                <span className="mt-0.5 text-[0.76rem] leading-snug text-stage-muted">
                  {exp.summary}
                </span>
              </button>
            );
          })}
        </div>

        {/* Source Blueprint */}
        <div className="border border-stage-line bg-stage p-4 font-mono">
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.06em] text-signal-bright">
            Source Blueprint
          </p>
          <p className="mt-1.5 text-[0.86rem] font-semibold text-stage-ink">
            {current.repo}
          </p>
          <p className="mt-0.5 break-all text-[0.7rem] text-stage-muted">
            {current.sourceFile}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Link
              href={current.caseStudyHref}
              className="rounded-[2px] bg-stage-ink px-3 py-2 text-center text-[0.74rem] font-semibold text-obsidian transition-colors duration-150 hover:bg-signal-bright"
            >
              Read Case Study
            </Link>
            <a
              href={current.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-[2px] border border-stage-line-strong px-3 py-2 text-[0.74rem] text-stage-ink transition-colors duration-150 hover:bg-stage-elev"
            >
              <span>View on GitHub</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
            </a>
          </div>
        </div>
      </aside>

      {/* Active Simulator Bay */}
      <div className="min-w-0 lg:col-span-9">
        {active === "exp-01" ? (
          <div id="panel-exp-01" role="tabpanel" aria-labelledby="tab-exp-01">
            <FlowForgeLeaseLab />
          </div>
        ) : null}
        {active === "exp-02" ? (
          <div id="panel-exp-02" role="tabpanel" aria-labelledby="tab-exp-02">
            <OrderFlowOutboxLab />
          </div>
        ) : null}
        {active === "exp-03" ? (
          <div id="panel-exp-03" role="tabpanel" aria-labelledby="tab-exp-03">
            <OrderFlowIdempotencyLab />
          </div>
        ) : null}
        {active === "exp-04" ? (
          <div id="panel-exp-04" role="tabpanel" aria-labelledby="tab-exp-04">
            <IncidentHubLockLab />
          </div>
        ) : null}
      </div>
    </div>
  );
}
