/** Grid classes for product catalog. Mobile always honors 2 or 3 cols; 4/5 only from md+. */
export function shopGridClass(layout: string, cols: string, isMobile = false) {
  if (layout === "list") return "flex flex-col gap-4 sm:gap-8";

  if (isMobile) {
    switch (cols) {
      case "2":
        return "grid grid-cols-2 gap-2";
      default:
        return "grid grid-cols-3 gap-1.5";
    }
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

/** On mobile, only list + 2- and 3-column grid are allowed. */
export function clampShopGridViewForMobile<T extends { layout: string; cols: string }>(view: T): T {
  if (view.layout === "list") return view;
  if (view.cols === "2") return view;
  if (view.cols === "3") return view;
  return { ...view, cols: "3" } as T;
}
