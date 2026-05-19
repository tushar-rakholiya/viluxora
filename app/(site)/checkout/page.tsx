import { requireCustomerAuth } from "@/lib/require-customer-auth";
import { CheckoutPageClient } from "@/components/checkout/CheckoutPageClient";

export default async function CheckoutPage() {
  await requireCustomerAuth("/checkout");
  return <CheckoutPageClient />;
}
