import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

interface ProductPageProps {
  params: { slug: string };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: { images: true, variants: true, category: true }
  });

  if (!product) notFound();

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-4">
        <div className="relative h-96 overflow-hidden rounded-xl bg-white">
          <Image src={product.images[0]?.url || "/uploads/placeholder.png"} alt={product.name} fill className="object-cover" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {product.images.map((img) => (
            <div key={img.id} className="relative h-28 overflow-hidden rounded bg-white">
              <Image src={img.url} alt={product.name} fill className="object-cover" />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 rounded-xl border bg-white p-6">
        <p className="text-sm text-slate-500">{product.category.name}</p>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p>{product.description}</p>
        <p className="text-xl font-semibold">{(product.price / 100).toFixed(2)} $</p>
        <form action="/api/cart" method="post" className="space-y-3">
          <input type="hidden" name="productId" value={product.id} />
          <label className="block">
            Размер
            <select name="size" className="mt-1 w-full rounded border p-2" required>
              {[...new Set(product.variants.map((variant) => variant.size))].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            Цвет
            <select name="color" className="mt-1 w-full rounded border p-2" required>
              {[...new Set(product.variants.map((variant) => variant.color))].map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          </label>
          <button className="w-full rounded bg-indigo-600 py-3 text-white">Add to cart</button>
        </form>

        <div className="rounded-md bg-slate-50 p-3 text-sm">
          <p className="font-medium">Наличие по вариантам:</p>
          {product.variants.slice(0, 8).map((variant) => (
            <p key={variant.id}>
              {variant.size}/{variant.color}: {variant.stock} шт.
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
