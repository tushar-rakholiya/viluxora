import type { ReactNode } from "react";

export function GlassPanel({
  children,
  className = "",
  strong = false,
}: {
  children: ReactNode;
  className?: string;
  /** Stronger blur + highlight for hero cards */
  strong?: boolean;
}) {
  return (
    <div
      className={`rounded-[20px] text-[#111111] ${
        strong ? "vx-glass-strong" : "vx-glass-saas"
      } ${className}`}
    >
      {children}
    </div>
  );
}
