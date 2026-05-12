import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { vxPageShellAuth } from "@/lib/storefront-classes";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className={vxPageShellAuth}>
          <p className="text-[#3f3558]/70">Loading…</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
