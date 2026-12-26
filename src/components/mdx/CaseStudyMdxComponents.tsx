import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";
import { CaseStudyDiagram } from "@/components/diagrams/CaseStudyDiagrams";
import { cn } from "@/lib/utils";

function DiagramEmbed({ id }: { id: "flowforge" | "orderflow" | "kage" | "incidenthub" }) {
  return (
    <div className="my-7">
      <CaseStudyDiagram id={id} />
    </div>
  );
}

function SpecTable({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <div
      className="my-7 overflow-x-auto border border-line-strong bg-canvas"
      role="region"
      aria-label={caption}
      tabIndex={0}
    >
      <table className="m-0 w-full min-w-[540px] border-collapse">
        <caption className="border-b border-line bg-silver px-3.5 py-2 text-left font-mono text-[0.7rem] font-semibold uppercase tracking-[0.05em] text-ink-secondary">
          {caption}
        </caption>
        <thead>
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                scope="col"
                className="border-b border-line-strong bg-soft px-3.5 py-2 text-left font-mono text-[0.68rem] font-semibold uppercase tracking-[0.05em] text-ink"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={idx} className="last:border-b-0">
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={cn(
                    "border-b border-line px-3.5 py-2.5 align-top text-[0.85rem] leading-relaxed",
                    cIdx === 0 ? "font-mono text-[0.78rem] font-semibold text-ink" : "text-ink-secondary"
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Callout({
  tone = "neutral",
  title,
  children,
}: {
  tone?: "blue" | "amber" | "coral" | "neutral";
  title: string;
  children: React.ReactNode;
}) {
  const styles = {
    blue: "border-l-ok bg-ok-soft text-ink",
    amber: "border-l-warn bg-warn-soft text-ink",
    coral: "border-l-signal bg-err-soft text-ink",
    neutral: "border-l-ink bg-silver text-ink",
  };
  const titleColor = {
    blue: "text-ok",
    amber: "text-warn",
    coral: "text-signal",
    neutral: "text-ink",
  };
  return (
    <aside className={cn("my-6 max-w-[68ch] border border-line border-l-[3px] px-4 py-3.5", styles[tone])}>
      <p className={cn("font-mono text-[0.74rem] font-semibold uppercase tracking-[0.05em]", titleColor[tone])}>
        {title}
      </p>
      <div className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-secondary">{children}</div>
    </aside>
  );
}

function MetricLedger({
  caption,
  items,
}: {
  caption: string;
  items: { label: string; value: string; note: string }[];
}) {
  return (
    <div className="dark-zone my-7 border border-stage-line bg-obsidian text-stage-ink">
      <div className="border-b border-stage-line bg-stage px-4 py-2 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.05em] text-signal-bright">
        {caption}
      </div>
      <div className="divide-y divide-stage-line">
        {items.map((item) => (
          <div
            key={item.label}
            className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-12 sm:items-baseline"
          >
            <span className="font-mono text-[0.74rem] text-stage-muted sm:col-span-4">
              {item.label}
            </span>
            <span className="font-mono text-[1.15rem] font-bold tracking-[-0.02em] text-ok-bright tabular whitespace-nowrap sm:col-span-3">
              {item.value}
            </span>
            <span className="text-[0.84rem] leading-snug text-stage-muted sm:col-span-5">
              {item.note}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LabBridge({
  title,
  description,
  links,
}: {
  title: string;
  description: string;
  links: { label: string; href: string }[];
}) {
  return (
    <aside className="dark-zone my-8 border border-stage-line bg-obsidian p-5 text-stage-ink sm:p-6">
      <div className="flex items-center gap-2 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.05em] text-signal-bright">
        <FlaskConical className="h-3.5 w-3.5" aria-hidden={true} />
        <span>Source-Derived Browser Simulator</span>
      </div>
      <h3 className="mt-2 font-display text-[1.4rem] font-bold tracking-[-0.025em] text-stage-ink">
        {title}
      </h3>
      <p className="mt-1.5 max-w-[62ch] text-[0.9rem] leading-relaxed text-stage-muted">
        {description}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="touch-target inline-flex h-9 items-center gap-1.5 rounded-[2px] bg-signal-bright px-4 font-mono text-[0.74rem] font-semibold text-obsidian transition-colors duration-150 hover:bg-stage-ink"
          >
            <span>{l.label}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
          </Link>
        ))}
      </div>
    </aside>
  );
}

export const caseStudyMdxComponents = {
  DiagramEmbed,
  SpecTable,
  Callout,
  MetricLedger,
  LabBridge,
};
