export interface NavItem {
  href: string;
  label: string;
  icon: "grid" | "layers" | "rows" | "target" | "shield" | "sliders";
  hint: string;
}

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Control room", icon: "grid", hint: "Live pipeline" },
  { href: "/cases", label: "Cases", icon: "layers", hint: "Disputes and anomalies" },
  { href: "/ledger", label: "Ledger", icon: "rows", hint: "Running balance" },
  { href: "/evals", label: "Evals", icon: "target", hint: "Accuracy" },
  { href: "/audit", label: "Audit", icon: "shield", hint: "Append-only trail" },
  { href: "/settings", label: "Settings", icon: "sliders", hint: "Roles and keys" },
];
