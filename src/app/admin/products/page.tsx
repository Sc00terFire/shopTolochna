import { prisma } from "@/lib/prisma";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ include: { category: true, variants: true }, orderBy: { createdAt: "desc" } }),
    prisma.category.findMany()
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">CRUD товаров</h1>
      <form action="/api/admin/products" method="post" className="grid gap-2 rounded border bg-white p-4 md:grid-cols-2">
        <input name="name" placeholder="Название" className="rounded border p-2" required />
        <input name="slug" placeholder="slug" className="rounded border p-2" required />
        <input name="price" type="number" placeholder="Цена в центах" className="rounded border p-2" required />
        <select name="categoryId" className="rounded border p-2" required>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <textarea name="description" placeholder="Описание" className="rounded border p-2 md:col-span-2" required />
        <button className="rounded bg-indigo-600 p-2 text-white md:col-span-2">Создать товар</button>
      </form>
      <div className="overflow-auto rounded border bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="p-2">Название</th>
              <th className="p-2">Категория</th>
              <th className="p-2">Цена</th>
              <th className="p-2">Вариантов</th>
              <th className="p-2">ID</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b">
                <td className="p-2">{product.name}</td>
                <td className="p-2">{product.category.name}</td>
                <td className="p-2">{(product.price / 100).toFixed(2)} $</td>
                <td className="p-2">{product.variants.length}</td>
                <td className="p-2 text-xs text-slate-500">{product.id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
