"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ActionFeedbackStatus = "idle" | "loading" | "success" | "error";

/** Brief success / loading UI after cart or wishlist actions. */
export function useActionFeedback(successMs = 1400) {
  const [status, setStatus] = useState<ActionFeedbackStatus>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const setLoading = useCallback(() => {
    clearTimer();
    setStatus("loading");
  }, [clearTimer]);

  const setSuccess = useCallback(() => {
    clearTimer();
    setStatus("success");
    timerRef.current = setTimeout(() => {
      setStatus("idle");
      timerRef.current = null;
    }, successMs);
  }, [clearTimer, successMs]);

  const setError = useCallback(() => {
    clearTimer();
    setStatus("error");
    timerRef.current = setTimeout(() => {
      setStatus("idle");
      timerRef.current = null;
    }, successMs);
  }, [clearTimer, successMs]);

  const reset = useCallback(() => {
    clearTimer();
    setStatus("idle");
  }, [clearTimer]);

  return { status, setLoading, setSuccess, setError, reset };
}
