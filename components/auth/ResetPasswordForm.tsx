"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Button } from "@/components/ui/Button";
import { vxPageShellAuth } from "@/lib/storefront-classes";

export function ResetPasswordForm({ initialToken }: { initialToken: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== password2) {
      setError("Passwords do not match.");
      return;
    }
    if (!initialToken.trim()) {
      setError("Missing reset token. Open the link from your email again.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: initialToken.trim(), password }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: unknown };
      if (!res.ok) {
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
      router.push("/login?reset=1");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!initialToken.trim()) {
    return (
      <div className={vxPageShellAuth}>
        <GlassPanel className="w-full max-w-md p-8">
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#3f3558]">
            Invalid link
          </h1>
          <p className="mt-3 text-sm text-[#3f3558]/70">
            Complete password reset from Forgot password (email → code → new password), or open a valid link
            from an older email if you still have one.
          </p>
          <p className="mt-6">
            <Link href="/forgot-password" className="font-medium text-[#FF3E6C] hover:underline">
              Start forgot-password (email + code)
            </Link>
          </p>
          <div className="mt-6 flex justify-center">
            <Button href="/login" variant="ghost">
              Sign in
            </Button>
          </div>
        </GlassPanel>
      </div>
    );
  }

  return (
    <div className={vxPageShellAuth}>
      <GlassPanel className="w-full max-w-md p-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#3f3558]">
          New password
        </h1>
        <p className="mt-2 text-sm text-[#3f3558]/65">Choose a strong password (at least 8 characters).</p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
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
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-[#3f3558]/65">
          <Link href="/login" className="font-medium text-[#FF3E6C] hover:underline">
            Back to sign in
          </Link>
        </p>
      </GlassPanel>
    </div>
  );
}
