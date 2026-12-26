import type { Metadata } from "next";
import { ArrowUpRight, Download } from "lucide-react";
import { profile } from "@/data/profile";
import { getAllProjects } from "@/lib/projects";
import { DatumStrip } from "@/components/ui/DatumStrip";
import { CopyButton } from "@/components/ui/CopyButton";
import { EmailDraftComposer } from "@/components/contact/EmailDraftComposer";
import { PrintResumeButton } from "@/components/contact/PrintResumeButton";

export const metadata: Metadata = {
  title: "Contact & Resume Summary",
  description:
    "Contact Manohar D for Python Backend Developer internships. Email, GitHub, LinkedIn, LeetCode, and a printable one-page resume summary.",
};

export default function ContactPage() {
  const projects = getAllProjects().map((p) => p.frontmatter);

  return (
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-[var(--container-max)] border-x border-line">
        <div className="no-print">
          <DatumStrip
            refCode="04"
            title="Contact Ledger & Printable Resume Summary"
            stamp="NO PDF FILE HOSTED · PRINT-TO-PDF READY"
            tone="amber"
          />

          <header className="flex flex-col gap-5 border-b border-line-strong px-4 py-8 sm:px-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-display text-[clamp(2.2rem,4vw,3.35rem)] font-bold leading-[1.02] tracking-[-0.04em] text-ink">
                Get in touch
              </h1>
              <p className="mt-2 max-w-[58ch] text-[0.96rem] text-ink-secondary">
                Open to {profile.targetRole} roles. Based in {profile.location}.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <a
                href="#direct-contact"
                className="touch-target inline-flex h-9 items-center rounded-[2px] border border-line-strong bg-canvas px-3.5 font-mono text-[0.74rem] font-semibold text-ink hover:bg-silver"
              >
                Direct Channels
              </a>
              <a
                href="#resume"
                className="touch-target inline-flex h-9 items-center rounded-[2px] bg-ink px-3.5 font-mono text-[0.74rem] font-semibold text-canvas hover:bg-signal"
              >
                Resume Summary
              </a>
            </div>
          </header>

          {/* Plain-English Hairline Contact Ledger | Clean Draft Composer */}
          <section
            id="direct-contact"
            className="grid scroll-mt-16 grid-cols-1 divide-y divide-line-strong border-b border-line-strong lg:grid-cols-12 lg:divide-x lg:divide-y-0"
          >
            <div className="dark-zone bg-obsidian text-stage-ink lg:col-span-5">
              <div className="p-5 sm:p-6">
                <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-signal-bright">
                  Direct Email
                </p>
                <p className="mt-1.5 break-all font-mono text-[1.1rem] font-semibold text-ok-bright">
                  {profile.email}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <CopyButton value={profile.email} label="Copy email" surface="ink" />
                  <a
                    href={`mailto:${profile.email}`}
                    className="touch-target inline-flex h-8 items-center gap-1 rounded-[2px] bg-signal-bright px-3 font-mono text-[0.72rem] font-semibold text-obsidian hover:bg-stage-ink"
                  >
                    <span>Open Mail</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
                  </a>
                </div>

                <ul className="mt-6 divide-y divide-stage-line border-t border-stage-line">
                  {profile.channels.map((ch) => {
                    const isExternal = ch.href.startsWith("http");
                    return (
                      <li
                        key={ch.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-3"
                      >
                        <div className="min-w-0">
                          <p className="font-heading text-[0.92rem] font-semibold text-stage-ink">
                            {ch.label}
                          </p>
                          <p className="break-all font-mono text-[0.71rem] text-stage-muted">
                            {ch.handle}
                          </p>
                        </div>
                        <a
                          href={ch.href}
                          target={isExternal ? "_blank" : undefined}
                          rel={isExternal ? "noreferrer" : undefined}
                          className="touch-target inline-flex h-7 items-center gap-1 rounded-[2px] border border-stage-line-strong px-2.5 font-mono text-[0.7rem] text-stage-ink hover:border-signal-bright hover:bg-signal-bright hover:text-obsidian"
                        >
                          <span>Open</span>
                          {isExternal ? (
                            <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
                          ) : null}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="bg-silver/40 lg:col-span-7">
              <EmailDraftComposer />
            </div>
          </section>
        </div>

        {/* Printable 1-Page Resume Summary (#resume) */}
        <section
          id="resume"
          aria-label="Printable Resume Summary"
          className="scroll-mt-16 bg-canvas p-5 sm:p-8 lg:p-10"
        >
          <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-line-strong pb-4">
            <div>
              <p className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-signal">
                1-Page Printable Copy
              </p>
              <h2 className="mt-1 font-display text-[1.6rem] font-bold tracking-[-0.03em] text-ink">
                Resume Summary
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {profile.redactedResumePdfPath ? (
                <a
                  href={profile.redactedResumePdfPath}
                  download
                  className="touch-target inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-line-strong px-3.5 font-mono text-[0.75rem] font-semibold text-ink hover:bg-silver"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden={true} />
                  <span>Download PDF</span>
                </a>
              ) : null}
              <PrintResumeButton />
            </div>
          </div>

          <div className="mx-auto max-w-[780px] text-ink">
            <div className="print-avoid-break print-rule border-b border-ink pb-4">
              <h3 className="font-display text-[2rem] font-bold leading-none tracking-[-0.035em]">
                {profile.name}
              </h3>
              <p className="mt-1.5 font-heading text-[1rem] font-semibold text-ink">
                {profile.targetRole}
              </p>
              <p className="print-muted mt-2 font-mono text-[0.75rem] text-ink-muted">
                {profile.location} ·{" "}
                <a href={`mailto:${profile.email}`} className="underline">
                  {profile.email}
                </a>{" "}
                ·{" "}
                <a href="https://github.com/Manohar005-PY" target="_blank" rel="noreferrer" className="underline">
                  github.com/Manohar005-PY
                </a>{" "}
                ·{" "}
                <a href="https://www.linkedin.com/in/manohar-d-821a19303/" target="_blank" rel="noreferrer" className="underline">
                  linkedin.com/in/manohar-d-821a19303
                </a>{" "}
                ·{" "}
                <a href="https://leetcode.com/u/DManohar005/" target="_blank" rel="noreferrer" className="underline">
                  leetcode.com/u/DManohar005
                </a>
              </p>
            </div>

            <div className="print-avoid-break print-rule mt-4 border-b border-line pb-4">
              <h4 className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.05em] text-signal">
                Summary
              </h4>
              <p className="mt-1.5 text-[0.9rem] leading-relaxed text-ink-secondary">
                {profile.summaryShort}
              </p>
            </div>

            <div className="print-avoid-break print-rule mt-4 border-b border-line pb-4">
              <h4 className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.05em] text-signal">
                Technical Skills
              </h4>
              <dl className="mt-2 grid gap-1.5 text-[0.875rem]">
                {profile.skills.map((g) => (
                  <div key={g.id}>
                    <dt className="inline font-semibold text-ink">{g.label}: </dt>
                    <dd className="inline text-ink-secondary">{g.items.map((i) => i.name).join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="print-rule mt-4 border-b border-line pb-4">
              <h4 className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.05em] text-signal">
                Projects
              </h4>
              <div className="mt-3 grid gap-4">
                {projects.map((p) => (
                  <div key={p.slug} className="print-avoid-break">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-heading text-[0.95rem] font-semibold text-ink">
                        {p.title} — {p.projectType}
                      </p>
                      <p className="print-muted font-mono text-[0.72rem] text-ink-muted">
                        <a href={p.repoUrl} target="_blank" rel="noreferrer" className="underline">
                          GitHub
                        </a>
                        {p.liveUrl ? (
                          <>
                            {" "}·{" "}
                            <a href={p.liveUrl} target="_blank" rel="noreferrer" className="underline">
                              mykage.in
                            </a>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <p className="print-muted font-mono text-[0.71rem] text-ink-muted">
                      {p.stack.join(", ")}
                    </p>
                    <ul className="mt-1 list-square space-y-0.5 pl-4 text-[0.85rem] leading-snug text-ink-secondary">
                      {p.resumeBullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="print-avoid-break mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h4 className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.05em] text-signal">
                  Education
                </h4>
                <p className="mt-1 text-[0.875rem] font-semibold text-ink">{profile.education.degree}</p>
                <p className="print-muted text-[0.85rem] text-ink-muted">
                  {profile.education.institution}, {profile.education.location}
                </p>
                <p className="font-mono text-[0.74rem] text-ink tabular">
                  {profile.education.timeline} · CGPA: {profile.education.cgpa}
                </p>
              </div>
              <div>
                <h4 className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.05em] text-signal">
                  Certifications
                </h4>
                <ul className="mt-1 space-y-0.5 text-[0.85rem] text-ink-secondary">
                  {profile.certifications.map((c) => (
                    <li key={c.title}>
                      {c.title} — {c.issuer}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <p className="no-print mt-6 border-t border-line pt-4 font-mono text-[0.72rem] text-ink-muted">
            Use Print / Save as PDF for a clean one-page copy. Personal phone number is excluded for privacy.
          </p>
        </section>
      </div>
    </div>
  );
}
