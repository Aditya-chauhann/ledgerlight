"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SEED_LABEL } from "@/lib/data/fixtures";
import { navItems } from "./nav";
import { ThemeToggle } from "./theme-toggle";

function Icon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    grid: (
      <>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
      </>
    ),
    layers: (
      <>
        <path d="M12 3.6 20.4 8 12 12.4 3.6 8Z" />
        <path d="M3.6 12.6 12 17l8.4-4.4" />
        <path d="M3.6 16.8 12 21.2l8.4-4.4" />
      </>
    ),
    rows: (
      <>
        <rect x="3.4" y="4.4" width="17.2" height="15.2" rx="2" />
        <path d="M3.4 9.4h17.2M3.4 14.4h17.2M9.6 9.4v10.2" />
      </>
    ),
    target: (
      <>
        <circle cx="12" cy="12" r="8.2" />
        <circle cx="12" cy="12" r="3.4" />
        <path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3.4 19.4 6v6c0 4-3.1 7.3-7.4 8.6C7.7 19.3 4.6 16 4.6 12V6Z" />
        <path d="m9.2 12.1 2 2 3.6-3.9" />
      </>
    ),
    sliders: (
      <>
        <path d="M4.4 8h6M14 8h5.6M4.4 16h3.2M11.2 16h8.4" />
        <circle cx="12.2" cy="8" r="2" />
        <circle cx="9.4" cy="16" r="2" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[17px] w-[17px] shrink-0"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function Mark() {
  return (
    <span className="grid h-8 w-8 place-items-center rounded-[10px] border border-line-strong bg-surface-2">
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <defs>
          <linearGradient id="ll-mark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--ll-amber)" />
            <stop offset="100%" stopColor="var(--ll-signal)" />
          </linearGradient>
        </defs>
        <path
          d="M3 17.4c4.2 0 4.2-10.8 8.4-10.8S15.6 17.4 21 6.6"
          fill="none"
          stroke="url(#ll-mark)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="sticky top-0 z-30 hidden h-dvh w-[252px] shrink-0 flex-col border-r border-line bg-shell/80 md:flex">
        <div className="flex items-center gap-2.5 px-5 pt-5 pb-6">
          <Mark />
          <span className="font-display text-[17px] leading-none tracking-tight">
            Ledger<span className="text-amber">light</span>
          </span>
        </div>

        <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5 px-3">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] transition-colors duration-200 ${
                  active
                    ? "bg-surface-2 text-fg"
                    : "text-muted hover:bg-surface/70 hover:text-fg"
                }`}
              >
                <span
                  className={`transition-colors duration-200 ${
                    active ? "text-amber" : "text-faint group-hover:text-muted"
                  }`}
                >
                  <Icon name={item.icon} />
                </span>
                <span className="flex flex-col leading-tight">
                  {item.label}
                  <span className="text-[11px] text-faint">{item.hint}</span>
                </span>
                {active ? (
                  <span className="glow-amber absolute top-1/2 right-2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-amber" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3 border-t border-line px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-amber/15 text-[10px] font-semibold text-amber">
              AR
            </span>
            <span className="flex-1 text-[12px] text-fg">Ananya Rao</span>
            <span className="rounded-full border border-line px-1.5 py-0.5 text-[10px] tracking-wide text-muted uppercase">
              admin
            </span>
          </div>
          <p className="font-mono text-[10.5px] text-faint">
            {SEED_LABEL} · synthetic
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-ink/85 px-4 py-3 backdrop-blur-md md:hidden">
          <Mark />
          <span className="font-display text-[15px] tracking-tight">
            Ledger<span className="text-amber">light</span>
          </span>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        <div className="hidden justify-end px-8 pt-6 md:flex">
          <ThemeToggle />
        </div>

        <main className="min-w-0 flex-1 px-4 pt-4 pb-12 sm:px-6 md:px-8 md:pt-4">
          <div className="mx-auto w-full max-w-[1180px]">{children}</div>
        </main>

        <nav
          aria-label="Main"
          className="sticky bottom-0 z-20 flex gap-1 overflow-x-auto border-t border-line bg-shell/95 px-2 py-2 backdrop-blur-md md:hidden"
        >
          {navItems.slice(0, 4).map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex-1 rounded-lg px-2 py-2 text-center text-[11px] whitespace-nowrap transition-colors ${
                  active ? "bg-surface-2 text-amber" : "text-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
