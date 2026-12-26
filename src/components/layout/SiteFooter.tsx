import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";

export function SiteFooter() {
  return (
    <footer className="dark-zone border-t border-stage-line bg-obsidian text-stage-ink">
      <div className="mx-auto flex w-full max-w-[var(--container-max)] flex-col gap-10 px-5 py-12 sm:px-7">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <a
              href={`mailto:${profile.email}`}
              className="group inline-flex items-baseline gap-2 font-display text-[clamp(2rem,4vw,3rem)] font-medium tracking-[-0.035em] text-stage-ink transition-colors duration-150 hover:text-signal-bright"
            >
              <span>Let&apos;s talk</span>
              <ArrowUpRight
                className="h-6 w-6 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden={true}
              />
            </a>
            <p className="mt-1 font-mono text-[0.78rem] text-stage-muted">
              {profile.email}
            </p>
          </div>

          <nav
            aria-label="Footer links"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[0.75rem] text-stage-muted"
          >
            <a
              href="https://github.com/Manohar005-PY"
              target="_blank"
              rel="noreferrer"
              className="hover:text-stage-ink"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/manohar-d-821a19303/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-stage-ink"
            >
              LinkedIn
            </a>
            <a
              href="https://leetcode.com/u/DManohar005/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-stage-ink"
            >
              LeetCode
            </a>
            <a
              href="https://mykage.in/"
              target="_blank"
              rel="noreferrer"
              className="text-ok-bright hover:text-stage-ink"
            >
              mykage.in
            </a>
            <Link href="/contact#resume" className="text-stage-ink hover:text-signal-bright">
              Resume Summary
            </Link>
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-stage-line pt-5 font-mono text-[0.72rem] text-stage-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {profile.name}</p>
          <p className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-signal-bright" aria-hidden="true" />
            <span>Bengaluru, IN</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
