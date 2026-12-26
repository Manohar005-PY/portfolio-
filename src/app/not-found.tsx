import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DatumStrip } from "@/components/ui/DatumStrip";

export default function NotFound() {
  return (
    <section className="mx-auto w-full max-w-[var(--container-max)] border-x border-line py-20 px-4 sm:px-6">
      <div className="max-w-[540px] border border-line-strong bg-canvas">
        <DatumStrip refCode="404" title="Route Not Found" stamp="ERROR" tone="signal" />
        <div className="p-6">
          <h1 className="font-display text-[2rem] font-bold leading-[1.06] tracking-[-0.03em] text-ink">
            This page could not be found.
          </h1>
          <p className="mt-3 text-[0.94rem] leading-relaxed text-ink-secondary">
            The requested route does not exist or may have moved. Use one of the verified sections below.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 font-mono text-[0.74rem]">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-[2px] bg-ink px-3.5 font-semibold text-canvas hover:bg-signal"
            >
              <span>00 Home</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
            </Link>
            <Link
              href="/work"
              className="inline-flex h-9 items-center rounded-[2px] border border-line-strong px-3.5 text-ink hover:bg-silver"
            >
              01 Work Matrix
            </Link>
            <Link
              href="/lab"
              className="inline-flex h-9 items-center rounded-[2px] border border-line-strong px-3.5 text-ink hover:bg-silver"
            >
              02 Instrument Lab
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
