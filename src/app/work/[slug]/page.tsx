import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { ArrowLeft, ArrowRight, ArrowUpRight, FlaskConical } from "lucide-react";
import { getAllProjects, getAllProjectSlugs, getProjectBySlug } from "@/lib/projects";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ButtonLink } from "@/components/ui/Button";
import { DatumStrip } from "@/components/ui/DatumStrip";
import { CaseStudyInstruments } from "@/components/work/CaseStudyInstruments";
import { caseStudyMdxComponents } from "@/components/mdx/CaseStudyMdxComponents";

export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const record = getProjectBySlug(slug);
  if (!record) return { title: "Case study not found" };
  return {
    title: `${record.frontmatter.title} Spec`,
    description: record.frontmatter.summary,
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const record = getProjectBySlug(slug);
  if (!record) notFound();

  const all = getAllProjects().map((p) => p.frontmatter);
  const currentIdx = all.findIndex((p) => p.slug === slug);
  const prev = currentIdx > 0 ? all[currentIdx - 1] : null;
  const next = currentIdx < all.length - 1 ? all[currentIdx + 1] : null;

  const { frontmatter: p, content } = record;

  return (
    <article className="bg-canvas">
      <div className="mx-auto w-full max-w-[var(--container-max)] border-x border-line">
        <DatumStrip
          refCode={`SPEC ${p.index}`}
          title={`Case Study / ${p.title}`}
          stamp={p.projectType}
          tone="neutral"
        />

        {/* Sharp Spec Header */}
        <header className="border-b border-line-strong bg-soft px-4 py-8 sm:px-6 lg:py-10">
          <nav aria-label="Breadcrumb" className="font-mono text-[0.72rem] text-ink-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-ink">
                  00 Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/work" className="hover:text-ink">
                  01 Work Matrix
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-ink">
                {p.title}
              </li>
            </ol>
          </nav>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[0.72rem] font-semibold text-signal tabular">
              REF-{p.index}
            </span>
            <StatusBadge status={p.status} />
          </div>

          <h1 className="mt-2.5 max-w-[18ch] font-display text-[clamp(2.35rem,4.4vw,3.75rem)] font-bold leading-[1.01] tracking-[-0.04em] text-ink">
            {p.title}
          </h1>
          <p className="mt-2.5 max-w-[66ch] text-[1.06rem] leading-[1.52] text-ink-secondary">
            {p.subtitle}
          </p>

          <dl className="mt-6 grid grid-cols-1 divide-y divide-line border border-line-strong bg-canvas sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <div className="p-3.5">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.06em] text-ink-muted">
                Type
              </dt>
              <dd className="mt-1 text-[0.86rem] font-semibold text-ink">
                {p.projectType}
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.06em] text-ink-muted">
                Role
              </dt>
              <dd className="mt-1 text-[0.86rem] font-semibold text-ink">
                {p.role}
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.06em] text-ink-muted">
                Testing
              </dt>
              <dd className="mt-1 text-[0.84rem] text-ink-secondary">
                {p.testsSummary}
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.06em] text-ink-muted">
                Storage
              </dt>
              <dd className="mt-1 text-[0.84rem] text-ink-secondary">
                {p.primaryPersistence}
              </dd>
            </div>
          </dl>

          <p className="mt-4 max-w-[82ch] border-l-2 border-signal bg-canvas px-3.5 py-2.5 font-mono text-[0.74rem] leading-relaxed text-ink-secondary">
            {p.statusNote}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <ButtonLink href={p.repoUrl} external variant="primary" size="sm">
              <span>Source on GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
            </ButtonLink>
            {p.liveUrl ? (
              <ButtonLink href={p.liveUrl} external variant="signal" size="sm">
                <span>Live Demo (mykage.in)</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
              </ButtonLink>
            ) : null}
            {p.labAnchors.map((la) => (
              <ButtonLink key={la.href} href={la.href} variant="secondary" size="sm">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden={true} />
                <span>{la.label}</span>
              </ButtonLink>
            ))}
          </div>
        </header>

        {/* Body + Sticky Left Spec Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <details className="border-b border-line bg-silver px-4 py-3 lg:hidden">
            <summary className="cursor-pointer font-mono text-[0.78rem] font-semibold uppercase tracking-[0.05em] text-ink">
              Jump to section
            </summary>
            <ul className="mt-2.5 grid gap-1.5 border-t border-line pt-2.5 font-mono text-[0.78rem]">
              {p.toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="text-ink-secondary hover:text-signal">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>

          <aside className="hidden border-r border-line bg-soft lg:col-span-3 lg:block">
            <div className="sticky top-[var(--header-height)] space-y-0">
              {p.keyMetrics.length > 0 ? (
                <div className="dark-zone border-b border-stage-line bg-obsidian p-4 text-stage-ink">
                  <p className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.06em] text-signal-bright">
                    Measured / Verified
                  </p>
                  <div className="mt-2.5 divide-y divide-stage-line">
                    {p.keyMetrics.slice(0, 4).map((m) => (
                      <div key={m.label} className="py-2.5 first:pt-0 last:pb-0">
                        <span className="block font-mono text-[0.66rem] text-stage-muted">
                          {m.label}
                        </span>
                        <span className="mt-0.5 block font-mono text-[1.05rem] font-bold text-ok-bright tabular">
                          {m.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="border-b border-line p-4">
                <p className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Contents
                </p>
                <nav aria-label="Case study sections" className="mt-2.5">
                  <ul className="grid gap-1.5 font-mono text-[0.75rem]">
                    {p.toc.map((item, idx) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="group flex items-baseline gap-2 text-ink-secondary hover:text-signal"
                        >
                          <span className="text-[0.68rem] tabular text-ink-muted group-hover:text-signal">
                            0{idx + 1}
                          </span>
                          <span>{item.label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>

              <div className="p-4">
                <p className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Stack
                </p>
                <ul className="mt-2 flex flex-wrap gap-1">
                  {p.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-[2px] border border-line bg-canvas px-1.5 py-0.5 font-mono text-[0.68rem] text-ink"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>

          <div className="min-w-0 px-4 py-8 sm:px-6 lg:col-span-9 lg:px-8">
            <CaseStudyInstruments slug={p.slug} />

            <div className="atlas-prose">
              <MDXRemote
                source={content}
                components={caseStudyMdxComponents}
                options={{
                  blockJS: false,
                  blockDangerousJS: true,
                  mdxOptions: {
                    remarkPlugins: [remarkGfm],
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Adjacent Case Studies */}
        <nav
          aria-label="Adjacent case studies"
          className="grid grid-cols-1 divide-y divide-line-strong border-t border-line-strong sm:grid-cols-2 sm:divide-x sm:divide-y-0"
        >
          {prev ? (
            <Link
              href={`/work/${prev.slug}`}
              className="group flex flex-col bg-canvas p-5 transition-colors duration-150 hover:bg-silver"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.05em] text-ink-muted">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden={true} />
                <span>Previous Spec</span>
              </span>
              <span className="mt-1.5 font-display text-[1.4rem] font-bold tracking-[-0.025em] group-hover:text-signal">
                {prev.title}
              </span>
            </Link>
          ) : (
            <div className="hidden bg-soft sm:block" />
          )}

          {next ? (
            <Link
              href={`/work/${next.slug}`}
              className="group flex flex-col items-end bg-canvas p-5 text-right transition-colors duration-150 hover:bg-silver"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.05em] text-ink-muted">
                <span>Next Spec</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
              </span>
              <span className="mt-1.5 font-display text-[1.4rem] font-bold tracking-[-0.025em] group-hover:text-signal">
                {next.title}
              </span>
            </Link>
          ) : (
            <Link
              href="/work"
              className="group flex flex-col items-end bg-canvas p-5 text-right transition-colors duration-150 hover:bg-silver"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.05em] text-ink-muted">
                <span>Back to Matrix</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
              </span>
              <span className="mt-1.5 font-display text-[1.4rem] font-bold tracking-[-0.025em] group-hover:text-signal">
                All Repositories
              </span>
            </Link>
          )}
        </nav>
      </div>
    </article>
  );
}
