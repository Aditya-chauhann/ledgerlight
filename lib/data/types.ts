/**
 * Domain types. These are the contract between the UI and the engine.
 * Screens must only import from `lib/data`, never from fixtures or the API.
 */

export type Role = "viewer" | "operator" | "admin";

export type PayoutState =
  | "INITIATED"
  | "PROCESSING"
  | "PAID"
  | "DISPUTED"
  | "REVERSED"
  | "EXPIRED";

export type ClaimState = "free" | "claimed" | "expired";

export type ProofStatus = "PAID" | "PENDING" | "FAILED" | "UNREADABLE";

export type ProofQuality = "clean" | "blurred" | "low_contrast" | "cropped";

export type AnomalyKind =
  | "duplicate_reference"
  | "amount_mismatch"
  | "shared_account"
  | "velocity"
  | "unpaid_proof";

export type Severity = "low" | "medium" | "high";

export interface User {
  id: string;
  name: string;
  handle: string;
  role: Role;
}

export interface BankAccount {
  id: string;
  bankName: string;
  last4: string;
  ifsc: string;
  holders: string[];
}

export interface Transfer {
  /** Synthetic but well-formed UPI reference, e.g. LL2026-0001. */
  utr: string;
  amountPaise: number;
}

export interface Proof {
  id: string;
  payoutId: string;
  fileName: string;
  capturedAt: string;
  quality: ProofQuality;
  /** Recorded extraction output. Null means the reader could not see the field. */
  extracted: {
    amountPaise: number | null;
    status: ProofStatus;
    reference: string | null;
    confidence: number;
  };
}

export interface PayoutRequest {
  id: string;
  userId: string;
  userName: string;
  accountId: string;
  accountLast4: string;
  amountPaise: number;
  createdAt: string;
  state: PayoutState;
  utr: string | null;
  claimState: ClaimState;
  /** Set when a proof was matched to this request. */
  proofId: string | null;
}

export interface LedgerEntry {
  id: string;
  bankRef: string;
  utr: string;
  direction: "credit" | "debit";
  amountPaise: number;
  postedAt: string;
  balancePaise: number;
  accountLast4: string;
  narrative: string;
}

export interface Anomaly {
  id: string;
  kind: AnomalyKind;
  severity: Severity;
  payoutId: string;
  title: string;
  detail: string;
  detectedAt: string;
}

export interface Case {
  id: string;
  payoutId: string;
  priority: Severity;
  status: "open" | "review" | "cleared";
  openedAt: string;
  anomalyIds: string[];
  title: string;
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: string;
  action: string;
  subjectId: string;
  /** Hash of (previous hash + this event). The chain makes tampering visible. */
  hash: string;
}

/**
 * One gate in the flow strip. Gates count requests that reached them, so each
 * gate is a subset of the one before it.
 */
export interface PipelineGate {
  step: string;
  count: number;
  valuePaise: number;
  /** One short line under the count. Explains the number, never repeats it. */
  note: string;
  /** True when the gate is an exception path, not a step in the straight line. */
  branch?: boolean;
}

export interface DashboardSnapshot {
  payoutsTotal: number;
  payoutValuePaise: number;
  settledCount: number;
  matchedCount: number;
  /** Proofs whose amount field could be read by the extractor. */
  readableProofs: number;
  settledValuePaise: number;
  matchedValuePaise: number;
  /** matchedCount / settledCount. Both sides are shown next to the figure. */
  matchRate: number;
  openCases: number;
  heldValuePaise: number;
  highSeverity: number;
  highSeverityKinds: AnomalyKind[];
  anomalies: Anomaly[];
  queue: Case[];
  pipeline: PipelineGate[];
}
