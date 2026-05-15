"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Button } from "@/components/ui/Button";
import { vxPageShellAuth } from "@/lib/storefront-classes";
import { useAutofillInteractionUnlock } from "@/lib/use-autofill-interaction-unlock";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { AuthOAuthDivider } from "@/components/auth/AuthOAuthDivider";

export function LoginForm({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { bind } = useAutofillInteractionUnlock();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [hideResetNotice, setHideResetNotice] = useState(false);
  const [loading, setLoading] = useState(false);

  const resetSuccess =
    searchParams.get("reset") === "1" && !hideResetNotice
      ? "Password updated. Sign in with your new password."
      : null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setHideResetNotice(true);
    setLoading(true);
    const emailNorm = email.trim().toLowerCase();
    const res = await signIn("credentials", {
      email: emailNorm,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.status === 429) {
      setError(
        "Too many sign-in attempts from this network. Please wait about 15 minutes before trying again."
      );
      return;
    }
    if (res?.error) {
      if (res.error === "AccountLocked") {
        setError(
          "Too many failed password attempts. We emailed you a verification code. Continue with Forgot password — use the same email, enter the code, then set a new password to unlock your account."
        );
        return;
      }
      setError("Invalid email or password.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className={vxPageShellAuth}>
      <GlassPanel className="w-full max-w-md p-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#3f3558]">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-[#3f3558]/65">
          Sign in to track orders and checkout faster.
        </p>
        {googleEnabled ? (
          <div className="mt-8">
            <GoogleSignInButton callbackUrl={callbackUrl} />
            <AuthOAuthDivider />
          </div>
        ) : null}
        <form onSubmit={onSubmit} autoComplete="off" className={googleEnabled ? "space-y-4" : "mt-8 space-y-4"}>
          <label className="block text-sm">
            <span className="text-[#3f3558]/70">Email</span>
            <input
              {...bind("login-email", {
                type: "email",
                required: true,
                value: email,
                onChange: (e) => setEmail(e.target.value),
                autoComplete: "off",
                autoCapitalize: "none",
                spellCheck: false,
                className: "mt-1 w-full rounded-xl border border-white/50 bg-white/50 px-4 py-2.5 text-[#3f3558]",
              })}
            />
          </label>
          <label className="block text-sm">
            <span className="text-[#3f3558]/70">Password</span>
            <input
              {...bind("login-password", {
                type: "password",
                required: true,
                value: password,
                onChange: (e) => setPassword(e.target.value),
                autoComplete: "off",
                className: "mt-1 w-full rounded-xl border border-white/50 bg-white/50 px-4 py-2.5 text-[#3f3558]",
              })}
            />
          </label>
          <div className="text-right">
            <Link href="/forgot-password" className="text-xs font-medium text-[#FF3E6C] hover:underline">
              Forgot password?
            </Link>
          </div>
          {resetSuccess ? <p className="text-sm text-emerald-800">{resetSuccess}</p> : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#FF3E6C] py-3 text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 active:brightness-95 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-[#3f3558]/65">
          New here?{" "}
          <Link href="/register" className="font-medium text-[#FF3E6C] hover:underline">
            Create an account
          </Link>
        </p>
        <div className="mt-6 flex justify-center">
          <Button href="/" variant="ghost">
            ← Home
          </Button>
        </div>
      </GlassPanel>
    </div>
  );
}
