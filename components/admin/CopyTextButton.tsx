"use client";

import { useCallback, useState } from "react";

type Props = {
  value: string;
  label?: string;
  className?: string;
};

export function CopyTextButton({ value, label = "Copy", className = "" }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }, [value]);

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={`rounded-md border border-white/20 bg-white/5 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white/70 hover:bg-white/10 hover:text-white ${className}`}
      title={`Copy ${value}`}
    >
      {copied ? "Copied" : label}
    </button>
  );
}
