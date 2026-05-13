"use client";

import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

const SHELL_MARKER = "vx-storefront-shell";

function skipAutoRevealWrap(child: unknown): boolean {
  if (!isValidElement(child)) return false;
  const p = child.props as { className?: string; "data-skip-auto-reveal"?: boolean | string };
  if (p["data-skip-auto-reveal"] === true || p["data-skip-auto-reveal"] === "") return true;
  const cn = p.className;
  return typeof cn === "string" && cn.includes(SHELL_MARKER);
}

/**
 * Wraps each top-level route child in a one-time scroll reveal so sections animate as they enter the viewport.
 * Skips full-page shells (`vx-storefront-shell`) and nodes with `data-skip-auto-reveal` so inner grids can own motion.
 */
export function AutoScrollReveal({ children }: { children: ReactNode }) {
  return (
    <div className="min-w-0">
      {Children.map(children, (child, index) => {
        if (!isValidElement(child)) {
          return (
            <Fragment key={`raw-${index}`}>{child}</Fragment>
          );
        }
        if (skipAutoRevealWrap(child)) {
          return (
            <Fragment key={child.key != null ? String(child.key) : `pass-${index}`}>
              {child}
            </Fragment>
          );
        }
        return (
          <ScrollReveal key={child.key ?? `sr-block-${index}`} className="block w-full min-w-0">
            {child}
          </ScrollReveal>
        );
      })}
    </div>
  );
}
