import { prisma } from "@/lib/prisma";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Заказы</h1>
      {orders.map((order) => (
        <div key={order.id} className="rounded border bg-white p-4">
          <p className="font-medium">#{order.id.slice(-8)}</p>
          <p className="text-sm">Email: {order.email}</p>
          <p className="text-sm">Статус: {order.status}</p>
          <p className="text-sm">Позиций: {order.items.length}</p>
        </div>
      ))}
    </div>
  );
}
