import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <aside className="rounded-lg border bg-white p-4">
        <p className="mb-3 font-semibold">Admin</p>
        <nav className="space-y-2 text-sm">
          <Link href="/admin/products" className="block">Товары</Link>
          <Link href="/admin/categories" className="block">Категории</Link>
          <Link href="/admin/orders" className="block">Заказы</Link>
        </nav>
      </aside>
      <section>{children}</section>
    </div>
  );
}
