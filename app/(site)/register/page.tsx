"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { vxPageShellAuth } from "@/lib/storefront-classes";
import { messageFromApiJson } from "@/lib/client-api-error";
import { useAutofillInteractionUnlock } from "@/lib/use-autofill-interaction-unlock";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { AuthOAuthDivider } from "@/components/auth/AuthOAuthDivider";

export default function RegisterPage() {
  const [googleEnabled, setGoogleEnabled] = useState(false);
  useEffect(() => {
    fetch("/api/auth/providers")
      .then((r) => r.json())
      .then((providers: Record<string, unknown>) => setGoogleEnabled(Boolean(providers?.google)))
      .catch(() => setGoogleEnabled(false));
  }, []);
  const router = useRouter();
  const { bind } = useAutofillInteractionUnlock();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: email.trim().toLowerCase(),
          phone,
          password,
        }),
      });
      let data: { error?: unknown } = {};
      try {
        data = (await res.json()) as { error?: unknown };
      } catch {
        setError(`Server error (${res.status}). Check the terminal running npm run dev.`);
        setLoading(false);
        return;
      }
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
              : "Registration failed.";
        setError(msg);
        setLoading(false);
        return;
      }
      router.push("/login");
      router.refresh();
    } catch {
      setError("Network error. Is the dev server running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={vxPageShellAuth}>
      <GlassPanel className="w-full max-w-md p-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#3f3558]">
          Join Vi.Luxora
        </h1>
        <p className="mt-2 text-sm text-[#3f3558]/65">
          Create your customer account. Orders and addresses stay saved securely. Each email can only have
          one account (we store your email in lowercase).
        </p>
        {googleEnabled ? (
          <div className="mt-8">
            <GoogleSignInButton callbackUrl="/" label="Sign up with Google" />
            <AuthOAuthDivider />
          </div>
        ) : null}
        <form onSubmit={onSubmit} autoComplete="off" className={googleEnabled ? "space-y-4" : "mt-8 space-y-4"}>
          <label className="block text-sm">
            <span className="text-[#3f3558]/70">Name</span>
            <input
              {...bind("reg-name", {
                required: true,
                value: name,
                onChange: (e) => setName(e.target.value),
                autoComplete: "off",
                className: "mt-1 w-full rounded-xl border border-white/50 bg-white/50 px-4 py-2.5 text-[#3f3558]",
              })}
            />
          </label>
          <label className="block text-sm">
            <span className="text-[#3f3558]/70">Email</span>
            <input
              {...bind("reg-email", {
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
            <span className="text-[#3f3558]/70">Mobile number</span>
            <input
              {...bind("reg-phone", {
                type: "tel",
                required: true,
                autoComplete: "off",
                placeholder: "e.g. 8401047370",
                value: phone,
                onChange: (e) => setPhone(e.target.value),
                className: "mt-1 w-full rounded-xl border border-white/50 bg-white/50 px-4 py-2.5 text-[#3f3558]",
              })}
            />
          </label>
          <label className="block text-sm">
            <span className="text-[#3f3558]/70">Password (min 8 characters)</span>
            <input
              {...bind("reg-password", {
                type: "password",
                required: true,
                minLength: 8,
                value: password,
                onChange: (e) => setPassword(e.target.value),
                autoComplete: "new-password",
                className: "mt-1 w-full rounded-xl border border-white/50 bg-white/50 px-4 py-2.5 text-[#3f3558]",
              })}
            />
          </label>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#FF3E6C] py-3 text-sm font-semibold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 active:brightness-95 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-[#3f3558]/65">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#FF3E6C] hover:underline">
            Sign in
          </Link>
        </p>
      </GlassPanel>
    </div>
  );
}
