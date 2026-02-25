import { PrismaClient, Role } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  { name: "Футболки", slug: "tshirts" },
  { name: "Худи", slug: "hoodies" },
  { name: "Джинсы", slug: "jeans" },
  { name: "Куртки", slug: "jackets" }
];

const sizes = ["S", "M", "L", "XL"];
const colors = ["Black", "White", "Blue", "Olive"];

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  const adminPassword = hashSync("admin12345", 10);

  await prisma.user.upsert({
    where: { email: "admin@shop.local" },
    update: { role: Role.ADMIN, passwordHash: adminPassword },
    create: {
      email: "admin@shop.local",
      name: "Admin",
      passwordHash: adminPassword,
      role: Role.ADMIN
    }
  });

  const createdCategories = await Promise.all(
    categories.map((category) =>
      prisma.category.create({
        data: category
      })
    )
  );

  for (let i = 0; i < 12; i++) {
    const category = createdCategories[i % createdCategories.length];
    const product = await prisma.product.create({
      data: {
        name: `Товар ${i + 1}`,
        slug: `item-${i + 1}`,
        description: `Стильная одежда, модель ${i + 1}. Подходит для повседневной носки.`,
        price: 2500 + i * 150,
        isFeatured: i < 4,
        categoryId: category.id,
        images: {
          create: [
            {
              url: `https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80`
            },
            {
              url: `https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1200&q=80`
            }
          ]
        },
        variants: {
          create: sizes.flatMap((size) =>
            colors.map((color) => ({
              size,
              color,
              stock: Math.floor(Math.random() * 25) + 1
            }))
          )
        }
      }
    });

    console.log(`Created product ${product.name}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
