import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-helpers";

const nav = [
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
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/contact-messages", label: "Contact messages" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session?.user?.id || session.user.role !== "admin") {
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <div
      data-admin-shell
      className="flex min-h-screen bg-black text-white antialiased selection:bg-white/20 selection:text-white"
    >
      <aside className="hidden w-56 shrink-0 border-r border-white/15 bg-black md:block">
        <div className="p-6">
          <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">
            Vi.Luxora
          </p>
          <p className="mt-1 text-xs text-white/55">Admin</p>
        </div>
        <nav className="flex flex-col gap-1 px-3 pb-8">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl px-3 py-2.5 text-sm text-white/85 transition hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
          {process.env.VERCEL_GIT_COMMIT_SHA ? (
            <p className="mt-2 px-3 font-mono text-[10px] leading-tight text-white/35" title="Current deployment commit">
              Build {process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7)}
            </p>
          ) : null}
          <Link
            href="/"
            className="mt-6 rounded-xl px-3 py-2.5 text-sm text-white/45 transition hover:bg-white/10 hover:text-white"
          >
            ← Storefront
          </Link>
        </nav>
      </aside>
      <div className="flex min-h-screen flex-1 flex-col bg-black">
        <header className="border-b border-white/15 bg-black px-4 py-4 md:hidden">
          <p className="font-[family-name:var(--font-display)] text-lg text-white">Admin</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg border border-white/15 bg-white/10 px-3 py-1 text-xs text-white hover:bg-white/15"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </header>
        <div className="flex-1 bg-black p-4 text-white sm:p-8">{children}</div>
      </div>
    </div>
  );
}
