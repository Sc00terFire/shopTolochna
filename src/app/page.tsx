import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";

export default async function HomePage() {
  const [categories, featured] = await Promise.all([
    prisma.category.findMany({ take: 6 }),
    prisma.product.findMany({
      where: { isFeatured: true },
      include: { images: true, category: true },
      take: 8
    })
  ]);

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-500 p-8 text-white">
        <p className="text-sm uppercase tracking-wide">Новая коллекция</p>
        <h1 className="mt-3 text-4xl font-bold">Городской стиль на каждый день</h1>
        <Link href="/catalog" className="mt-5 inline-block rounded-md bg-white px-4 py-2 text-indigo-700">
          Перейти в каталог
        </Link>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">Категории</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} href={`/catalog?category=${c.slug}`} className="rounded-lg border bg-white p-4 hover:border-indigo-500">
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">Хиты продаж</h2>
        <div className="grid gap-5 md:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
