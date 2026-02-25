import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SHIPPING_RATE } from "@/lib/stripe";

export default async function CheckoutPage() {
  const sessionId = cookies().get("cart_session")?.value;
  if (!sessionId) redirect("/cart");

  const cartItems = await prisma.cartItem.findMany({
    where: { sessionId },
    include: { product: true }
  });

  if (!cartItems.length) redirect("/cart");

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <div className="mx-auto max-w-lg rounded-xl border bg-white p-6">
      <h1 className="mb-4 text-2xl font-bold">Оформление заказа</h1>
      <p>Сумма товаров: {(subtotal / 100).toFixed(2)} $</p>
      <p>Доставка: {(SHIPPING_RATE / 100).toFixed(2)} $</p>
      <form action="/api/checkout" method="post" className="mt-4 space-y-3">
        <input type="email" name="email" required className="w-full rounded border p-2" placeholder="Email для чека" />
        <button className="w-full rounded bg-indigo-600 py-3 text-white">Оплатить через Stripe</button>
      </form>
    </div>
  );
}
