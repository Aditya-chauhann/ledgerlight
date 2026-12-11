import { NextUp } from "@/components/shell/next-up";

export const metadata = { title: "Cases — Ledgerlight" };

export default function CasesPage() {
  return (
    <NextUp title="Cases" session="Session 3">
      Case list and case detail. Each case will hold the payment screenshot with
      an evidence lens, the agent thinking trace, and a hold-to-approve control.
      The shapes visible here are already final; the interaction is not built
      yet.
    </NextUp>
  );
}
