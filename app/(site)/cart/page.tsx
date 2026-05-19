import { requireCustomerAuth } from "@/lib/require-customer-auth";
import { CartPageClient } from "@/app/(site)/cart/CartPageClient";

export const metadata = {
  title: "Shopping Cart",
  description: "Your Vi.Luxora bag.",
};

export default async function CartPage() {
  await requireCustomerAuth("/cart");
  return <CartPageClient />;
}
