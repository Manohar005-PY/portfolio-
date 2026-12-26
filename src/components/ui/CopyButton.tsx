"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export function CopyButton({
  value,
  label = "Copy",
  surface = "paper",
  className,
}: {
  value: string;
  label?: string;
  surface?: "paper" | "ink";
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          "touch-target inline-flex h-8 items-center gap-1.5 rounded-[2px] border px-2.5 font-mono text-[0.72rem] font-medium whitespace-nowrap transition-colors duration-150",
          surface === "ink"
            ? copied
              ? "border-ok-bright bg-ok-bright/15 text-ok-bright"
              : "border-stage-line-strong bg-stage text-stage-ink hover:border-stage-ink hover:bg-stage-elev"
            : copied
            ? "border-ok bg-ok-soft text-ok"
            : "border-line-strong bg-canvas text-ink hover:border-ink hover:bg-silver",
          className
        )}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" aria-hidden={true} />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden={true} />
        )}
        <span>{copied ? "Copied" : label}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? `${value} copied to clipboard` : ""}
      </span>
    </>
  );
}
