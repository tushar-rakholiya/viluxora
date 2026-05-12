import { prisma } from "@/lib/prisma";
import { FaqsAdminClient } from "@/components/admin/FaqsAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  let rows: Awaited<ReturnType<typeof prisma.faq.findMany>> = [];
  try {
    rows = await prisma.faq.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  } catch {
    rows = [];
  }

  const initial = rows.map((r) => ({
    _id: r.id,
    question: r.question,
    answer: r.answer,
    sortOrder: r.sortOrder,
  }));

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">FAQs</h1>
      <p className="mt-2 text-sm text-white/60">Storefront — FAQ page</p>
      <FaqsAdminClient initial={initial} />
    </div>
  );
}

