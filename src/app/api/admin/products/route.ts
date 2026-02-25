import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().min(3),
  slug: z.string().min(3),
  description: z.string().min(10),
  price: z.coerce.number().int().min(100),
  categoryId: z.string().min(1)
});

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const parsed = schema.safeParse(Object.fromEntries(form.entries()));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  await prisma.product.create({
    data: {
      ...parsed.data,
      images: { create: [{ url: "/uploads/placeholder.png" }] },
      variants: {
        create: [
          { size: "M", color: "Black", stock: 10 },
          { size: "L", color: "White", stock: 10 }
        ]
      }
    }
  });

  return NextResponse.redirect(new URL("/admin/products", req.url));
}
