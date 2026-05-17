/** Grid classes for product catalog. Mobile: list or 2-col only; 4/5 from md+. */
export function shopGridClass(layout: string, cols: string, isMobile = false) {
  if (layout === "list") return "flex flex-col gap-4 sm:gap-8";

  if (isMobile) {
    return "grid grid-cols-2 gap-2 sm:gap-3";
  }

  switch (cols) {
    case "2":
      return "grid grid-cols-2 gap-3 sm:gap-5";
    case "4":
      return "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5";
    case "5":
      return "grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 md:grid-cols-5 md:gap-4";
    default:
      return "grid grid-cols-3 gap-2 sm:gap-4 md:gap-5 lg:gap-6";
  }
}

/** On mobile, only list view and 2-column grid. */
export function clampShopGridViewForMobile<T extends { layout: string; cols: string }>(view: T): T {
  if (view.layout === "list") return view;
  return { ...view, layout: "grid", cols: "2" } as T;
}
