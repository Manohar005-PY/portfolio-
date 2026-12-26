"use client";

import { Printer } from "lucide-react";

export function PrintResumeButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print touch-target inline-flex h-9 items-center gap-1.5 rounded-[2px] bg-ink px-4 font-mono text-[0.75rem] font-semibold text-canvas transition-colors duration-150 hover:bg-signal"
    >
      <Printer className="h-3.5 w-3.5" aria-hidden={true} />
      <span>Print / Save as PDF</span>
    </button>
  );
}
