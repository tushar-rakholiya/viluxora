export function shopGridClass(layout: string, cols: string) {
  if (layout === "list") return "";
  switch (cols) {
    case "2":
      return "grid gap-6 grid-cols-1 sm:grid-cols-2";
    case "4":
      return "grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
    case "5":
      return "grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5";
    default:
      return "grid gap-8 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";
  }
}
