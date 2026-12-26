import { cn } from "@/lib/utils";
import type { ProvenanceTone } from "@/data/systemSpecs";

const TONE_MAP_LIGHT: Record<ProvenanceTone, string> = {
  ok: "text-ok border-ok/35 bg-ok-soft",
  amber: "text-warn border-warn/35 bg-warn-soft",
  signal: "text-signal border-signal/35 bg-err-soft",
  neutral: "text-ink-secondary border-line-strong bg-silver",
};

const TONE_MAP_DARK: Record<ProvenanceTone, string> = {
  ok: "text-ok-bright border-ok-bright/40 bg-ok-bright/10",
  amber: "text-warn-bright border-warn-bright/40 bg-warn-bright/10",
  signal: "text-signal-bright border-signal-bright/40 bg-signal-bright/10",
  neutral: "text-stage-muted border-stage-line-strong bg-stage-elev",
};

export function DatumStrip({
  refCode,
  title,
  stamp,
  tone = "neutral",
  surface = "light",
  className,
}: {
  refCode: string;
  title: string;
  stamp?: string;
  tone?: ProvenanceTone;
  surface?: "light" | "dark";
  className?: string;
}) {
  const isDark = surface === "dark";
  return (
    <div
      className={cn(
        "flex min-h-[28px] flex-wrap items-center justify-between gap-2 border-b px-3 py-1 font-mono text-[0.7rem] leading-none",
        isDark
          ? "border-stage-line bg-stage text-stage-muted"
          : "border-line bg-silver text-ink-muted",
        className
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className={cn("font-semibold tabular", isDark ? "text-stage-ink" : "text-ink")}>
          {refCode}
        </span>
        <span className={isDark ? "text-stage-line-strong" : "text-line-strong"} aria-hidden="true">
          /
        </span>
        <span className="truncate uppercase tracking-[0.06em]">{title}</span>
      </span>
      {stamp ? (
        <span
          className={cn(
            "shrink-0 rounded-[2px] border px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.05em]",
            isDark ? TONE_MAP_DARK[tone] : TONE_MAP_LIGHT[tone]
          )}
        >
          {stamp}
        </span>
      ) : null}
    </div>
  );
}
