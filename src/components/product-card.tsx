import Link from "next/link";
import Image from "next/image";

interface ProductCardProps {
  product: {
    name: string;
    slug: string;
    price: number;
    images: { url: string }[];
    category: { name: string };
  };
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="rounded-xl border bg-white p-3 shadow-sm">
      <Link href={`/product/${product.slug}`}>
        <div className="relative h-60 overflow-hidden rounded-md">
          <Image src={product.images[0]?.url || "/uploads/placeholder.png"} alt={product.name} fill className="object-cover" />
        </div>
        <p className="mt-3 text-xs text-slate-500">{product.category.name}</p>
        <h3 className="font-medium">{product.name}</h3>
        <p className="font-semibold">{(product.price / 100).toFixed(2)} $</p>
      </Link>
    </article>
  );
}
