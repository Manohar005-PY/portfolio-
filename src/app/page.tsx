import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { profile } from "@/data/profile";
import { CommutatorStage } from "@/components/home/CommutatorStage";
import { ExhibitionIndex } from "@/components/home/ExhibitionIndex";
import { ApproachAndCreds } from "@/components/home/ApproachAndCreds";
import { CopyButton } from "@/components/ui/CopyButton";

export default function HomePage() {
  return (
    <div className="bg-canvas">
      {/* BAND 1: Asymmetric Identity (Manohar D) + Beloved Obsidian Commutator Plate */}
      <CommutatorStage />

      {/* BAND 2: Monumental Hairline Exhibition Index (01–04 with verified stack & proof) */}
      <ExhibitionIndex />

      {/* BAND 3 & 4: Engineering Approach (01–05) + Stack & Education */}
      <ApproachAndCreds />

      {/* BAND 5: Quiet Closing Action */}
      <section className="bg-canvas py-20 sm:py-24">
        <div className="mx-auto w-full max-w-[var(--container-max)] px-5 sm:px-7">
          <h2 className="max-w-[18ch] font-display text-[clamp(2.1rem,4.4vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.04em] text-ink">
            Ready to build reliable backend systems on your team.
          </h2>
          <p className="mt-4 max-w-[54ch] text-[0.98rem] leading-relaxed text-ink-muted">
            Seeking a {profile.targetRole} in Bengaluru or remote. Explore the full comparison matrix, interactive failure-mode simulators, or printable one-page summary below.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6 font-mono text-[0.8rem]">
            <Link
              href="/lab"
              className="group inline-flex items-center gap-1.5 font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:text-signal hover:decoration-signal"
            >
              <span>Enter Lab</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden={true} />
            </Link>
            <Link
              href="/work"
              className="inline-flex items-center gap-1 font-medium text-ink-secondary hover:text-ink"
            >
              <span>Work Matrix</span>
            </Link>
            <Link
              href="/contact#resume"
              className="inline-flex items-center gap-1 font-medium text-ink-secondary hover:text-ink"
            >
              <span>Resume Summary</span>
            </Link>
            <CopyButton value={profile.email} label={profile.email} />
          </div>
        </div>
      </section>
    </div>
  );
}
