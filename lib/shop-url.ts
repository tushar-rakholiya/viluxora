/** Shop grid/list layout is client-only (sessionStorage) so toggling does not refetch the server. */
export const SHOP_VIEW_PARAM_KEYS = ["layout", "cols"] as const;

export function stripShopViewSearchParams(search: string | URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(typeof search === "string" ? search : search.toString());
  for (const k of SHOP_VIEW_PARAM_KEYS) next.delete(k);
  return next;
}
