import { REFERENCE_NOW } from "@/lib/format";
import type {
  Anomaly,
  AuditEvent,
  BankAccount,
  Case,
  LedgerEntry,
  PayoutRequest,
  Proof,
  Severity,
  User,
} from "./types";

/**
 * Synthetic world, generated from a fixed seed.
 *
 * Nothing here is random at render time: the same seed always produces the
 * same payouts, anomalies and hashes. That keeps screenshots, tests and the
 * evaluation set reproducible.
 */

const SEED = 20261211;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(SEED);
const pick = <T,>(items: readonly T[]): T =>
  items[Math.floor(rand() * items.length)]!;
const between = (min: number, max: number) =>
  Math.floor(rand() * (max - min + 1)) + min;

const NOW = new Date(REFERENCE_NOW).getTime();
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const iso = (ms: number) => new Date(ms).toISOString();

export const SEED_LABEL = `seed ${SEED}`;

/* ------------------------------- people -------------------------------- */

const NAMES = [
  ["Ananya Rao", "ananya.rao"],
  ["Vikram Sethi", "vikram.sethi"],
  ["Meera Iyer", "meera.iyer"],
  ["Rohit Bansal", "rohit.bansal"],
  ["Sana Qureshi", "sana.qureshi"],
  ["Karan Malhotra", "karan.malhotra"],
  ["Divya Nair", "divya.nair"],
  ["Arjun Deshpande", "arjun.deshpande"],
  ["Nisha Patel", "nisha.patel"],
  ["Faizan Khan", "faizan.khan"],
  ["Ishita Bose", "ishita.bose"],
  ["Manav Gupta", "manav.gupta"],
  ["Tara Menon", "tara.menon"],
  ["Dev Sharma", "dev.sharma"],
] as const;

export const users: User[] = NAMES.map(([name, handle], index) => ({
  id: `usr_${String(index + 1).padStart(3, "0")}`,
  name,
  handle,
  role: index === 0 ? "admin" : index === 1 ? "operator" : "operator",
}));

/* ------------------------------- accounts ------------------------------ */

const BANKS = [
  ["Meridian Bank", "MRDN"],
  ["Northline Bank", "NRLN"],
  ["Kavach Bank", "KVCH"],
  ["Sunrise Payments Bank", "SNRS"],
] as const;

export const accounts: BankAccount[] = Array.from({ length: 7 }, (_, index) => {
  const [bankName, code] = BANKS[index % BANKS.length]!;
  return {
    id: `acc_${String(index + 1).padStart(3, "0")}`,
    bankName,
    last4: String(4000 + index * 137).slice(-4),
    ifsc: `${code}0${String(120041 + index * 379)}`,
    holders: [],
  };
});

/** Account 6 is shared by three different users. This is a planted anomaly. */
const SHARED_ACCOUNT = accounts[5]!;

/* -------------------------------- payouts ------------------------------ */

const UTR_PREFIX = "LL26";

function makeUtr(sequence: number): string {
  return `${UTR_PREFIX}${String(sequence).padStart(6, "0")}`;
}

const STATE_POOL = [
  "PAID",
  "PAID",
  "PAID",
  "PAID",
  "PAID",
  "PAID",
  "PAID",
  "PROCESSING",
  "PROCESSING",
  "INITIATED",
  "DISPUTED",
  "REVERSED",
  "EXPIRED",
] as const;

export const payouts: PayoutRequest[] = [];

let sequence = 1;
for (let index = 0; index < 58; index += 1) {
  const user = users[between(0, users.length - 1)]!;
  const account = index % 9 === 4 ? SHARED_ACCOUNT : pick(accounts);
  const state = pick(STATE_POOL);
  const createdAt = NOW - between(1, 11) * DAY - between(0, 23) * HOUR;
  const amountPaise = between(24_900, 4_850_000);

  payouts.push({
    id: `pay_${String(index + 1).padStart(3, "0")}`,
    userId: user.id,
    userName: user.name,
    accountId: account.id,
    accountLast4: account.last4,
    amountPaise,
    createdAt: iso(createdAt),
    state,
    utr: state === "INITIATED" ? null : makeUtr(sequence++),
    claimState: state === "PAID" ? "claimed" : "free",
    proofId: null,
  });
}

/* -------------------------------- proofs ------------------------------- */

const QUALITIES = [
  "clean",
  "clean",
  "clean",
  "clean",
  "blurred",
  "low_contrast",
  "cropped",
] as const;

export const proofs: Proof[] = [];

for (const payout of payouts) {
  if (rand() > 0.78) continue;
  const quality = pick(QUALITIES);
  const readable = quality === "clean" || quality === "blurred";
  const status =
    payout.state === "PAID"
      ? "PAID"
      : payout.state === "PROCESSING"
        ? rand() > 0.5
          ? "PENDING"
          : "PAID"
        : payout.state === "REVERSED"
          ? "FAILED"
          : "PAID";

  const proof: Proof = {
    id: `prf_${payout.id.slice(4)}`,
    payoutId: payout.id,
    fileName: `upi-${payout.id.slice(4)}.png`,
    capturedAt: iso(new Date(payout.createdAt).getTime() + between(4, 90) * MINUTE),
    quality,
    extracted: {
      amountPaise: readable ? payout.amountPaise : null,
      status,
      reference: readable && payout.utr ? payout.utr : null,
      confidence: readable ? 0.86 + rand() * 0.12 : 0.31 + rand() * 0.2,
    },
  };

  proofs.push(proof);
  if (status === "PAID" && readable) {
    payout.proofId = proof.id;
  }
}

/*
 * A settled payout must carry a readable proof. If the first capture could
 * not be read, the operator uploads a retake. Without this rule the world
 * could hold money settled with no evidence, and the flow would show more
 * money settled than matched.
 */
for (const payout of payouts) {
  if (payout.state !== "PAID" || payout.proofId) continue;
  const proof: Proof = {
    id: `prf_${payout.id.slice(4)}r`,
    payoutId: payout.id,
    fileName: `upi-${payout.id.slice(4)}-retake.png`,
    capturedAt: iso(new Date(payout.createdAt).getTime() + between(30, 180) * MINUTE),
    quality: "clean",
    extracted: {
      amountPaise: payout.amountPaise,
      status: "PAID",
      reference: payout.utr,
      confidence: 0.94 + rand() * 0.05,
    },
  };
  proofs.push(proof);
  payout.proofId = proof.id;
}

/* ----------------------------- planted faults -------------------------- */

export const anomalies: Anomaly[] = [];

const paid = payouts.filter((p) => p.state === "PAID" && p.utr);

// 1. Duplicate reference: two payouts claim the same UTR.
const dupSource = paid[0]!;
const dupTarget = paid[1]!;
dupTarget.utr = dupSource.utr;
anomalies.push({
  id: "anm_001",
  kind: "duplicate_reference",
  severity: "high",
  payoutId: dupTarget.id,
  title: "Same UTR claimed twice",
  detail: `${dupTarget.id} and ${dupSource.id} both claim ${dupSource.utr}. Only one bank credit exists.`,
  detectedAt: iso(NOW - 42 * MINUTE),
});

// 2. Amount mismatch: proof shows a different amount than the request.
const mismatch = paid[2]!;
const mismatchProof = proofs.find((p) => p.payoutId === mismatch.id);
if (mismatchProof) {
  mismatchProof.extracted.amountPaise = mismatch.amountPaise - 50_000;
  anomalies.push({
    id: "anm_002",
    kind: "amount_mismatch",
    severity: "medium",
    payoutId: mismatch.id,
    title: "Proof amount is ₹500 short",
    detail: `Screenshot shows ₹${(mismatchProof.extracted.amountPaise / 100).toLocaleString("en-IN")} against a request of ₹${(mismatch.amountPaise / 100).toLocaleString("en-IN")}.`,
    detectedAt: iso(NOW - 3 * HOUR),
  });
}

// 3. One bank account used by several users.
const sharedUser = users[4]!;
anomalies.push({
  id: "anm_003",
  kind: "shared_account",
  severity: "high",
  payoutId: payouts.find(
    (p) => p.accountId === SHARED_ACCOUNT.id && p.userId !== sharedUser.id,
  )!.id,
  title: "One account, three identities",
  detail: `Account ending ${SHARED_ACCOUNT.last4} receives payouts for 3 different users.`,
  detectedAt: iso(NOW - 6 * HOUR),
});

// 4. Velocity: a burst of withdrawals inside a few minutes.
const burstUser = users[7]!;
for (let index = 0; index < 6; index += 1) {
  const at = NOW - 9 * MINUTE + index * MINUTE;
  payouts.push({
    id: `pay_v${String(index + 1).padStart(2, "0")}`,
    userId: burstUser.id,
    userName: burstUser.name,
    accountId: accounts[2]!.id,
    accountLast4: accounts[2]!.last4,
    amountPaise: between(40_000, 1_20_000),
    createdAt: iso(at),
    state: "INITIATED",
    utr: null,
    claimState: "free",
    proofId: null,
  });
}
anomalies.push({
  id: "anm_004",
  kind: "velocity",
  severity: "high",
  payoutId: "pay_v06",
  title: "6 withdrawals in 9 minutes",
  detail: `${burstUser.name} opened 6 payout requests in 9 minutes, total ₹1.9L.`,
  detectedAt: iso(NOW - 8 * MINUTE),
});

// 5. Pending proof treated as paid. A separate payout from faults 1 to 3, so
// each story stands on its own.
const claimedIds = new Set([
  dupSource.id,
  dupTarget.id,
  mismatch.id,
  anomalies[2]!.payoutId,
]);
const pendingTarget = payouts.find(
  (p) => p.state === "PAID" && p.proofId && !claimedIds.has(p.id),
)!;
const pendingProof = proofs.find((p) => p.payoutId === pendingTarget.id);
if (pendingProof) {
  pendingProof.extracted.status = "PENDING";
  pendingTarget.proofId = null;
  pendingTarget.claimState = "expired";
  anomalies.push({
    id: "anm_005",
    kind: "unpaid_proof",
    severity: "high",
    payoutId: pendingTarget.id,
    title: "Marked paid, proof says pending",
    detail: "The screenshot reads PENDING. The payout was set to PAID before settlement.",
    detectedAt: iso(NOW - 5 * HOUR),
  });
}

// 6. Low-severity timing note, so severity filtering has more than one level.
anomalies.push({
  id: "anm_006",
  kind: "amount_mismatch",
  severity: "low",
  payoutId: payouts[9]!.id,
  title: "Settlement two hours late",
  detail: "Proof arrived after the 90 minute claim window and was re-queued.",
  detectedAt: iso(NOW - 26 * HOUR),
});

/* --------------------------------- cases -------------------------------- */

const CASE_TITLES: Record<Anomaly["kind"], string> = {
  duplicate_reference: "Duplicate UTR claim",
  amount_mismatch: "Amount does not match proof",
  shared_account: "Shared payout account",
  velocity: "Withdrawal burst",
  unpaid_proof: "Unpaid proof marked paid",
};

export const cases: Case[] = anomalies.map((anomaly, index) => ({
  id: `case_${String(index + 1).padStart(3, "0")}`,
  payoutId: anomaly.payoutId,
  priority: anomaly.severity,
  status: anomaly.severity === "low" ? "cleared" : "open",
  openedAt: anomaly.detectedAt,
  anomalyIds: [anomaly.id],
  title: CASE_TITLES[anomaly.kind],
}));

/* -------------------------------- ledger -------------------------------- */

const CREDIT_NARRATIVES = [
  "UPI collect settled",
  "IMPS credit",
  "NEFT inbound",
  "UPI autopay",
];

let runningBalance = 18_420_000;
export const ledger: LedgerEntry[] = Array.from({ length: 64 }, (_, index) => {
  const credit = index % 4 !== 3;
  const amountPaise = between(12_000, 3_400_000);
  runningBalance += credit ? amountPaise : -amountPaise;
  const payout = payouts[index % payouts.length]!;
  return {
    id: `led_${String(index + 1).padStart(3, "0")}`,
    bankRef: `BRF${String(902_341 + index * 17)}`,
    utr: payout.utr ?? makeUtr(900_000 + index),
    direction: credit ? "credit" : "debit",
    amountPaise,
    postedAt: iso(NOW - index * 5 * HOUR - between(0, 40) * MINUTE),
    balancePaise: runningBalance,
    accountLast4: accounts[index % accounts.length]!.last4,
    narrative: credit ? pick(CREDIT_NARRATIVES) : `Payout ${payout.id}`,
  };
});

/* ------------------------------- audit trail ---------------------------- */

function fnv1a(input: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

const AUDIT_SEEDS: Omit<AuditEvent, "hash">[] = [
  {
    id: "aud_001",
    at: iso(NOW - 11 * DAY),
    actor: "system",
    action: "world.seeded",
    subjectId: SEED_LABEL,
  },
  {
    id: "aud_002",
    at: iso(NOW - 10 * DAY),
    actor: "system",
    action: "statement.ingested",
    subjectId: "stmt_2026_11",
  },
  {
    id: "aud_003",
    at: iso(NOW - 9 * DAY),
    actor: "ananya.rao",
    action: "payout.approved",
    subjectId: payouts[3]!.id,
  },
  {
    id: "aud_004",
    at: iso(NOW - 6 * HOUR),
    actor: "matcher",
    action: "anomaly.raised",
    subjectId: "anm_003",
  },
  {
    id: "aud_005",
    at: iso(NOW - 5 * HOUR),
    actor: "matcher",
    action: "anomaly.raised",
    subjectId: "anm_005",
  },
  {
    id: "aud_006",
    at: iso(NOW - 42 * MINUTE),
    actor: "matcher",
    action: "anomaly.raised",
    subjectId: "anm_001",
  },
  {
    id: "aud_007",
    at: iso(NOW - 20 * MINUTE),
    actor: "vikram.sethi",
    action: "case.claimed",
    subjectId: "case_001",
  },
];

export const auditEvents: AuditEvent[] = (() => {
  const chain: AuditEvent[] = [];
  let previous = "genesis";
  for (const event of AUDIT_SEEDS) {
    const hash = fnv1a(`${previous}|${event.id}|${event.action}|${event.subjectId}`);
    chain.push({ ...event, hash });
    previous = hash;
  }
  return chain.reverse();
})();

/* ------------------------------- helpers -------------------------------- */

export function severityRank(severity: Severity): number {
  return severity === "high" ? 3 : severity === "medium" ? 2 : 1;
}
