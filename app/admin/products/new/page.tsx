import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        New product
      </h1>
      <p className="mt-2 text-sm text-white/60">
        Fields from your last <strong className="text-white/80">created</strong> product (shapes, sizes, text)
        are copied here. Each saved product keeps its own data — editing an old product does not change others.
        Use HTTPS image URLs or paths under <code className="font-mono">/public</code>.
      </p>
      <div className="mt-8 max-w-2xl">
        <ProductForm />
      </div>
    </div>
  );
}
