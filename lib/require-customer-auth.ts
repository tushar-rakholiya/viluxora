import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-helpers";

/** Redirect guests to login before cart, checkout, shop, wishlist, etc. */
export async function requireCustomerAuth(callbackPath: string) {
  const session = await getSession();
  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }
  return session;
}
