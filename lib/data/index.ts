import { REFERENCE_NOW } from "@/lib/format";
import {
  anomalies,
  auditEvents,
  cases,
  ledger,
  payouts,
  proofs,
  severityRank,
  users,
} from "./fixtures";
import type {
  Anomaly,
  AuditEvent,
  Case,
  DashboardSnapshot,
  LedgerEntry,
  PayoutRequest,
  Proof,
  User,
} from "./types";

/**
 * The only door into data.
 *
 * Today it reads the seeded fixtures. Later the same functions read Postgres
 * through the API. Screens never learn the difference, so the swap touches
 * this file and nothing else.
 */

const ASYNC_TICK = 0;

async function settle<T>(value: T): Promise<T> {
  await Promise.resolve(ASYNC_TICK);
  return value;
}

export async function getCurrentUser(): Promise<User> {
  return settle(users[0]!);
}

export async function listPayouts(): Promise<PayoutRequest[]> {
  return settle([...payouts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

export async function listProofs(): Promise<Proof[]> {
  return settle([...proofs]);
}

/** Newest first. Severity is a filter, never a sort key. */
export async function listAnomalies(): Promise<Anomaly[]> {
  return settle([...anomalies].sort((a, b) => b.detectedAt.localeCompare(a.detectedAt)));
}

export async function listCases(): Promise<Case[]> {
  return settle(sortCases(cases));
}

export async function getCase(id: string): Promise<Case | null> {
  return settle(cases.find((item) => item.id === id) ?? null);
}

export async function listLedger(): Promise<LedgerEntry[]> {
  return settle([...ledger].sort((a, b) => b.postedAt.localeCompare(a.postedAt)));
}

export async function listAuditEvents(): Promise<AuditEvent[]> {
  return settle([...auditEvents].sort((a, b) => b.at.localeCompare(a.at)));
}

export async function getDashboard(): Promise<DashboardSnapshot> {
  const settled = payouts.filter((payout) => payout.state === "PAID");
  // Matched means a readable proof is tied to the request. A proof on a pending
  // request never counts, so the rate can only reach 100% when every settled
  // payout really carries evidence.
  const matched = settled.filter((payout) => payout.proofId);
  const readable = proofs.filter((proof) => proof.extracted.amountPaise !== null);
  const openCases = cases.filter((item) => item.status !== "cleared");
  const high = anomalies.filter((item) => item.severity === "high");

  const heldIds = new Set(openCases.map((item) => item.payoutId));
  const heldValue = sumAmounts(payouts.filter((payout) => heldIds.has(payout.id)));
  const allAnomalies = await listAnomalies();

  return settle({
    payoutsTotal: payouts.length,
    payoutValuePaise: sumAmounts(payouts),
    settledCount: settled.length,
    matchedCount: matched.length,
    readableProofs: readable.length,
    settledValuePaise: sumAmounts(settled),
    matchedValuePaise: sumAmounts(matched),
    matchRate: matched.length / Math.max(settled.length, 1),
    openCases: openCases.length,
    heldValuePaise: heldValue,
    highSeverity: high.length,
    highSeverityKinds: [...new Set(high.map((item) => item.kind))],
    anomalies: allAnomalies.slice(0, 5),
    queue: sortCases(openCases).slice(0, 4),
    pipeline: [
      {
        step: "Ingest",
        count: payouts.length,
        valuePaise: sumAmounts(payouts),
        note: "requests received",
      },
      {
        step: "Extract",
        count: proofs.length,
        valuePaise: sumExtracted(readable),
        note: `${readable.length} readable`,
      },
      {
        step: "Match",
        count: matched.length,
        valuePaise: sumAmounts(matched),
        note: "proof tied to a request",
      },
      {
        step: "Review",
        count: openCases.length,
        valuePaise: heldValue,
        note: "held for a human",
        branch: true,
      },
      {
        step: "Settle",
        count: settled.length,
        valuePaise: sumAmounts(settled),
        note: `${settled.length - matched.length} without a matched proof`,
      },
    ],
  });
}

function sumAmounts(items: { amountPaise: number }[]): number {
  return items.reduce((total, item) => total + item.amountPaise, 0);
}

function sumExtracted(items: Proof[]): number {
  return items.reduce(
    (total, proof) => total + (proof.extracted.amountPaise ?? 0),
    0,
  );
}

/** Priority first, then newest. Used for the human review queue. */
function sortCases(items: Case[]): Case[] {
  return [...items].sort((a, b) => {
    const rank = severityRank(b.priority) - severityRank(a.priority);
    return rank !== 0 ? rank : b.openedAt.localeCompare(a.openedAt);
  });
}

/** Reference time of the demo world, exposed so screens do not call Date.now(). */
export const demoNow = REFERENCE_NOW;
