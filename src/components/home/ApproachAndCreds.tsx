import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";

export function ApproachAndCreds() {
  return (
    <>
      {/* BAND 3: Engineering Approach (Open gallery hairline rows — NO boxes!) */}
      <section
        id="approach"
        aria-label="Engineering approach"
        className="scroll-mt-16 bg-canvas py-20 sm:py-28"
      >
        <div className="mx-auto grid w-full max-w-[var(--container-max)] grid-cols-1 gap-12 px-5 sm:px-7 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.1em] text-signal">
                Approach
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.04] tracking-[-0.035em] text-ink">
                How I design for backend failures.
              </h2>
              <p className="mt-3 font-mono text-[0.74rem] text-ink-secondary">
                {profile.ethosQuote}
              </p>
              <p className="mt-4 max-w-[42ch] text-[0.96rem] leading-[1.65] text-ink-muted">
                Every principle below maps to an invariant enforced in PostgreSQL, HTTP validation, or automated tests across my four repositories.
              </p>
              <div className="mt-7">
                <Link
                  href="/lab"
                  className="group inline-flex items-center gap-1.5 font-mono text-[0.78rem] font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:text-signal hover:decoration-signal"
                >
                  <span>Try the failure simulators in Lab</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden={true} />
                </Link>
              </div>
            </div>
          </div>

          <ol className="border-t border-line-strong lg:col-span-7">
            {profile.principles.map((p) => (
              <li
                key={p.index}
                className="grid grid-cols-1 gap-2 border-b border-line py-6 sm:grid-cols-12 sm:items-baseline sm:gap-4"
              >
                <span className="font-mono text-[0.76rem] font-semibold text-signal tabular sm:col-span-2">
                  {p.index}
                </span>
                <div className="sm:col-span-10">
                  <h3 className="font-display text-[1.25rem] font-semibold tracking-[-0.02em] text-ink">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 max-w-[58ch] text-[0.94rem] leading-[1.6] text-ink-secondary">
                    {p.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* BAND 4: Stack & Education Horizon (Quiet open silver spread, NO pill soup!) */}
      <section
        aria-label="Technical stack and education"
        className="bg-silver py-20 sm:py-24"
      >
        <div className="mx-auto grid w-full max-w-[var(--container-max)] grid-cols-1 gap-14 px-5 sm:px-7 lg:grid-cols-12">
          {/* Core Stack linked directly to repos */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between border-b border-line-strong pb-4">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.1em] text-ink-muted">
                Stack (Click Any Tech to Inspect Repo)
              </p>
              <Link href="/about" className="font-mono text-[0.72rem] font-medium text-ink hover:text-signal">
                Evidence Matrix ↗
              </Link>
            </div>

            <dl className="divide-y divide-line">
              {profile.skills.map((group) => (
                <div
                  key={group.id}
                  className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline"
                >
                  <dt className="font-mono text-[0.72rem] font-semibold text-ink sm:col-span-4">
                    {group.label}
                  </dt>
                  <dd className="flex flex-wrap gap-x-3 gap-y-1 text-[0.9rem] text-ink-secondary sm:col-span-8">
                    {group.items.map((item, i) => (
                      <span key={item.name} className="inline-flex items-baseline gap-1">
                        {item.projectSlug ? (
                          <Link
                            href={`/work/${item.projectSlug}`}
                            className="transition-colors duration-150 hover:text-signal hover:underline underline-offset-4"
                          >
                            {item.name}
                          </Link>
                        ) : (
                          <span>{item.name}</span>
                        )}
                        {i < group.items.length - 1 ? (
                          <span className="text-line-strong" aria-hidden="true">·</span>
                        ) : null}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Education & Certifications */}
          <div className="lg:col-span-5">
            <div className="border-b border-line-strong pb-4">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.1em] text-ink-muted">
                Education &amp; Training
              </p>
            </div>

            <div className="border-b border-line py-5">
              <p className="font-mono text-[0.72rem] text-ink-muted tabular">
                {profile.education.timeline}
              </p>
              <h3 className="mt-1.5 font-display text-[1.28rem] font-semibold leading-snug tracking-[-0.02em] text-ink">
                {profile.education.degree}
              </h3>
              <p className="mt-1 text-[0.92rem] text-ink-secondary">
                {profile.education.institution}, {profile.education.location}
              </p>
              <p className="mt-2 font-mono text-[0.78rem] font-semibold text-ok tabular">
                CGPA: {profile.education.cgpa}
              </p>
            </div>

            <ul className="divide-y divide-line">
              {profile.certifications.map((c) => (
                <li key={c.title} className="flex items-baseline justify-between gap-4 py-3.5">
                  <span className="text-[0.9rem] font-medium text-ink">{c.title}</span>
                  <span className="shrink-0 font-mono text-[0.7rem] text-ink-muted">{c.issuer}</span>
                </li>
              ))}
            </ul>

            <div className="pt-5">
              <Link
                href="/contact#resume"
                className="inline-flex items-center gap-1 font-mono text-[0.78rem] font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:text-signal hover:decoration-signal"
              >
                <span>Open printable 1-page Resume Summary</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
