"use client";

import Link from "next/link";
import { useState } from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Button } from "@/components/ui/Button";
import { vxPageShellAuth } from "@/lib/storefront-classes";
import { messageFromApiJson } from "@/lib/client-api-error";

type Step = "email" | "otp" | "password";

export function ForgotPasswordForm() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  /** Server copy after “Send code” — explains that mail is only sent when an account exists. */
  const [afterSendNotice, setAfterSendNotice] = useState<string | null>(null);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setAfterSendNotice(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: unknown;
      };
      if (!res.ok) {
        const rate = messageFromApiJson(res.status, data);
        if (rate) {
          setError(rate);
          setLoading(false);
          return;
        }
        const msg =
          typeof data.error === "string"
            ? data.error
            : typeof data.error === "object" && data.error !== null
              ? JSON.stringify(data.error)
              : "Request failed.";
        setError(msg);
        setLoading(false);
        return;
      }
      setAfterSendNotice(
        typeof data.message === "string" && data.message.trim()
          ? data.message.trim()
          : "If an account exists for that email, you will receive a 6-digit code shortly."
      );
      setStep("otp");
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-reset-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp: otp.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        resetToken?: string;
        error?: unknown;
      };
      if (!res.ok) {
        const rate = messageFromApiJson(res.status, data);
        if (rate) {
          setError(rate);
          setLoading(false);
          return;
        }
        const msg =
          typeof data.error === "string"
            ? data.error
            : typeof data.error === "object" && data.error !== null
              ? JSON.stringify(data.error)
              : "Verification failed.";
        setError(msg);
        setLoading(false);
        return;
      }
      if (typeof data.resetToken !== "string" || !data.resetToken.trim()) {
        setError("Server did not return a reset token. Try again.");
        setLoading(false);
        return;
      }
      setResetToken(data.resetToken.trim());
      setStep("password");
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function setNewPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== password2) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: unknown };
      if (!res.ok) {
        const rate = messageFromApiJson(res.status, data);
        if (rate) {
          setError(rate);
          setLoading(false);
          return;
        }
        const msg =
          typeof data.error === "string"
            ? data.error
            : typeof data.error === "object" && data.error !== null
              ? JSON.stringify(data.error)
              : "Reset failed.";
        setError(msg);
        setLoading(false);
        return;
      }
      window.location.href = "/login?reset=1";
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={vxPageShellAuth}>
      <GlassPanel className="w-full max-w-md p-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#3f3558]">
          Forgot password
        </h1>
        <p className="mt-2 text-sm text-[#3f3558]/65">
          {step === "email"
            ? "Enter the same email you used to sign up (email + password accounts only). We’ll send a 6-digit code if that account exists."
            : step === "otp"
              ? `Enter the code sent to ${email.trim().toLowerCase()} (check spam).`
              : "Choose a new password."}
        </p>

        {step === "email" ? (
          <form onSubmit={sendCode} className="mt-8 space-y-4">
            <label className="block text-sm">
              <span className="text-[#3f3558]/70">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/50 bg-white/50 px-4 py-2.5 text-[#3f3558]"
              />
            </label>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#FF3E6C] py-3 text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 active:brightness-95 disabled:opacity-50"
            >
              {loading ? "Sending…" : "Send code"}
            </button>
          </form>
        ) : null}

        {step === "otp" ? (
          <form onSubmit={verifyOtpSubmit} className="mt-8 space-y-4">
            {afterSendNotice ? (
              <p className="rounded-xl border border-[#3f3558]/15 bg-[#f7f4fb] px-4 py-3 text-sm leading-relaxed text-[#3f3558]/90">
                {afterSendNotice}
              </p>
            ) : null}
            <label className="block text-sm">
              <span className="text-[#3f3558]/70">6-digit code</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="mt-1 w-full rounded-xl border border-white/50 bg-white/50 px-4 py-2.5 font-mono text-lg tracking-[0.2em] text-[#3f3558]"
              />
            </label>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#FF3E6C] py-3 text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 active:brightness-95 disabled:opacity-50"
            >
              {loading ? "Checking…" : "Verify code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setOtp("");
                setError(null);
                setAfterSendNotice(null);
              }}
              className="w-full rounded-xl border border-white/60 py-2.5 text-sm font-medium text-[#3f3558]/80"
            >
              Use a different email
            </button>
          </form>
        ) : null}

        {step === "password" ? (
          <form onSubmit={setNewPassword} className="mt-8 space-y-4">
            <label className="block text-sm">
              <span className="text-[#3f3558]/70">New password</span>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/50 bg-white/50 px-4 py-2.5 text-[#3f3558]"
              />
            </label>
            <label className="block text-sm">
              <span className="text-[#3f3558]/70">Confirm password</span>
              <input
                type="password"
                required
                minLength={8}
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/50 bg-white/50 px-4 py-2.5 text-[#3f3558]"
              />
            </label>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#FF3E6C] py-3 text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 active:brightness-95 disabled:opacity-50"
            >
              {loading ? "Saving…" : "Update password"}
            </button>
          </form>
        ) : null}

        <p className="mt-6 text-center text-sm text-[#3f3558]/65">
          <Link href="/login" className="font-medium text-[#FF3E6C] hover:underline">
            Back to sign in
          </Link>
        </p>
        <div className="mt-4 flex justify-center">
          <Button href="/" variant="ghost">
            ← Home
          </Button>
        </div>
      </GlassPanel>
    </div>
  );
}
