import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";
import { productToClient } from "@/lib/serialize";

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;

  let p: Awaited<ReturnType<typeof prisma.product.findUnique>>;
  try {
    p = await prisma.product.findUnique({ where: { id } });
  } catch {
    return (
      <p className="max-w-xl text-sm leading-relaxed text-amber-300">
        Database unavailable. Set <code className="font-mono text-xs">DATABASE_URL</code> in{" "}
        <code className="font-mono text-xs">.env</code> and <code className="font-mono text-xs">.env.local</code>,
        start MySQL, then restart <code className="font-mono text-xs">npm run dev</code>.
      </p>
    );
  }
  if (!p) notFound();

  const client = productToClient(p);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        Edit product
      </h1>
      <div className="mt-8 max-w-2xl">
        <ProductForm
          productId={id}
          initial={{
            name: client.name,
            slug: client.slug,
            price: client.price,
            images: client.images,
            description: client.description,
            category: client.category,
            colorSlugs: client.colorSlugs ?? [],
            occasionSlugs: client.occasionSlugs ?? [],
            keywordSlugs: client.keywordSlugs ?? [],
            typeSlugs: client.typeSlugs ?? [],
            enabledShapes: client.enabledShapes ?? [],
            enabledSizes: client.enabledSizes ?? [],
            excludedShapeSlugs: client.excludedShapeSlugs ?? [],
            excludedSizeSlugs: client.excludedSizeSlugs ?? [],
            extraShapes: client.extraShapes ?? [],
            extraSizes: client.extraSizes ?? [],
            relatedProductIds: client.relatedProductIds ?? [],
            careContent: client.careContent ?? "",
            longLastingContent: client.longLastingContent ?? "",
            faqContent: client.faqContent ?? "",
            reusableAccordionContent: client.reusableAccordionContent ?? "",
            shippingContent: client.shippingContent ?? "",
            prepaidOfferText: client.prepaidOfferText ?? "",
            highlightCod: client.highlightCod,
            highlightReusableChip: client.highlightReusableChip,
            highlightPrepaidLine: client.highlightPrepaidLine,
            highlightEasyReplace: client.highlightEasyReplace,
            highlightFreeDelivery: client.highlightFreeDelivery,
            highlightSalonQuality: client.highlightSalonQuality,
          }}
        />
      </div>
    </div>
  );
}
