import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { vxPageShellAuth } from "@/lib/storefront-classes";
import { isGoogleOAuthConfigured } from "@/lib/google-oauth-user";

export default function LoginPage() {
  const googleEnabled = isGoogleOAuthConfigured();
  return (
    <Suspense
      fallback={
        <div className={vxPageShellAuth}>
          <p className="text-[#3f3558]/70">Loading…</p>
        </div>
      }
    >
      <LoginForm googleEnabled={googleEnabled} />
    </Suspense>
  );
}
