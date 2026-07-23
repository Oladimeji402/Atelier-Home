import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatNaira, type Product } from "@/lib/types";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductCard } from "@/components/product-card";
import { Reveal, RevealGroup, RevealItem } from "@/components/fx/reveal";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("name, description")
    .eq("slug", slug)
    .single();
  if (!data) return { title: "Product" };
  return {
    title: data.name,
    description: data.description ?? undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!product) notFound();

  const p = product as Product;

  let related: Product[] | null = null;
  if (p.category_id) {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .neq("id", p.id)
      .eq("category_id", p.category_id)
      .limit(4);
    related = data as Product[] | null;
  }

  return (
    <div className="container py-12">
      <nav className="mb-8 text-xs text-muted">
        <Link href="/" className="hover:text-accent">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/shop" className="hover:text-accent">
          Shop
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{p.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-2">
        <Reveal y={20} className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
          {p.image_url ? (
            <Image
              src={p.image_url}
              alt={p.name}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          ) : null}
          <div className="absolute top-4 left-4 flex gap-1.5">
            {p.is_new && (
              <span className="rounded-full bg-badge-new px-2.5 py-1 text-[10px] font-semibold text-white">
                New
              </span>
            )}
            {p.is_sale && (
              <span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold text-white">
                Sale
              </span>
            )}
          </div>
        </Reveal>

        <Reveal y={20} delay={0.1}>
          <h1 className="font-display text-3xl sm:text-4xl">{p.name}</h1>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-xl font-semibold text-foreground">
              {formatNaira(p.price_kobo)}
            </span>
            {p.compare_at_price_kobo &&
              p.compare_at_price_kobo > p.price_kobo && (
                <span className="text-muted line-through">
                  {formatNaira(p.compare_at_price_kobo)}
                </span>
              )}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-muted">
            {p.description}
          </p>

          <p className="mt-4 text-sm">
            Availability:{" "}
            <span className={p.stock > 0 ? "text-accent" : "text-muted"}>
              {p.stock > 0 ? `In stock (${p.stock})` : "Out of stock"}
            </span>
          </p>

          {p.categories && (
            <p className="mt-2 text-sm text-muted">
              Category:{" "}
              <Link
                href={`/shop?category=${p.categories.slug}`}
                className="text-foreground hover:text-accent"
              >
                {p.categories.name}
              </Link>
            </p>
          )}

          <div className="mt-8">
            <AddToCartButton product={p} />
          </div>
        </Reveal>
      </div>

      {related?.length ? (
        <section className="mt-20">
          <Reveal>
            <span className="eyebrow">You may also like</span>
            <h2 className="section-title mb-8">Related products</h2>
          </Reveal>
          <RevealGroup className="grid grid-cols-2 gap-5 md:grid-cols-4" stagger={0.08}>
            {related.map((item) => (
              <RevealItem key={item.id}>
                <ProductCard product={item} />
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      ) : null}
    </div>
  );
}
