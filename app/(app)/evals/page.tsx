import { NextUp } from "@/components/shell/next-up";

export const metadata = { title: "Evals — Ledgerlight" };

export default function EvalsPage() {
  return (
    <NextUp title="Evals" session="Session 4">
      Matcher and agent quality on the seeded set: match accuracy, duplicate
      recall, false positives and the share of cases that need a human. Every
      number comes from the same fixtures the dashboard uses.
    </NextUp>
  );
}
