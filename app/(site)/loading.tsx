export default function SiteLoading() {
  return (
    <div className="mx-auto max-w-7xl bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="vx-skeleton mx-auto mb-12 h-12 max-w-md rounded-[20px]" />
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-[20px] border border-[#F0F0F0] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.05)]"
          >
            <div className="vx-skeleton aspect-[4/5] w-full rounded-none bg-[#FFF3F8]/80" />
            <div className="space-y-3 p-4">
              <div className="vx-skeleton h-4 w-3/4 rounded-md" />
              <div className="vx-skeleton h-4 w-1/3 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
