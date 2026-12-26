"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { profile } from "@/data/profile";

const NAV_ITEMS = [
  { href: "/work", label: "Work" },
  { href: "/lab", label: "Lab" },
  { href: "/about", label: "Profile" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isLab = pathname.startsWith("/lab");
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const drawerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMounted(true);
    function onScroll() {
      setScrolled(window.scrollY > 40);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex="0"]'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      {/* Bare perimeter anchors on Home; quiet surface on inner pages */}
      <header
        className={cn(
          "z-40 w-full transition-[background-color,border-color] duration-200",
          isHome
            ? scrolled
              ? "fixed inset-x-0 top-0 h-[var(--header-height)] border-b border-line bg-canvas text-ink"
              : "fixed inset-x-0 top-0 h-[var(--header-height)] border-b border-transparent bg-transparent pointer-events-none"
            : isLab
            ? "sticky top-0 h-[var(--header-height)] border-b border-stage-line bg-obsidian text-stage-ink"
            : "sticky top-0 h-[var(--header-height)] border-b border-line bg-canvas text-ink"
        )}
      >
        <div
          className={cn(
            "flex h-full w-full items-center justify-between px-5 sm:px-7",
            !isHome && "mx-auto max-w-[var(--container-max)]"
          )}
        >
          {/* Left bare wordmark — hides cleanly at y=0 on Home to avoid duplicating huge hero Manohar D. */}
          <Link
            href="/"
            className={cn(
              "pointer-events-auto inline-flex items-center gap-2 font-mono text-[0.75rem] font-semibold uppercase tracking-[0.1em] whitespace-nowrap no-underline transition-opacity duration-200",
              isLab ? "text-stage-ink" : "text-ink",
              isHome && !scrolled ? "opacity-0 pointer-events-none md:opacity-0" : "opacity-100"
            )}
          >
            <span
              className={cn("h-1.5 w-1.5", isLab ? "bg-signal-bright" : "bg-signal")}
              aria-hidden="true"
            />
            <span>{profile.name}</span>
          </Link>

          {/* Right bare quiet links — NO bar, NO pills, NO box */}
          <nav aria-label="Primary" className="pointer-events-auto hidden items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "font-mono text-[0.73rem] tracking-[0.06em] whitespace-nowrap pb-0.5 transition-colors duration-150",
                    active
                      ? isLab
                        ? "border-b border-signal-bright text-stage-ink"
                        : "border-b border-signal text-ink font-medium"
                      : isLab
                      ? "text-stage-muted hover:text-stage-ink"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/contact#resume"
              className={cn(
                "font-mono text-[0.73rem] font-medium tracking-[0.06em] whitespace-nowrap pb-0.5 transition-colors duration-150",
                isLab
                  ? "text-stage-ink hover:text-signal-bright"
                  : "text-ink underline decoration-line-strong underline-offset-4 hover:text-signal hover:decoration-signal"
              )}
            >
              Resume Summary
            </Link>
          </nav>

          {/* Mobile trigger */}
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            aria-label="Open navigation menu"
            className={cn(
              "pointer-events-auto inline-flex h-10 w-10 items-center justify-center md:hidden",
              isLab ? "text-stage-ink" : "text-ink"
            )}
          >
            <Menu className="h-5 w-5" aria-hidden={true} />
          </button>
        </div>
      </header>

      {mounted && open
        ? createPortal(
            <div
              id="mobile-nav-drawer"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              className="fixed inset-0 z-50 flex flex-col bg-obsidian text-stage-ink md:hidden"
            >
              <div className="flex h-[var(--header-height)] shrink-0 items-center justify-between border-b border-stage-line px-5">
                <span className="inline-flex items-center gap-2 font-mono text-[0.75rem] font-semibold uppercase tracking-[0.1em]">
                  <span className="h-1.5 w-1.5 bg-signal-bright" aria-hidden="true" />
                  <span>{profile.name}</span>
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center text-stage-ink"
                >
                  <X className="h-5 w-5" aria-hidden={true} />
                </button>
              </div>

              <nav aria-label="Mobile primary" className="flex-1 overflow-y-auto px-6 py-10">
                <ul className="space-y-2">
                  <li>
                    <Link
                      href="/"
                      aria-current={pathname === "/" ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "block py-2 font-display text-[2rem] font-medium tracking-[-0.03em]",
                        pathname === "/" ? "text-signal-bright" : "text-stage-muted hover:text-stage-ink"
                      )}
                    >
                      Home
                    </Link>
                  </li>
                  {NAV_ITEMS.map((item) => {
                    const active = pathname.startsWith(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "block py-2 font-display text-[2rem] font-medium tracking-[-0.03em]",
                            active ? "text-signal-bright" : "text-stage-muted hover:text-stage-ink"
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                  <li className="pt-4">
                    <Link
                      href="/contact#resume"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1.5 font-mono text-[0.85rem] text-stage-ink underline underline-offset-4 hover:text-signal-bright"
                    >
                      <span>Resume Summary</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden={true} />
                    </Link>
                  </li>
                </ul>
              </nav>

              <div className="shrink-0 border-t border-stage-line px-6 py-5 font-mono text-[0.75rem]">
                <p className="text-stage-muted">Bengaluru, India · Open to internships</p>
                <a
                  href={`mailto:${profile.email}`}
                  className="mt-1 inline-block text-ok-bright underline underline-offset-4"
                >
                  {profile.email}
                </a>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
