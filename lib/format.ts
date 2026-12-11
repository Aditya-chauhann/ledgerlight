const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const plainInr = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const istTime = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Kolkata",
});

const istDay = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  timeZone: "Asia/Kolkata",
});

/** Money is stored as integer paise everywhere. Never use floats for money. */
export function money(paise: number): string {
  return inr.format(paise / 100);
}

/** Amount without the symbol, for columns that already show the currency. */
export function amount(paise: number): string {
  return plainInr.format(paise / 100);
}

/** Indian short form: 1.2L, 4.5Cr. Used on KPI cards only. */
export function shortMoney(paise: number): string {
  const rupees = paise / 100;
  if (Math.abs(rupees) >= 1_00_00_000) {
    return `₹${trim(rupees / 1_00_00_000)}Cr`;
  }
  if (Math.abs(rupees) >= 1_00_000) {
    return `₹${trim(rupees / 1_00_000)}L`;
  }
  if (Math.abs(rupees) >= 1_000) {
    return `₹${trim(rupees / 1_000)}k`;
  }
  return `₹${trim(rupees)}`;
}

function trim(value: number): string {
  const fixed = value >= 100 ? value.toFixed(0) : value.toFixed(1);
  return fixed.replace(/\.0$/, "");
}

export function stamp(iso: string): string {
  return `${istTime.format(new Date(iso))} IST`;
}

export function day(iso: string): string {
  return istDay.format(new Date(iso));
}

/** "12m ago" style, relative to a fixed reference so renders stay stable. */
export function ago(iso: string, now = REFERENCE_NOW): string {
  const minutes = Math.round(
    (new Date(now).getTime() - new Date(iso).getTime()) / 60_000,
  );
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/**
 * The demo world has a fixed "now". A moving clock would break seeded
 * previews and make screenshots non-reproducible.
 */
export const REFERENCE_NOW = "2026-12-11T10:30:00+05:30";

export function percent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function shortRef(value: string): string {
  return value.length <= 14 ? value : `${value.slice(0, 6)}…${value.slice(-4)}`;
}
