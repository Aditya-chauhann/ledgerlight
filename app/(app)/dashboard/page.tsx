import { getDashboard } from "@/lib/data";
import { ago, money, percent, shortMoney } from "@/lib/format";
import type { AnomalyKind, Severity } from "@/lib/data/types";

export const metadata = { title: "Control room — Ledgerlight" };

const severityStyles: Record<Severity, { dot: string; text: string; label: string }> = {
  high: { dot: "bg-alert", text: "text-alert", label: "high" },
  medium: { dot: "bg-amber", text: "text-amber", label: "medium" },
  low: { dot: "bg-ice", text: "text-ice", label: "low" },
};

const kindShort: Record<AnomalyKind, string> = {
  duplicate_reference: "duplicate UTR",
  amount_mismatch: "amount gap",
  shared_account: "shared account",
  velocity: "burst",
  unpaid_proof: "unpaid proof",
};

export default async function DashboardPage() {
  const data = await getDashboard();
  const maxGate = Math.max(...data.pipeline.map((gate) => gate.count), 1);
  const highKinds = data.highSeverityKinds.map((kind) => kindShort[kind]).join(", ");

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-2">Pipeline status</p>
          <h1 className="font-display text-[30px] leading-[1.05] font-semibold tracking-[-0.02em] sm:text-[36px]">
            Control room
          </h1>
          <p className="mt-2 max-w-xl text-[13px] text-muted">
            Every rupee from ingest to settlement. The agent proposes, a human
            signs, the ledger records.
          </p>
        </div>
        <dl className="flex gap-2 text-[11px]">
          <div className="card px-3 py-2">
            <dt className="label mb-1">Requests</dt>
            <dd className="figure text-[16px] text-fg">{data.payoutsTotal}</dd>
          </div>
          <div className="card px-3 py-2">
            <dt className="label mb-1">Volume</dt>
            <dd className="figure text-[16px] text-fg">
              {shortMoney(data.payoutValuePaise)}
            </dd>
          </div>
        </dl>
      </header>

      <section aria-label="Key figures" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Settled value"
          value={shortMoney(data.settledValuePaise)}
          note={`${data.settledCount} payouts · ${money(data.settledValuePaise)} credited`}
          accent="signal"
        />
        <Kpi
          label="Match rate"
          value={percent(data.matchRate)}
          note={`${data.matchedCount} of ${data.settledCount} settled payouts carry a matched proof`}
          accent="amber"
        />
        <Kpi
          label="Held for review"
          value={String(data.openCases)}
          note={`${shortMoney(data.heldValuePaise)} blocked until a human decides`}
          accent="ice"
        />
        <Kpi
          label="High severity"
          value={String(data.highSeverity)}
          note={highKinds || "none"}
          accent="alert"
        />
      </section>

      <section aria-label="Pipeline" className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
          <h2 className="text-[13px] font-medium">Flow</h2>
          <p className="font-mono text-[10.5px] text-faint">
            ingest → extract → match → review → settle
          </p>
        </div>
        <ol className="grid grid-cols-2 divide-line sm:grid-cols-5 sm:divide-x">
          {data.pipeline.map((gate, index) => (
            <li key={gate.step} className="px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="money text-[10px] text-faint">
                  0{index + 1}
                </span>
                <span className="text-[12px] text-fg">{gate.step}</span>
                {gate.branch ? (
                  <span className="rounded-full border border-line px-1.5 py-0.5 text-[9px] tracking-wide uppercase text-faint">
                    branch
                  </span>
                ) : null}
              </div>
              <p className="figure mt-2.5 text-[26px] leading-none">{gate.count}</p>
              <p className="tnum mt-1.5 text-[11px] text-muted">
                {shortMoney(gate.valuePaise)}
              </p>
              <p className="mt-1 text-[10.5px] leading-snug text-faint">{gate.note}</p>
              <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber to-signal"
                  style={{ width: `${Math.max(6, (gate.count / maxGate) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section aria-label="Recent anomalies" className="card">
          <div className="flex items-baseline justify-between border-b border-line px-5 py-3">
            <h2 className="text-[13px] font-medium">Recent anomalies</h2>
            <span className="text-[11px] text-faint">newest first</span>
          </div>
          <ul className="divide-y divide-line">
            {data.anomalies.map((anomaly) => {
              const style = severityStyles[anomaly.severity];
              return (
                <li key={anomaly.id} className="group px-5 py-3.5 transition-colors hover:bg-surface-2/50">
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <p className="text-[13px] text-fg">{anomaly.title}</p>
                        <span className={`text-[10px] tracking-wide uppercase ${style.text}`}>
                          {style.label}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-muted">
                        {anomaly.detail}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2 font-mono text-[10.5px] text-faint">
                        <span>{anomaly.payoutId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ago(anomaly.detectedAt)}</span>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-label="Waiting for review" className="card flex flex-col">
          <div className="flex items-baseline justify-between border-b border-line px-5 py-3">
            <h2 className="text-[13px] font-medium">Waiting for a human</h2>
            <span className="text-[11px] text-faint">priority first</span>
          </div>
          <ul className="flex-1 divide-y divide-line">
            {data.queue.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-5 py-3">
                <span className="money text-[11px] text-faint">
                  {item.payoutId.slice(4)}
                </span>
                <span className="flex-1 truncate text-[12px] text-muted">
                  {item.title}
                </span>
                <span
                  className={`rounded-full border border-line px-1.5 py-0.5 text-[10px] uppercase ${severityStyles[item.priority].text}`}
                >
                  {severityStyles[item.priority].label}
                </span>
              </li>
            ))}
          </ul>
          <p className="border-t border-line px-5 py-3 text-[11px] leading-relaxed text-faint">
            Money-moving actions stay locked until a person holds to approve.
          </p>
        </section>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  note,
  accent,
}: {
  label: string;
  value: string;
  note: string;
  accent: "signal" | "amber" | "ice" | "alert";
}) {
  const bar = {
    signal: "bg-signal",
    amber: "bg-amber",
    ice: "bg-ice",
    alert: "bg-alert",
  }[accent];

  return (
    <div className="card relative overflow-hidden p-5 transition-transform duration-300 ease-out hover:-translate-y-0.5">
      <span className={`absolute inset-x-0 top-0 h-[2px] ${bar} opacity-70`} aria-hidden="true" />
      <p className="label">{label}</p>
      <p className="figure mt-3 text-[30px] leading-none">{value}</p>
      <p className="mt-2 text-[11.5px] leading-snug text-muted">{note}</p>
    </div>
  );
}
