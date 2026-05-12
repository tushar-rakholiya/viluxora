import { prisma } from "@/lib/prisma";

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

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Contact messages
      </h1>
      <p className="mt-2 text-sm text-white/60">
        Submissions from the storefront contact form. Reply to visitors directly by email — nothing is opened in
        Outlook from the submit button anymore.
      </p>

      {rows.length === 0 ? (
        <p className="mt-10 text-sm text-white/50">
          No messages yet. Ensure <code className="rounded bg-black/25 px-1.5 py-0.5 font-mono text-xs">DATABASE_URL</code>{" "}
          is set and you have run{" "}
          <code className="rounded bg-black/25 px-1.5 py-0.5 font-mono text-xs">npx prisma db push</code> after the
          ContactMessage model was added.
        </p>
      ) : (
        <ul className="mt-10 space-y-6">
          {rows.map((r) => (
            <li
              key={r.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-white/90 backdrop-blur-sm"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold text-white">{r.name}</p>
                <time className="text-xs text-white/45" dateTime={r.createdAt.toISOString()}>
                  {r.createdAt.toLocaleString()}
                </time>
              </div>
              <p className="mt-1">
                <a href={`mailto:${encodeURIComponent(r.email)}`} className="text-[#F8C8DC] underline underline-offset-2">
                  {r.email}
                </a>
                {r.website?.trim() ? (
                  <>
                    {" "}
                    ·{" "}
                    <a
                      href={r.website.startsWith("http") ? r.website : `https://${r.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#F8C8DC]/90 underline underline-offset-2"
                    >
                      {r.website}
                    </a>
                  </>
                ) : null}
              </p>
              <p className="mt-4 whitespace-pre-wrap leading-relaxed text-white/80">{r.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
