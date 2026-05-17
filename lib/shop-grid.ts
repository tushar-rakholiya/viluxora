export function shopGridClass(layout: string, cols: string) {
  if (layout === "list") return "";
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
