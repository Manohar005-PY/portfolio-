import type { Metadata } from "next";
import Link from "next/link";
import { FlaskConical, ArrowRight } from "lucide-react";
import { DatumStrip } from "@/components/ui/DatumStrip";
import { EngineeringLab } from "@/components/lab/EngineeringLab";

export const metadata: Metadata = {
  title: "Instrument Lab",
  description:
    "Interactive browser simulations of FlowForge lease recovery, OrderFlow transactional outbox & DLQ, payment idempotency bursts, and IncidentHub @Version optimistic locking.",
};

export default function LabPage() {
  return (
    <div className="dark-zone min-h-[calc(100svh-var(--header-height))] bg-obsidian text-stage-ink">
      <div className="mx-auto w-full max-w-[var(--container-max)] border-x border-stage-line">
        <DatumStrip
          refCode="02"
          title="Interactive Instrument Lab"
          stamp="SOURCE-DERIVED MODEL · RUNS IN BROWSER"
          tone="amber"
          surface="dark"
        />

        <header className="flex flex-col gap-4 border-b border-stage-line px-4 py-7 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-signal-bright">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden={true} />
              <span>Failure-Mode Simulators</span>
            </p>
            <h1 className="mt-2 font-display text-[clamp(2.1rem,3.8vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.04em]">
              Precision Systems Lab
            </h1>
            <p className="mt-2 max-w-[66ch] text-[0.95rem] leading-[1.55] text-stage-muted">
              Inspect leases, transactional outboxes, idempotency bursts, and JPA optimistic locks step by step — modeled strictly from FlowForge, OrderFlow, and IncidentHub source files.
            </p>
          </div>
          <Link
            href="/work"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[2px] border border-stage-line-strong bg-stage px-3 py-1.5 font-mono text-[0.74rem] text-stage-ink hover:border-signal-bright hover:text-signal-bright"
          >
            <span>Compare in Work Matrix</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
          </Link>
        </header>

        <div className="p-4 sm:p-6">
          <EngineeringLab />
        </div>
      </div>
    </div>
  );
}
