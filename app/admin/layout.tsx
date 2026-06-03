import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-helpers";
import { AdminShell, type AdminNavItem } from "@/components/admin/AdminShell";

const nav: AdminNavItem[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/best-sellers", label: "Best seller" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/filters", label: "Colour filters" },
  { href: "/admin/occasions", label: "Occasion filters" },
  { href: "/admin/keywords", label: "Search keywords" },
  { href: "/admin/types", label: "Type filters" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/offers", label: "Offers" },
  { href: "/admin/faqs", label: "FAQs" },
  { href: "/admin/legal-pages", label: "Legal pages" },
  { href: "/admin/beauty-say", label: "Beauty testimonials" },
  { href: "/admin/social-proof", label: "Home social tiles" },
  { href: "/admin/custom-design-requests", label: "Custom design requests" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/contact-messages", label: "Contact messages" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session?.user?.id || session.user.role !== "admin") {
    redirect("/login?callbackUrl=/admin");
  }

  const buildSha = process.env.VERCEL_GIT_COMMIT_SHA;

  return (
    <AdminShell nav={nav} buildSha={buildSha}>
      {children}
    </AdminShell>
  );
}
