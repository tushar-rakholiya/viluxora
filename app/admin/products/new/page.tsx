import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white">
        New product
      </h1>
      <p className="mt-2 text-sm text-white/60">
        Use HTTPS image URLs (e.g. from your CDN) or paths under <code className="font-mono">/public</code>.
      </p>
      <div className="mt-8 max-w-2xl">
        <ProductForm />
      </div>
    </div>
  );
}
