import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  quantity: z.number().int().min(0).max(99)
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.quantity === 0) {
    await prisma.cartItem.delete({ where: { id: params.id } });
  } else {
    await prisma.cartItem.update({ where: { id: params.id }, data: { quantity: parsed.data.quantity } });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await prisma.cartItem.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}


export async function POST(req: NextRequest, ctx: { params: { id: string } }) {
  const form = await req.formData();
  const method = String(form.get("_method") || "").toLowerCase();
  if (method === "delete") return DELETE(req, ctx);
  const quantity = Number(form.get("quantity") || 1);
  return PATCH(new NextRequest(req.url, { method: "PATCH", body: JSON.stringify({ quantity }) }), ctx);
}
