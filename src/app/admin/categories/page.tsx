import { prisma } from "@/lib/prisma";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({ include: { _count: { select: { products: true } } } });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">CRUD категорий</h1>
      <form action="/api/admin/categories" method="post" className="grid gap-2 rounded border bg-white p-4 md:grid-cols-3">
        <input name="name" placeholder="Название" className="rounded border p-2" required />
        <input name="slug" placeholder="slug" className="rounded border p-2" required />
        <button className="rounded bg-indigo-600 p-2 text-white">Создать</button>
      </form>
      <div className="rounded border bg-white p-4">
        {categories.map((category) => (
          <div key={category.id} className="flex items-center justify-between border-b py-2 last:border-b-0">
            <span>{category.name}</span>
            <span className="text-sm text-slate-500">Товаров: {category._count.products}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
