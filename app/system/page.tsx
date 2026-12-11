import type { Metadata } from "next";

export const metadata: Metadata = { title: "Design system — Ledgerlight" };

const palette = [
  { token: "ink", value: "#06080B", use: "Page background, dark theme" },
  { token: "shell", value: "#0A0E13", use: "Sidebar, sticky chrome" },
  { token: "surface", value: "#0F141B", use: "Cards, panels" },
  { token: "surface-2", value: "#141B24", use: "Pressed states, wells" },
  { token: "line", value: "#1E2733", use: "Hairlines, dividers" },
  { token: "fg", value: "#E8EEF6", use: "Primary text" },
  { token: "muted", value: "#8B97A8", use: "Secondary text" },
  { token: "amber", value: "#FFB454", use: "Primary action, focus, review" },
  { token: "ember", value: "#E07B39", use: "Hover on amber, depth" },
  { token: "signal", value: "#3DDC97", use: "Settled, matched, healthy" },
  { token: "alert", value: "#FF5468", use: "Anomaly, reversal, danger" },
  { token: "ice", value: "#7CC7E8", use: "Information, low severity" },
];

const typeScale = [
  { name: "Display / 36", cls: "font-display text-[36px] font-semibold tracking-[-0.02em]", sample: "Control room" },
  { name: "Display / 24", cls: "font-display text-[24px] font-semibold tracking-[-0.01em]", sample: "Case case_004" },
  { name: "UI / 14", cls: "text-[14px]", sample: "Proof amount is ₹500 short of the payout request." },
  { name: "UI / 13", cls: "text-[13px] text-muted", sample: "The agent proposes, a human signs, the ledger records." },
  { name: "Label / 11", cls: "label", sample: "MATCH RATE" },
  { name: "Money / 30", cls: "money text-[30px]", sample: "₹4,82,300.00" },
];

export default function SystemPage() {
  return (
    <div className="mx-auto w-full max-w-[1080px] px-5 py-10 sm:px-8">
      <header className="mb-10">
        <p className="label mb-2">Checkpoint 1</p>
        <h1 className="font-display text-[34px] leading-tight font-semibold tracking-[-0.02em]">
          Design system
        </h1>
        <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-muted">
          Tokens first, screens later. Approve the palette, type and radii on
          this page, or ask for changes. Everything below is one variable away
          from changing everywhere. Toggle the theme in the top right: both
          themes use the same token names.
        </p>
      </header>

      <Section title="Palette" note="Dark values shown. Light remaps the same tokens.">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {palette.map((colour) => (
            <div key={colour.token} className="card flex items-center gap-3 p-3">
              <span
                className="h-10 w-10 shrink-0 rounded-[10px] border border-line-strong"
                style={{ background: colour.value }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-mono text-[12px] text-fg">{colour.token}</p>
                <p className="font-mono text-[10.5px] text-faint">{colour.value}</p>
                <p className="mt-0.5 truncate text-[11px] text-muted">{colour.use}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Type" note="Bricolage Grotesque, Inter Tight, JetBrains Mono.">
        <div className="card divide-y divide-line">
          {typeScale.map((row) => (
            <div key={row.name} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:gap-6">
              <span className="w-28 shrink-0 font-mono text-[10.5px] text-faint">{row.name}</span>
              <span className={row.cls}>{row.sample}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Controls" note="Every control keeps the same focus ring: 2px amber, 2px offset.">
        <div className="card flex flex-wrap items-center gap-3 p-5">
          <button
            type="button"
            className="rounded-[10px] bg-amber px-4 py-2.5 text-[13px] font-medium text-ink transition-transform duration-150 active:translate-y-px"
          >
            Hold to approve
          </button>
          <button
            type="button"
            className="rounded-[10px] border border-line-strong bg-surface-2 px-4 py-2.5 text-[13px] text-fg transition-colors hover:border-amber/60"
          >
            Request details
          </button>
          <button
            type="button"
            className="rounded-[10px] px-4 py-2.5 text-[13px] text-muted transition-colors hover:text-fg"
          >
            Dismiss
          </button>
          <span className="rounded-full border border-signal/40 bg-signal/10 px-2 py-1 text-[11px] text-signal">
            matched
          </span>
          <span className="rounded-full border border-alert/40 bg-alert/10 px-2 py-1 text-[11px] text-alert">
            duplicate
          </span>
          <span className="rounded-full border border-line px-2 py-1 font-mono text-[11px] text-muted">
            LL26000417
          </span>
        </div>
      </Section>

      <Section title="Shape and motion" note="Radii, shadows and the four durations used across the app.">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="card p-5">
            <p className="label mb-3">Radii</p>
            <div className="flex items-end gap-3">
              {[
                ["8", "rounded-[8px]"],
                ["12", "rounded-[12px]"],
                ["18", "rounded-[18px]"],
                ["26", "rounded-[26px]"],
              ].map(([label, cls]) => (
                <div key={label} className="text-center">
                  <div className={`h-14 w-14 border border-line-strong bg-surface-2 ${cls}`} />
                  <p className="mt-1.5 font-mono text-[10px] text-faint">{label}px</p>
                </div>
              ))}
            </div>
          </div>
          <div className="card p-5">
            <p className="label mb-3">Durations</p>
            <ul className="space-y-2 font-mono text-[11.5px] text-muted">
              <li>120ms · press feedback</li>
              <li>200ms · hover, colour change</li>
              <li>320ms · panel and row movement</li>
              <li>520ms · scene and route change</li>
            </ul>
            <p className="mt-3 text-[11px] text-faint">
              Reduced motion collapses all four to 1ms.
            </p>
          </div>
        </div>
      </Section>
    </div>
  );
}

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[15px] font-medium">{title}</h2>
        <p className="text-[11.5px] text-faint">{note}</p>
      </div>
      {children}
    </section>
  );
}
