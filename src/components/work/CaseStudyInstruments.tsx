"use client";

import * as React from "react";
import { SYSTEM_SPECS, type SystemSlug } from "@/data/systemSpecs";
import { DatumStrip } from "@/components/ui/DatumStrip";
import { cn } from "@/lib/utils";

export function CaseStudyInstruments({ slug }: { slug: string }) {
  const spec = SYSTEM_SPECS[slug as SystemSlug];
  const [mode, setMode] = React.useState<"happy" | "fault">("fault");

  if (!spec) return null;

  return (
    <div className="mb-10 space-y-6">
      {/* 1. Interactive Fault-Toggle Causal Boundary Trace */}
      <div className="dark-zone border border-stage-line bg-obsidian text-stage-ink">
        <DatumStrip
          refCode={`TRACE ${spec.index}`}
          title={spec.faultTraceLabel}
          stamp="SOURCE-DERIVED MODEL · ORDINAL STEPS"
          tone="amber"
          surface="dark"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stage-line bg-stage px-3.5 py-2">
          <div className="flex gap-1.5" role="group" aria-label="Switch trace mode">
            <button
              type="button"
              aria-pressed={mode === "happy"}
              onClick={() => setMode("happy")}
              className={cn(
                "touch-target rounded-[2px] border px-2.5 py-1 font-mono text-[0.7rem] font-semibold transition-colors duration-150",
                mode === "happy"
                  ? "border-ok-bright bg-ok-bright text-obsidian"
                  : "border-stage-line-strong bg-obsidian text-stage-muted hover:text-stage-ink"
              )}
            >
              Happy Path
            </button>
            <button
              type="button"
              aria-pressed={mode === "fault"}
              onClick={() => setMode("fault")}
              className={cn(
                "touch-target rounded-[2px] border px-2.5 py-1 font-mono text-[0.7rem] font-semibold transition-colors duration-150",
                mode === "fault"
                  ? "border-signal-bright bg-signal-bright text-obsidian"
                  : "border-stage-line-strong bg-obsidian text-stage-muted hover:text-stage-ink"
              )}
            >
              Fault / Guard Path
            </button>
          </div>
          <span className="font-mono text-[0.68rem] text-stage-muted">
            No synthetic latencies shown
          </span>
        </div>

        <div className="divide-y divide-stage-line font-mono text-[0.74rem]">
          {spec.faultTraceSteps.map((s) => {
            const active = mode === "happy" ? s.happy : s.fault;
            const badgeColor =
              mode === "happy"
                ? "border-ok-bright/45 bg-ok-bright/10 text-ok-bright"
                : s.fault.tone === "signal"
                ? "border-signal-bright/45 bg-signal-bright/10 text-signal-bright"
                : s.fault.tone === "amber"
                ? "border-warn-bright/45 bg-warn-bright/10 text-warn-bright"
                : "border-ok-bright/45 bg-ok-bright/10 text-ok-bright";

            return (
              <div
                key={s.step}
                className="grid grid-cols-1 gap-2 px-3.5 py-3 sm:grid-cols-12 sm:items-center"
              >
                <div className="flex items-center gap-2.5 sm:col-span-4">
                  <span className="font-semibold text-stage-muted tabular">
                    {s.step}
                  </span>
                  <span className="font-semibold text-stage-ink">
                    {s.component}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span
                    className={cn(
                      "inline-block rounded-[2px] border px-2 py-0.5 text-[0.66rem] font-semibold uppercase tracking-[0.04em]",
                      badgeColor
                    )}
                  >
                    {active.status}
                  </span>
                </div>
                <p className="text-[0.74rem] text-stage-muted sm:col-span-6">
                  {active.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Migration & Schema Evolution Strip */}
      <div className="border border-line-strong bg-canvas">
        <DatumStrip
          refCode="DDL"
          title={`Schema Progression — ${spec.migrationsCount}`}
          stamp={spec.persistence}
          tone="neutral"
        />
        <div className="grid grid-cols-1 divide-y divide-line sm:grid-cols-2 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
          {spec.migrations.map((m) => (
            <div key={m.rev} className="p-3.5">
              <p className="font-mono text-[0.7rem] font-semibold text-signal tabular">
                {m.rev}
              </p>
              <p className="mt-1 font-heading text-[0.9rem] font-bold text-ink">
                {m.label}
              </p>
              <p className="mt-1 font-mono text-[0.68rem] leading-snug text-ink-muted">
                {m.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
