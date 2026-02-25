import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";

const PAGE_SIZE = 8;

interface CatalogProps {
  searchParams: {
    category?: string;
    size?: string;
    color?: string;
    min?: string;
    max?: string;
    sort?: "price_asc" | "price_desc" | "new";
    page?: string;
  };
}

export default async function CatalogPage({ searchParams }: CatalogProps) {
  const page = Number(searchParams.page || "1");
  const where: any = {
    ...(searchParams.category ? { category: { slug: searchParams.category } } : {}),
    ...(searchParams.min || searchParams.max
      ? {
          price: {
            gte: searchParams.min ? Number(searchParams.min) : undefined,
            lte: searchParams.max ? Number(searchParams.max) : undefined
          }
        }
      : {}),
    ...(searchParams.size || searchParams.color
      ? {
          variants: {
            some: {
              ...(searchParams.size ? { size: searchParams.size } : {}),
              ...(searchParams.color ? { color: searchParams.color } : {})
            }
          }
        }
      : {})
  };

  const orderBy =
    searchParams.sort === "price_asc"
      ? { price: "asc" as const }
      : searchParams.sort === "price_desc"
        ? { price: "desc" as const }
        : { createdAt: "desc" as const };

  const [categories, products, count] = await Promise.all([
    prisma.category.findMany(),
    prisma.product.findMany({
      where,
      include: { images: true, category: true },
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE
    }),
    prisma.product.count({ where })
  ]);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">Каталог</h1>
      <form className="grid gap-3 rounded-lg border bg-white p-4 md:grid-cols-6">
        <select name="category" defaultValue={searchParams.category} className="rounded border p-2">
          <option value="">Все категории</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <input name="size" placeholder="Размер (S/M/L/XL)" defaultValue={searchParams.size} className="rounded border p-2" />
        <input name="color" placeholder="Цвет" defaultValue={searchParams.color} className="rounded border p-2" />
        <input name="min" type="number" placeholder="Цена от" defaultValue={searchParams.min} className="rounded border p-2" />
        <input name="max" type="number" placeholder="Цена до" defaultValue={searchParams.max} className="rounded border p-2" />
        <select name="sort" defaultValue={searchParams.sort} className="rounded border p-2">
          <option value="new">Сначала новые</option>
          <option value="price_asc">Цена ↑</option>
          <option value="price_desc">Цена ↓</option>
        </select>
        <button className="rounded bg-indigo-600 p-2 text-white md:col-span-6">Применить фильтры</button>
      </form>

      {products.length === 0 ? (
        <p className="rounded border bg-white p-5 text-slate-500">По заданным фильтрам товаров не найдено.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <div className="flex items-center gap-3">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <Link
            key={n}
            href={`/catalog?${new URLSearchParams({ ...searchParams, page: String(n) } as any).toString()}`}
            className={`rounded px-3 py-2 ${n === page ? "bg-indigo-600 text-white" : "border bg-white"}`}
          >
            {n}
          </Link>
        ))}
      </div>
    </div>
  );
}
