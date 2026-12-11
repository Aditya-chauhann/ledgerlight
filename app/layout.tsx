import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter_Tight, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--f-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ui = Inter_Tight({
  variable: "--f-ui",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--f-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ledgerlight — payment operations control room",
  description:
    "Reconcile payments, catch anomalies and clear disputes with an AI copilot. A human approves every action that moves money.",
};

export const viewport: Viewport = {
  themeColor: "#06080b",
  width: "device-width",
  initialScale: 1,
};

/**
 * Applies the saved theme before the first paint, so light mode never flashes
 * dark. Kept inline and tiny on purpose.
 */
const themeScript = `(function(){try{var t=localStorage.getItem("ll-theme");document.documentElement.dataset.theme=t==="light"?"light":"dark";}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${display.variable} ${ui.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body suppressHydrationWarning className="min-h-full bg-ink text-fg">
        {children}
      </body>
    </html>
  );
}
