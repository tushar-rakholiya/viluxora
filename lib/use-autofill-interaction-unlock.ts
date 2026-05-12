"use client";

import { useCallback, useState } from "react";

/**
 * Start with readOnly so browsers/password managers are less likely to inject
 * saved credentials before the user focuses each field. Cleared on first focus.
 */
export function useAutofillInteractionUnlock() {
  const [unlocked, setUnlocked] = useState<Record<string, boolean>>({});

  const bind = useCallback(
    (id: string, props: React.ComponentProps<"input">) => {
      const { onFocus, readOnly: readOnlyProp, ...rest } = props;
      const locked = !unlocked[id];
      return {
        ...rest,
        readOnly: locked || Boolean(readOnlyProp),
        onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
          setUnlocked((prev) => ({ ...prev, [id]: true }));
          onFocus?.(e);
        },
      };
    },
    [unlocked],
  );

  return { bind };
}
