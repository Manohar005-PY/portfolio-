"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, RotateCcw, LayoutList, Table2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LAYER_LABELS, STATUS_FILTER_LABELS } from "@/data/profile";
import { SYSTEM_SPECS, type SystemSlug } from "@/data/systemSpecs";
import type { ProjectFrontmatter } from "@/data/schemas";
import { cn } from "@/lib/utils";

const LAYER_KEYS = ["all", "distributed", "messaging", "security", "api"] as const;
const STATUS_KEYS = ["all", "deployed", "ci-validated", "foundation", "rest-api"] as const;

export function WorkArchiveClient({
  projects,
}: {
  projects: ProjectFrontmatter[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const layer = searchParams.get("layer") ?? "all";
  const status = searchParams.get("status") ?? "all";
  // Matrix is DEFAULT per Round 2 consensus!
  const view = searchParams.get("view") === "monographs" ? "monographs" : "matrix";

  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});

  function updateParam(key: "layer" | "status" | "view", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all" || (key === "view" && value === "matrix")) params.delete(key);
    else params.set(key, value);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function resetFilters() {
    router.replace(view === "monographs" ? `${pathname}?view=monographs` : pathname, {
      scroll: false,
    });
  }

  function toggleExpand(slug: string) {
    setExpanded((prev) => ({ ...prev, [slug]: !prev[slug] }));
  }

  const filtered = projects.filter((p) => {
    const matchLayer =
      layer === "all" || p.layers.includes(layer as ProjectFrontmatter["layers"][number]);
    const matchStatus = status === "all" || p.status === status;
    return matchLayer && matchStatus;
  });

  return (
    <div>
      {/* Flush Filter & View Bar */}
      <div className="border-b border-line-strong bg-soft px-4 py-3.5 sm:px-6">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter by layer">
              <span className="mr-1 font-mono text-[0.68rem] uppercase tracking-[0.05em] text-ink-muted">
                Layer:
              </span>
              {LAYER_KEYS.map((k) => {
                const active = layer === k;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateParam("layer", k)}
                    className={cn(
                      "touch-target rounded-[2px] border px-2.5 py-1 font-mono text-[0.7rem] font-medium transition-colors duration-150",
                      active
                        ? "border-ink bg-ink text-canvas"
                        : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
                    )}
                  >
                    {LAYER_LABELS[k]}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter by status">
              <span className="mr-1 font-mono text-[0.68rem] uppercase tracking-[0.05em] text-ink-muted">
                Status:
              </span>
              {STATUS_KEYS.map((k) => {
                const active = status === k;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateParam("status", k)}
                    className={cn(
                      "touch-target rounded-[2px] border px-2.5 py-1 font-mono text-[0.7rem] font-medium transition-colors duration-150",
                      active
                        ? "border-signal bg-signal text-canvas"
                        : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
                    )}
                  >
                    {STATUS_FILTER_LABELS[k]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex shrink-0 items-center border-t border-line pt-2.5 xl:border-t-0 xl:pt-0">
            <div className="inline-flex border border-line-strong bg-canvas" role="group" aria-label="Switch archive view">
              <button
                type="button"
                aria-pressed={view === "matrix"}
                onClick={() => updateParam("view", "matrix")}
                className={cn(
                  "touch-target inline-flex h-8 items-center gap-1.5 px-3 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.04em] transition-colors duration-150",
                  view === "matrix"
                    ? "bg-obsidian text-stage-ink"
                    : "text-ink-muted hover:bg-silver hover:text-ink"
                )}
              >
                <Table2 className="h-3.5 w-3.5" aria-hidden={true} />
                <span>Matrix</span>
              </button>
              <button
                type="button"
                aria-pressed={view === "monographs"}
                onClick={() => updateParam("view", "monographs")}
                className={cn(
                  "touch-target inline-flex h-8 items-center gap-1.5 border-l border-line-strong px-3 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.04em] transition-colors duration-150",
                  view === "monographs"
                    ? "bg-obsidian text-stage-ink"
                    : "text-ink-muted hover:bg-silver hover:text-ink"
                )}
              >
                <LayoutList className="h-3.5 w-3.5" aria-hidden={true} />
                <span>Monographs</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 font-mono text-[0.72rem] text-ink-secondary">
          <p aria-live="polite" className="tabular">
            Showing {filtered.length} of {projects.length} repositories
          </p>
          {layer !== "all" || status !== "all" ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-signal hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" aria-hidden={true} />
              <span>Reset filters</span>
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 sm:p-10">
          <p className="font-heading text-[1.15rem] font-bold text-ink">
            No repositories match that filter combination.
          </p>
          <p className="mt-1.5 text-[0.92rem] text-ink-muted">
            Clear filters to display all four projects.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-[2px] bg-ink px-4 font-mono text-[0.75rem] font-semibold text-canvas hover:bg-signal"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden={true} />
            <span>Reset filters</span>
          </button>
        </div>
      ) : view === "matrix" ? (
        <div>
          <p className="border-b border-line bg-silver px-4 py-1.5 font-mono text-[0.68rem] text-ink-muted md:hidden">
            Scroll table horizontally to inspect all columns {"\u2192"}
          </p>
          <div
            id="matrix"
            className="overflow-x-auto bg-canvas"
            role="region"
            aria-label="Project architecture comparison matrix"
            tabIndex={0}
          >
          <table className="w-full min-w-[1040px] border-collapse text-left text-[0.84rem]">
            <caption className="sr-only">
              Comparison of OrderFlow, FlowForge, KAGE, and IncidentHub with expandable route and constraint details
            </caption>
            <thead>
              <tr className="bg-obsidian font-mono text-[0.69rem] uppercase tracking-[0.06em] text-stage-ink">
                <th scope="col" className="sticky left-0 z-10 border-b border-stage-line bg-obsidian px-4 py-3 font-semibold whitespace-nowrap">
                  Project
                </th>
                <th scope="col" className="border-b border-stage-line px-3 py-3 font-semibold whitespace-nowrap">
                  Status
                </th>
                <th scope="col" className="border-b border-stage-line px-3 py-3 font-semibold whitespace-nowrap">
                  Stack
                </th>
                <th scope="col" className="border-b border-stage-line px-3 py-3 font-semibold whitespace-nowrap">
                  Persistence / Schema
                </th>
                <th scope="col" className="border-b border-stage-line px-3 py-3 font-semibold whitespace-nowrap">
                  Core Invariant
                </th>
                <th scope="col" className="border-b border-stage-line px-3 py-3 font-semibold whitespace-nowrap">
                  Testing
                </th>
                <th scope="col" className="border-b border-stage-line px-3 py-3 font-semibold whitespace-nowrap">
                  Repo / Live
                </th>
                <th scope="col" className="border-b border-stage-line px-3 py-3 text-right font-semibold whitespace-nowrap">
                  Inspect
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((p) => {
                const spec = SYSTEM_SPECS[p.slug as SystemSlug];
                const isOpen = !!expanded[p.slug];
                return (
                  <React.Fragment key={p.slug}>
                    <tr className="align-top transition-colors duration-100 hover:bg-soft">
                      <th scope="row" className="sticky left-0 bg-canvas px-4 py-4 font-display text-[1.05rem] font-bold text-ink whitespace-nowrap">
                        <Link href={`/work/${p.slug}`} className="underline decoration-line-strong underline-offset-3 hover:text-signal hover:decoration-signal">
                          {p.title}
                        </Link>
                        {spec ? (
                          <span className="mt-0.5 block font-mono text-[0.67rem] font-normal text-ink-muted tabular">
                            {spec.headlineProof}
                          </span>
                        ) : null}
                      </th>
                      <td className="px-3 py-4 whitespace-nowrap">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-3 py-4 font-mono text-[0.72rem] text-ink-secondary">
                        {p.stack.slice(0, 4).join(", ")}
                      </td>
                      <td className="px-3 py-4 text-[0.82rem] text-ink-secondary">
                        {p.primaryPersistence}
                      </td>
                      <td className="px-3 py-4 text-[0.82rem] text-ink">
                        {p.reliabilityMechanism}
                      </td>
                      <td className="px-3 py-4 text-[0.8rem] text-ink-secondary">
                        {p.testsSummary}
                      </td>
                      <td className="px-3 py-4 font-mono text-[0.72rem] whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <a href={p.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-ink hover:text-signal">
                            <span>GitHub</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
                          </a>
                          {p.liveUrl ? (
                            <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-ok hover:underline">
                              <span>mykage.in</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
                            </a>
                          ) : p.labAnchors[0] ? (
                            <Link href={p.labAnchors[0].href} className="text-warn hover:underline">
                              {p.labAnchors[0].id}
                            </Link>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-3 py-4 text-right whitespace-nowrap">
                        {spec ? (
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleExpand(p.slug)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-[2px] border px-2 py-1 font-mono text-[0.68rem] font-semibold",
                              isOpen
                                ? "border-ink bg-ink text-canvas"
                                : "border-line-strong bg-canvas text-ink hover:border-ink"
                            )}
                          >
                            {isOpen ? (
                              <ChevronDown className="h-3 w-3" aria-hidden={true} />
                            ) : (
                              <ChevronRight className="h-3 w-3" aria-hidden={true} />
                            )}
                            <span>DDL</span>
                          </button>
                        ) : null}
                      </td>
                    </tr>
                    {isOpen && spec ? (
                      <tr className="bg-silver/70">
                        <td colSpan={8} className="px-4 py-4">
                          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            <div className="border border-line bg-canvas p-3">
                              <p className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                                Routes
                              </p>
                              <ul className="mt-2 space-y-1.5 font-mono text-[0.72rem]">
                                {spec.routes.map((r) => (
                                  <li key={r.path} className="flex items-baseline justify-between gap-2">
                                    <span className="text-ink">
                                      <strong>{r.method}</strong> {r.path}
                                    </span>
                                    <span className="text-ok shrink-0 tabular">{r.statusCodes}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="border border-line bg-canvas p-3">
                              <p className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                                DB Constraints
                              </p>
                              <ul className="mt-2 space-y-1.5 font-mono text-[0.71rem]">
                                {spec.constraints.map((c) => (
                                  <li key={`${c.table}-${c.rule}`}>
                                    <strong className="text-ink">{c.table}:</strong>{" "}
                                    <span className="text-signal">{c.rule}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="border border-line bg-canvas p-3">
                              <p className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                                Failure Guards
                              </p>
                              <ul className="mt-2 space-y-1.5 text-[0.78rem]">
                                {spec.invariants.map((inv) => (
                                  <li key={inv.fault}>
                                    <span className="font-medium text-ink">{inv.fault}</span>{" "}
                                    <span className="font-mono text-[0.7rem] text-ok">→ {inv.outcome}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-line-strong">
          {filtered.map((p) => {
            const spec = SYSTEM_SPECS[p.slug as SystemSlug];
            return (
              <article key={p.slug} className="grid grid-cols-1 gap-6 px-4 py-7 sm:px-6 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-[0.72rem] font-semibold text-signal tabular">
                      {p.index}
                    </span>
                    <StatusBadge status={p.status} />
                  </div>
                  <h2 className="mt-2 font-display text-[1.9rem] font-bold tracking-[-0.035em] text-ink">
                    <Link href={`/work/${p.slug}`} className="hover:text-signal">
                      {p.title}
                    </Link>
                  </h2>
                  <p className="mt-1.5 text-[0.94rem] text-ink-secondary">
                    {p.subtitle}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/work/${p.slug}`}
                      className="inline-flex h-8 items-center gap-1 rounded-[2px] bg-ink px-3 font-mono text-[0.72rem] font-semibold text-canvas hover:bg-signal"
                    >
                      <span>Case Study</span>
                      <ArrowRight className="h-3 w-3" aria-hidden={true} />
                    </Link>
                    <a
                      href={p.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-[2px] border border-line-strong bg-canvas px-3 font-mono text-[0.72rem] text-ink hover:bg-silver"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
                    </a>
                    {p.liveUrl ? (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-[2px] border border-ok bg-ok-soft px-3 font-mono text-[0.72rem] font-semibold text-ok"
                      >
                        <span>mykage.in</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="lg:col-span-7">
                  {spec ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="border border-line bg-soft p-3.5">
                        <p className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                          Verified Proof Tokens
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {spec.proofTokens.map((tok) => (
                            <span key={tok} className="rounded-[2px] border border-line bg-canvas px-2 py-0.5 font-mono text-[0.68rem] text-ink tabular">
                              {tok}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="border border-line bg-soft p-3.5">
                        <p className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                          Schema &amp; Testing
                        </p>
                        <p className="mt-2 font-mono text-[0.74rem] font-semibold text-ink">
                          {spec.migrationsCount}
                        </p>
                        <p className="mt-1 text-[0.82rem] text-ink-secondary">
                          {spec.testsSummary}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
