import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "signal"
  | "secondary"
  | "subtle"
  | "darkPrimary"
  | "darkOutline"
  | "ghost";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border border-ink bg-ink text-canvas hover:border-signal hover:bg-signal hover:text-canvas",
  signal:
    "border border-signal bg-signal text-canvas hover:border-signal-hover hover:bg-signal-hover",
  secondary:
    "border border-line-strong bg-canvas text-ink hover:border-ink hover:bg-silver",
  subtle:
    "border border-line bg-silver text-ink hover:border-ink hover:bg-canvas",
  darkPrimary:
    "border border-stage-ink bg-stage-ink text-obsidian hover:border-signal-bright hover:bg-signal-bright hover:text-obsidian",
  darkOutline:
    "border border-stage-line-strong bg-transparent text-stage-ink hover:border-stage-ink hover:bg-stage-elev",
  ghost:
    "border border-transparent bg-transparent text-ink-secondary hover:bg-silver hover:text-ink",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-[0.75rem]",
  md: "h-9 px-3.5 text-[0.78rem]",
  lg: "h-10 px-4 text-[0.82rem]",
};

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  external = false,
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: keyof typeof SIZE_CLASSES;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const classes = cn(
    "touch-target inline-flex items-center justify-center gap-1.5 rounded-[2px] font-mono font-medium whitespace-nowrap transition-colors duration-150",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
