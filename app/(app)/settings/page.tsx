import { NextUp } from "@/components/shell/next-up";

export const metadata = { title: "Settings — Ledgerlight" };

export default function SettingsPage() {
  return (
    <NextUp title="Settings and API" session="Session 4">
      Three roles (viewer, operator, admin), masked webhook signing keys, and a
      sample signed request with its HMAC-SHA256 signature that you can verify
      in the browser.
    </NextUp>
  );
}
