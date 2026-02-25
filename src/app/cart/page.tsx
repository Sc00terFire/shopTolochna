import Link from "next/link";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { SHIPPING_RATE } from "@/lib/stripe";

export default async function CartPage() {
  const sessionId = cookies().get("cart_session")?.value;
  const cartItems = sessionId
    ? await prisma.cartItem.findMany({
        where: { sessionId },
        include: { product: true, variant: true }
      })
    : [];

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const total = subtotal + (cartItems.length ? SHIPPING_RATE : 0);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Корзина</h1>
      {cartItems.length === 0 ? (
        <p className="rounded border bg-white p-5">Корзина пуста. Перейдите в каталог.</p>
      ) : (
        <>
          <div className="space-y-3">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-lg border bg-white p-4">
                <div>
                  <p className="font-medium">{item.product.name}</p>
                  <p className="text-sm text-slate-500">
                    {item.variant.size}/{item.variant.color}
                  </p>
                  <p className="text-sm">{(item.product.price / 100).toFixed(2)} $</p>
                </div>
                <div className="flex items-center gap-2">
                  <form action={`/api/cart/${item.id}`} method="post">
                    <input type="hidden" name="_method" value="delete" />
                    <button className="rounded border px-3 py-1">Удалить</button>
                  </form>
                  <span>qty: {item.quantity}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p>Subtotal: {(subtotal / 100).toFixed(2)} $</p>
            <p>Shipping: {(SHIPPING_RATE / 100).toFixed(2)} $</p>
            <p className="text-xl font-semibold">Total: {(total / 100).toFixed(2)} $</p>
            <Link href="/checkout" className="mt-3 inline-block rounded bg-indigo-600 px-4 py-2 text-white">
              Checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
