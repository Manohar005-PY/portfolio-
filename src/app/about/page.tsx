import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, GraduationCap, Award } from "lucide-react";
import { profile } from "@/data/profile";
import { SKILL_EVIDENCE } from "@/data/systemSpecs";
import { DatumStrip } from "@/components/ui/DatumStrip";
import { ButtonLink } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";

export const metadata: Metadata = {
  title: "Profile & Skill Evidence",
  description:
    "Engineering profile of Manohar D — Skill-to-code evidence matrix, education at MVJ College of Engineering, Bengaluru, and certifications.",
};

export default function AboutPage() {
  return (
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-[var(--container-max)] border-x border-line">
        <DatumStrip
          refCode="03"
          title="Profile & Skill-to-Code Evidence Matrix"
          stamp="NO SYNTHETIC % BARS"
          tone="neutral"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Sticky Obsidian Identity Column */}
          <aside className="dark-zone border-b border-stage-line bg-obsidian text-stage-ink lg:col-span-4 lg:border-b-0 lg:border-r lg:border-stage-line">
            <div className="p-5 sm:p-6 lg:sticky lg:top-[var(--header-height)]">
              <div className="flex items-center justify-between border-b border-stage-line pb-4">
                <span className="flex h-10 w-10 items-center justify-center border border-signal-bright bg-signal-bright/10 font-mono text-[0.82rem] font-bold text-signal-bright">
                  MD
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-ok-bright/40 bg-ok-bright/10 px-2 py-0.5 font-mono text-[0.66rem] font-semibold uppercase text-ok-bright">
                  <span className="h-1.5 w-1.5 rounded-full bg-ok-bright" aria-hidden="true" />
                  <span>Open · BLR</span>
                </span>
              </div>

              <h1 className="mt-5 font-display text-[2.25rem] font-bold leading-[1.01] tracking-[-0.04em]">
                {profile.name}
              </h1>
              <p className="mt-1.5 font-mono text-[0.76rem] font-semibold text-signal-bright">
                {profile.targetRole}
              </p>

              <blockquote className="mt-5 border-l-2 border-signal-bright bg-stage px-3.5 py-2.5 font-mono text-[0.8rem] text-stage-ink">
                “{profile.ethosQuote}”
              </blockquote>

              <dl className="mt-5 divide-y divide-stage-line border-y border-stage-line font-mono text-[0.74rem]">
                <div className="py-2.5">
                  <dt className="text-[0.65rem] uppercase tracking-[0.06em] text-stage-muted">Location</dt>
                  <dd className="mt-0.5 text-stage-ink">{profile.location}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="text-[0.65rem] uppercase tracking-[0.06em] text-stage-muted">Education</dt>
                  <dd className="mt-0.5 text-stage-ink">MVJ College of Engineering</dd>
                  <dd className="text-stage-muted tabular">2023–2027 (Expected) · CGPA {profile.education.cgpa}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="text-[0.65rem] uppercase tracking-[0.06em] text-stage-muted">Email</dt>
                  <dd className="mt-0.5 break-all text-ok-bright">{profile.email}</dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap gap-2">
                <CopyButton value={profile.email} label="Copy email" surface="ink" />
                <ButtonLink href="/contact#resume" variant="signal" size="sm">
                  <span>Resume Summary</span>
                </ButtonLink>
              </div>
            </div>
          </aside>

          {/* Right Evidence & Background Column */}
          <div className="min-w-0 divide-y divide-line-strong lg:col-span-8">
            <section className="px-5 py-7 sm:px-7">
              <p className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-signal">
                Summary
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.65rem,2.7vw,2.2rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
                Focused on what happens after the request hits the server
              </h2>
              <p className="mt-3 max-w-[66ch] text-[0.96rem] leading-[1.66] text-ink-secondary">
                {profile.summaryShort}
              </p>
            </section>

            {/* Skill -> Verified Code Evidence Matrix */}
            <section>
              <DatumStrip
                refCode="EVD"
                title="Skill → Verified Repository Artifact Matrix"
                stamp={`${SKILL_EVIDENCE.length} ENTRIES`}
                tone="ok"
              />
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left font-mono text-[0.74rem]">
                  <thead>
                    <tr className="border-b border-line-strong bg-soft text-[0.66rem] uppercase tracking-[0.06em] text-ink-muted">
                      <th className="px-4 py-2.5 font-semibold">Skill</th>
                      <th className="px-3 py-2.5 font-semibold">Repo</th>
                      <th className="px-3 py-2.5 font-semibold">Verified File / Symbol</th>
                      <th className="px-3 py-2.5 font-semibold">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {SKILL_EVIDENCE.map((row) => (
                      <tr key={row.skill} className="hover:bg-soft">
                        <td className="px-4 py-3 font-semibold text-ink whitespace-nowrap">
                          {row.skill}
                          <span className="block text-[0.65rem] font-normal text-ink-muted">
                            {row.category}
                          </span>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {row.projectSlug ? (
                            <Link href={`/work/${row.projectSlug}`} className="font-semibold text-signal underline underline-offset-3 hover:text-ink">
                              {row.projectTitle}
                            </Link>
                          ) : (
                            <span className="text-ink-muted">Coursework</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-ink-secondary">{row.artifact}</td>
                        <td className="px-3 py-3 text-ok">{row.verification}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Engineering Principles */}
            <section>
              <DatumStrip refCode="OPS" title="How I Work" />
              <ol className="divide-y divide-line">
                {profile.principles.map((p) => (
                  <li key={p.index} className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12 sm:items-baseline sm:px-7">
                    <span className="font-mono text-[0.72rem] font-semibold text-signal tabular sm:col-span-1">
                      {p.index}
                    </span>
                    <h3 className="font-heading text-[0.96rem] font-bold text-ink sm:col-span-4">
                      {p.title}
                    </h3>
                    <p className="text-[0.88rem] leading-relaxed text-ink-secondary sm:col-span-7">
                      {p.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Education & Certifications */}
            <section className="grid grid-cols-1 divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="p-5 sm:p-7">
                <div className="flex items-center gap-2 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.05em] text-signal">
                  <GraduationCap className="h-4 w-4" aria-hidden={true} />
                  <span>Education</span>
                </div>
                <p className="mt-3 font-mono text-[0.72rem] text-ink-muted tabular">
                  {profile.education.timeline}
                </p>
                <h2 className="mt-1 font-display text-[1.2rem] font-bold leading-snug text-ink">
                  {profile.education.degree}
                </h2>
                <p className="mt-1.5 text-[0.88rem] text-ink-secondary">
                  {profile.education.institution}, {profile.education.location}
                </p>
                <p className="mt-3 inline-block rounded-[2px] border border-line-strong bg-silver px-2 py-0.5 font-mono text-[0.76rem] font-semibold text-ink tabular">
                  CGPA {profile.education.cgpa}
                </p>
              </div>

              <div className="p-5 sm:p-7">
                <div className="flex items-center gap-2 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.05em] text-signal">
                  <Award className="h-4 w-4" aria-hidden={true} />
                  <span>Certifications</span>
                </div>
                <ul className="mt-3 divide-y divide-line">
                  {profile.certifications.map((cert) => (
                    <li key={cert.title} className="py-2.5 first:pt-0 last:pb-0">
                      <p className="font-heading text-[0.92rem] font-semibold text-ink">
                        {cert.title}
                      </p>
                      <p className="font-mono text-[0.72rem] text-ink-muted">
                        {cert.issuer}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <div className="flex flex-wrap gap-2.5 bg-soft px-5 py-5 sm:px-7">
              <ButtonLink href="/work" variant="primary" size="sm">
                <span>Open Work Matrix</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
              </ButtonLink>
              <ButtonLink href="/lab" variant="secondary" size="sm">
                <span>Launch Instrument Lab</span>
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
