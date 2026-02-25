import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2)
});

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const parsed = schema.safeParse({ name: form.get("name"), slug: form.get("slug") });
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  await prisma.category.create({ data: parsed.data });
  return NextResponse.redirect(new URL("/admin/categories", req.url));
}
