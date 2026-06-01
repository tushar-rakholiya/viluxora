import { prisma } from "@/lib/prisma";
import { ContactMessagesAdminClient } from "@/components/admin/ContactMessagesAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminContactMessagesPage() {
  let rows: Array<{
    id: string;
    name: string;
    email: string;
    website: string;
    message: string;
    createdAt: Date;
  }> = [];

  try {
    rows = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 300,
    });
  } catch {
    rows = [];
  }

  const serialized = rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    website: r.website,
    message: r.message,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Contact messages
      </h1>
      <p className="mt-2 text-sm text-white/60">
        Submissions from the storefront contact form. Reply to visitors directly by email — nothing is opened in Outlook
        from the submit button anymore.
      </p>
      <ContactMessagesAdminClient rows={serialized} />
    </div>
  );
}
