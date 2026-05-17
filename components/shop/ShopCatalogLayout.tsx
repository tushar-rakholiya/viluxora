import type { ReactNode } from "react";

/**
 * Shop / collection catalog: filters in a left column, products on the right.
 * On mobile uses a narrow filter rail (~36%) + product area (~64%).
 */
export function ShopCatalogLayout({
  filters,
  children,
}: {
  filters: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mt-4 flex flex-row items-start gap-2 sm:mt-6 sm:gap-4 lg:gap-10">
      <aside className="w-[36%] min-w-[6.75rem] max-w-[10.5rem] shrink-0 sm:max-w-[11.5rem] lg:w-72 lg:max-w-none">
        {filters}
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
