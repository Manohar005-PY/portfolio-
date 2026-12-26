"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

const SUBJECT_PRESETS = [
  "Python Backend Developer Internship",
  "Technical Chat — Backend Systems",
  "Question about OrderFlow / FlowForge",
];

export function EmailDraftComposer() {
  const [name, setName] = React.useState("");
  const [subject, setSubject] = React.useState(SUBJECT_PRESETS[0]);
  const [message, setMessage] = React.useState("");

  const body = [
    message.trim() || "Hi Manohar,",
    "",
    name.trim() ? `— ${name.trim()}` : "",
  ]
    .filter((line, idx, arr) => !(line === "" && idx === arr.length - 1))
    .join("\n");

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  return (
    <div className="h-full p-5 sm:p-6">
      <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-signal">
        Draft Email
      </p>
      <p className="mt-1 text-[0.9rem] text-ink-secondary">
        Opens a pre-filled draft in your email app. Nothing is sent or stored by this site.
      </p>

      <div className="mt-5 grid gap-4">
        <label className="block font-mono text-[0.72rem] font-semibold uppercase tracking-[0.04em] text-ink">
          Your name (optional)
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex"
            className="mt-1.5 h-10 w-full rounded-[2px] border border-line-strong bg-canvas px-3 font-body text-[0.92rem] font-normal normal-case tracking-normal text-ink placeholder:text-ink-muted/70"
          />
        </label>

        <fieldset>
          <legend className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.04em] text-ink">
            Subject
          </legend>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {SUBJECT_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={subject === preset}
                onClick={() => setSubject(preset)}
                className={cn(
                  "touch-target rounded-[2px] border px-2.5 py-1 font-mono text-[0.7rem] font-medium transition-colors duration-150",
                  subject === preset
                    ? "border-ink bg-ink text-canvas"
                    : "border-line-strong bg-canvas text-ink-secondary hover:border-ink hover:text-ink"
                )}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            type="text"
            aria-label="Custom email subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-2 h-10 w-full rounded-[2px] border border-line-strong bg-canvas px-3 font-body text-[0.92rem] text-ink"
          />
        </fieldset>

        <label className="block font-mono text-[0.72rem] font-semibold uppercase tracking-[0.04em] text-ink">
          Message
          <textarea
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share a quick note about the internship role, team, or technical question..."
            className="mt-1.5 w-full rounded-[2px] border border-line-strong bg-canvas px-3 py-2 font-body text-[0.92rem] font-normal normal-case tracking-normal text-ink placeholder:text-ink-muted/70"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={mailtoHref}
            className="touch-target inline-flex h-10 items-center gap-1.5 rounded-[2px] bg-ink px-5 font-mono text-[0.76rem] font-semibold uppercase tracking-[0.04em] text-canvas transition-colors duration-150 hover:bg-signal"
          >
            <span>Open in Email App</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
          </a>
          <span className="font-mono text-[0.7rem] text-ink-muted">
            Client-side mailto link only.
          </span>
        </div>
      </div>
    </div>
  );
}
