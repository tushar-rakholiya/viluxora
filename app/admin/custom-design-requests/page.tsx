import { prisma } from "@/lib/prisma";
import { CustomNailDesignAdminClient } from "@/components/admin/CustomNailDesignAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomDesignRequestsPage() {
  let rows: Awaited<ReturnType<typeof prisma.customNailDesignRequest.findMany>> = [];

  try {
    rows = await prisma.customNailDesignRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 300,
    });
  } catch {
    rows = [];
  }

  const initial = rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone,
    notes: r.notes,
    designImage: r.designImage,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Custom design requests
      </h1>
      <p className="mt-2 text-sm text-white/60">
        Home page — customers who uploaded a nail design and left contact details. Reach out by email or WhatsApp.
      </p>
      <CustomNailDesignAdminClient rows={initial} />
    </div>
  );
}
