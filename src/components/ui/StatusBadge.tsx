import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/data/schemas";

const LABELS: Record<ProjectStatus, string> = {
  deployed: "LIVE · CLOUD RUN",
  "ci-validated": "LOCAL LOCUST · CI",
  foundation: "IN DEVELOPMENT",
  "rest-api": "JAVA REST API",
};

export function StatusBadge({
  status,
  label,
  surface = "paper",
  className,
}: {
  status: ProjectStatus;
  label?: string;
  surface?: "paper" | "ink";
  className?: string;
}) {
  const isInk = surface === "ink";
  const text = label ?? LABELS[status];

  const tone = (() => {
    if (status === "deployed") {
      return isInk
        ? { wrap: "border-ok-bright/40 bg-ok-bright/10 text-ok-bright", dot: "bg-ok-bright" }
        : { wrap: "border-ok/35 bg-ok-soft text-ok", dot: "bg-ok" };
    }
    if (status === "ci-validated" || status === "foundation") {
      return isInk
        ? { wrap: "border-warn-bright/40 bg-warn-bright/10 text-warn-bright", dot: "bg-warn-bright" }
        : { wrap: "border-warn/35 bg-warn-soft text-warn", dot: "bg-warn" };
    }
    return isInk
      ? { wrap: "border-signal-bright/40 bg-signal-bright/10 text-signal-bright", dot: "bg-signal-bright" }
      : { wrap: "border-signal/35 bg-err-soft text-signal", dot: "bg-signal" };
  })();

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.04em] whitespace-nowrap",
        tone.wrap,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", tone.dot)} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}
