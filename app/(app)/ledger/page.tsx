import { NextUp } from "@/components/shell/next-up";

export const metadata = { title: "Ledger — Ledgerlight" };

export default function LedgerPage() {
  return (
    <NextUp title="Ledger" session="Session 3">
      The running-balance table: row insertion with FLIP motion, counting
      numbers, sticky header, keyboard navigation and CSV export.
    </NextUp>
  );
}
