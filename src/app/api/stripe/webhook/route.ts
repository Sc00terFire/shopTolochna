import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const signature = headers().get("stripe-signature");
  const payload = await req.text();

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook is not configured" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    return NextResponse.json({ error: `Webhook Error: ${String(error)}` }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    const cartSessionId = session.metadata?.cartSessionId;

    if (orderId) {
      await prisma.order.update({ where: { id: orderId }, data: { status: "PAID" } });
    }

    if (cartSessionId) {
      await prisma.cartItem.deleteMany({ where: { sessionId: cartSessionId } });
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.metadata?.orderId) {
      await prisma.order.update({ where: { id: session.metadata.orderId }, data: { status: "FAILED" } });
    }
  }

  return NextResponse.json({ received: true });
}
