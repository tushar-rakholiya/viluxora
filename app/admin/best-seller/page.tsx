import { redirect } from "next/navigation";

/** Singular URL → canonical admin page */
export default function BestSellerAliasPage() {
  redirect("/admin/best-sellers");
}
