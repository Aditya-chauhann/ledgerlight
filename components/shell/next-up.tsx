import type { ReactNode } from "react";

/**
 * Placeholder body for routes that are scheduled but not built yet.
 * It states what the route will hold, so no link in the shell is dead.
 */
export function NextUp({
  title,
  session,
  children,
}: {
  title: string;
  session: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <header>
        <p className="label mb-2">{session}</p>
        <h1 className="font-display text-[30px] leading-tight font-semibold tracking-[-0.02em]">
          {title}
        </h1>
      </header>
      <div className="card max-w-2xl p-5 text-[13px] leading-relaxed text-muted">
        {children}
      </div>
    </div>
  );
}
