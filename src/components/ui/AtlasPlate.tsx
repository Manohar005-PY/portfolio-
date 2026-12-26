import { cn } from "@/lib/utils";

export function AtlasPlate({
  fig,
  title,
  meta,
  footer,
  className,
  bodyClassName,
  children,
}: {
  fig: string;
  title: string;
  meta?: string;
  footer?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <figure className={cn("plate-chamber m-0", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stage-line bg-stage px-3.5 py-2 font-mono text-[0.7rem]">
        <div className="flex min-w-0 items-center gap-2">
          <span className="font-semibold text-signal-bright tabular uppercase">
            {fig}
          </span>
          <span className="text-stage-line-strong" aria-hidden="true">
            /
          </span>
          <span className="truncate font-medium text-stage-ink uppercase tracking-[0.05em]">
            {title}
          </span>
        </div>
        {meta ? (
          <span className="font-mono text-[0.68rem] text-stage-muted">
            {meta}
          </span>
        ) : null}
      </div>
      <div className={cn("spec-grid-dark relative bg-obsidian", bodyClassName)}>
        {children}
      </div>
      {footer ? (
        <figcaption className="border-t border-stage-line bg-stage px-3.5 py-2 font-mono text-[0.7rem] leading-relaxed text-stage-muted">
          {footer}
        </figcaption>
      ) : null}
    </figure>
  );
}
