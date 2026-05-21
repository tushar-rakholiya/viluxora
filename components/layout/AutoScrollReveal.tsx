"use client";

import {
  Children,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { AUTO_REVEAL } from "@/lib/motion-presets";

const SHELL_MARKER = "vx-storefront-shell";
const AUTH_PAGE_MARKER = "vx-auth-page";

function skipAutoRevealWrap(child: unknown): boolean {
  if (!isValidElement(child)) return false;
  const p = child.props as { className?: string; "data-skip-auto-reveal"?: boolean | string };
  if (p["data-skip-auto-reveal"] === true || p["data-skip-auto-reveal"] === "") return true;
  const cn = p.className;
  if (typeof cn !== "string") return false;
  if (cn.includes(AUTH_PAGE_MARKER)) return false;
  return cn.includes(SHELL_MARKER);
}

/** Unwrap React fragments so each section gets its own scroll reveal. */
function flattenTopLevel(nodes: ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  Children.forEach(nodes, (node) => {
    if (isValidElement(node) && node.type === Fragment) {
      const frag = node as ReactElement<{ children?: ReactNode }>;
      out.push(...flattenTopLevel(frag.props.children));
    } else {
      out.push(node);
    }
  });
  return out;
}

/**
 * Wraps each top-level route child in a one-time scroll reveal so sections animate as they enter the viewport.
 * Skips full-page shells (`vx-storefront-shell`) except auth (`vx-auth-page`). Use `data-skip-auto-reveal` to opt out.
 */
export function AutoScrollReveal({ children }: { children: ReactNode }) {
  const items = flattenTopLevel(children);

  return (
    <div className="min-w-0">
      {items.map((child, index) => {
        if (!isValidElement(child)) {
          return <Fragment key={`raw-${index}`}>{child}</Fragment>;
        }
        if (skipAutoRevealWrap(child)) {
          return (
            <Fragment key={child.key != null ? String(child.key) : `pass-${index}`}>
              {child}
            </Fragment>
          );
        }
        return (
          <ScrollReveal
            key={child.key ?? `sr-block-${index}`}
            className="block w-full min-w-0"
            amount={0.14}
            duration={AUTO_REVEAL.duration}
            distance={AUTO_REVEAL.distance}
          >
            {child}
          </ScrollReveal>
        );
      })}
    </div>
  );
}
