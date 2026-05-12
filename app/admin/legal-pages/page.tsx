import { listLegalPagesForAdmin } from "@/lib/site-legal-pages";
import { LegalPagesAdminClient, type LegalPageAdminRow } from "@/components/admin/LegalPagesAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminLegalPagesPage() {
  const rows = await listLegalPagesForAdmin();
  const initial: LegalPageAdminRow[] = rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    content: r.content,
    updatedAtIso: r.updatedAt ? r.updatedAt.toISOString() : null,
  }));

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">Legal pages</h1>
      <p className="mt-2 text-sm text-white/60">
        Privacy, shipping, and terms — full text editable for the storefront footer links.
      </p>
      <LegalPagesAdminClient initial={initial} />
    </div>
  );
}
