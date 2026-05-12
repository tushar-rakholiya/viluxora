import { prisma } from "@/lib/prisma";
import { vxPageShell } from "@/lib/storefront-classes";

export const metadata = {
  title: "FAQs",
};

export const dynamic = "force-dynamic";

export default async function FaqsPage() {
  let faqs: Awaited<ReturnType<typeof prisma.faq.findMany>> = [];
  try {
    faqs = await prisma.faq.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  } catch {
    faqs = [];
  }

  return (
    <div className={vxPageShell}>
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="vx-glass-saas rounded-3xl p-8 sm:p-10">
          <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#3f3558]">FAQs</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#3f3558]/80">
            Quick answers to common questions. If you still need help, contact support and we’ll take care of it.
          </p>

          <div className="mt-10 divide-y divide-[#3f3558]/10 rounded-2xl border border-[#3f3558]/10 bg-white/50">
            {faqs.length === 0 ? (
              <div className="p-6 text-sm text-[#3f3558]/70">No FAQs yet.</div>
            ) : (
              faqs.map((f) => (
                <details key={f.id} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-left text-sm font-medium text-[#3f3558]">
                    <span className="leading-relaxed">{f.question}</span>
                    <span className="shrink-0 text-[#3f3558]/60 transition group-open:rotate-180">
                      ⌄
                    </span>
                  </summary>
                  <div className="px-6 pb-6 pt-0 text-sm leading-relaxed text-[#3f3558]/80">
                    <div className="whitespace-pre-wrap">{f.answer}</div>
                  </div>
                </details>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

