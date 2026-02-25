import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const productId = String(form.get("productId") || "");
  const size = String(form.get("size") || "");
  const color = String(form.get("color") || "");

  const variant = await prisma.productVariant.findFirst({
    where: { productId, size, color }
  });

  if (!variant || variant.stock <= 0) {
    return NextResponse.redirect(new URL(`/product/${productId}?error=out_of_stock`, req.url));
  }

  const cookieStore = cookies();
  let sessionId = cookieStore.get("cart_session")?.value;

  if (!sessionId) {
    sessionId = crypto.randomUUID();
    cookieStore.set("cart_session", sessionId, { httpOnly: true, path: "/", maxAge: 60 * 60 * 24 * 30 });
  }

  await prisma.cartItem.upsert({
    where: { sessionId_variantId: { sessionId, variantId: variant.id } },
    update: { quantity: { increment: 1 } },
    create: {
      sessionId,
      productId,
      variantId: variant.id,
      quantity: 1
    }
  });

  return NextResponse.redirect(new URL("/cart", req.url));
}
