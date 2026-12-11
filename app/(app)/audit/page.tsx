import { NextUp } from "@/components/shell/next-up";

export const metadata = { title: "Audit — Ledgerlight" };

export default function AuditPage() {
  return (
    <NextUp title="Audit trail" session="Session 4">
      An append-only timeline. Each entry carries the hash of the entry before
      it, so a changed row breaks the chain and the page can show it. Seven
      events are already seeded.
    </NextUp>
  );
}
