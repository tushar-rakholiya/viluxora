import { vxPageShell } from "@/lib/storefront-classes";

export default function LoadingCollectionDetail() {
  return (
    <div className={`${vxPageShell} py-12`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pb-6 pt-4">
          <div className="mx-auto h-10 w-64 animate-pulse rounded-xl bg-black/10" />
        </div>

        <div className="mt-8 flex flex-col gap-10 lg:flex-row">
          <aside className="shrink-0 lg:w-72">
            <div className="h-[520px] animate-pulse rounded-3xl bg-black/5" />
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mb-6 h-24 animate-pulse rounded-3xl bg-black/5" />
            <div className="mb-6 h-14 animate-pulse rounded-3xl bg-black/5" />

            <div className="rounded-[1.75rem] bg-[#fdf6f7] p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="aspect-square animate-pulse rounded-3xl bg-black/5" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

