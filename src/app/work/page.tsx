import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { getAllProjects } from "@/lib/projects";
import { DatumStrip } from "@/components/ui/DatumStrip";
import { WorkArchiveClient } from "@/components/work/WorkArchiveClient";

export const metadata: Metadata = {
  title: "Work Matrix",
  description:
    "Sortable comparison matrix and expandable specifications for OrderFlow, FlowForge, KAGE, and IncidentHub.",
};

export default function WorkPage() {
  const projects = getAllProjects().map((p) => p.frontmatter);

  return (
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-[var(--container-max)] border-x border-line">
        <DatumStrip
          refCode="01"
          title="Work Archive & Comparison Matrix"
          stamp="MATRIX DEFAULT · 4 REPOS"
          tone="neutral"
        />

        <header className="border-b border-line-strong px-4 py-8 sm:px-6 lg:py-10">
          <h1 className="font-display text-[clamp(2.2rem,4vw,3.35rem)] font-bold leading-[1.02] tracking-[-0.04em] text-ink">
            System specification archive
          </h1>
          <p className="mt-2.5 max-w-[66ch] text-[0.98rem] leading-[1.58] text-ink-secondary">
            Compare persistence layers, concurrency guards, migration counts, test suites, and repository links side-by-side — expand any row to inspect HTTP routes and database constraints.
          </p>
        </header>

        <Suspense fallback={<div className="h-40 bg-silver/50" />}>
          <WorkArchiveClient projects={projects} />
        </Suspense>

        <aside className="flex flex-col gap-3 border-t border-line-strong bg-silver px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="font-mono text-[0.76rem] text-ink-secondary">
            Additional learning repositories and experiments are published on GitHub.
          </p>
          <a
            href="https://github.com/Manohar005-PY"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-mono text-[0.76rem] font-semibold text-ink underline decoration-line-strong underline-offset-3 hover:text-signal"
          >
            <span>github.com/Manohar005-PY</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
          </a>
        </aside>
      </div>
    </div>
  );
}
