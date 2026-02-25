import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AccountPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    redirect("/api/auth/signin");
  }

  const orders = await prisma.order.findMany({
    where: { email: session.user.email },
    include: { items: { include: { product: true, variant: true } } },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Мои заказы</h1>
      {orders.length === 0 ? (
        <p className="rounded border bg-white p-4">У вас пока нет заказов.</p>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="rounded border bg-white p-4">
            <p className="font-medium">
              #{order.id.slice(-8)} — {order.status}
            </p>
            <p>Total: {(order.total / 100).toFixed(2)} $</p>
            <ul className="mt-2 list-disc pl-4 text-sm text-slate-600">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.product.name} ({item.variant.size}/{item.variant.color}) x {item.quantity}
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}
