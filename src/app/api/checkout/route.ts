import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SHIPPING_RATE, stripe } from "@/lib/stripe";

const schema = z.object({ email: z.string().email() });

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const parsed = schema.safeParse({ email: form.get("email") });
  if (!parsed.success) return NextResponse.json({ error: "Invalid email" }, { status: 400 });

  const sessionId = cookies().get("cart_session")?.value;
  if (!sessionId) return NextResponse.redirect(new URL("/cart", req.url));

  const cartItems = await prisma.cartItem.findMany({
    where: { sessionId },
    include: { product: true, variant: true }
  });

  if (!cartItems.length) return NextResponse.redirect(new URL("/cart", req.url));

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const total = subtotal + SHIPPING_RATE;

  const authSession = await getServerSession(authOptions);

  const order = await prisma.order.create({
    data: {
      userId: authSession?.user ? (authSession.user as any).id : null,
      email: parsed.data.email,
      subtotal,
      shippingAmount: SHIPPING_RATE,
      total,
      items: {
        create: cartItems.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice: item.product.price
        }))
      }
    }
  });

  const stripeSession = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: `${process.env.NEXTAUTH_URL}/checkout/success?orderId=${order.id}`,
    cancel_url: `${process.env.NEXTAUTH_URL}/checkout/cancel?orderId=${order.id}`,
    customer_email: parsed.data.email,
    line_items: [
      ...cartItems.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          product_data: {
            name: `${item.product.name} (${item.variant.size}/${item.variant.color})`
          },
          unit_amount: item.product.price
        }
      })),
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          product_data: { name: "Shipping" },
          unit_amount: SHIPPING_RATE
        }
      }
    ],
    metadata: {
      orderId: order.id,
      cartSessionId: sessionId
    }
  });

  await prisma.order.update({ where: { id: order.id }, data: { stripeSessionId: stripeSession.id } });

  return NextResponse.redirect(stripeSession.url || new URL("/checkout/cancel", req.url));
}
