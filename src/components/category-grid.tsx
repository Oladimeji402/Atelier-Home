import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/types";

const fallbackImages: Record<string, string> = {
  tables:
    "https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?w=600&q=80",
  sofas:
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80",
  chairs:
    "https://images.unsplash.com/photo-1503602642458-232111445657?w=600&q=80",
  lighting:
    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80",
  decor:
    "https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=600&q=80",
  storage:
    "https://images.unsplash.com/photo-1595428774223-ef5262435f8a?w=600&q=80",
};

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <section className="container-simen py-8">
      <h2 className="section-title">Suggest collection</h2>
      <div className="section-title-rule" />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {categories.map((cat) => {
          const src =
            cat.image_url || fallbackImages[cat.slug] || fallbackImages.decor;
          return (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-square overflow-hidden border border-border"
            >
              <Image
                src={src}
                alt={cat.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, 16vw"
              />
              <div className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/40" />
              <div className="absolute inset-0 flex items-center justify-center p-2">
                <span className="text-center text-sm font-bold tracking-wide text-white uppercase">
                  {cat.name}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
