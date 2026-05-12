export function getCartLineKey(line: {
  productId: string;
  nailShape?: string;
  nailSize?: string;
}): string {
  const s = line.nailShape?.trim() ?? "";
  const z = line.nailSize?.trim() ?? "";
  return `${line.productId}::${s}::${z}`;
}
