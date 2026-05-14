import { vxPageShell } from "@/lib/storefront-classes";

export default function ShopLoading() {
  return (
    <div className={`${vxPageShell} py-8 sm:py-10`}>
      <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-6">
        <div className="mt-6 flex flex-row items-start gap-3 sm:gap-5 lg:gap-10">
          <aside className="w-[min(36vw,10rem)] shrink-0 space-y-4 sm:w-40 md:w-48 lg:w-72">
            <div className="h-8 w-24 animate-pulse rounded-lg bg-[#2B2B2B]/10" />
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-9 animate-pulse rounded-xl bg-[#2B2B2B]/8" />
              ))}
            </div>
          </aside>
          <div className="min-w-0 flex-1 space-y-4">
            <div className="h-14 animate-pulse rounded-3xl bg-[#2B2B2B]/10" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-[#2B2B2B]/8" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
