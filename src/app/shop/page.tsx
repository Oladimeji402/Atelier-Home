import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ProductCard } from "@/components/product-card";
import { SortSelect } from "@/components/sort-select";
import { Reveal, RevealGroup, RevealItem } from "@/components/fx/reveal";
import type { Category, Product } from "@/lib/types";

type SearchParams = Promise<{
  category?: string;
  q?: string;
  sort?: string;
}>;

export const metadata = {
  title: "Shop",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  let categoryId: string | undefined;
  if (params.category) {
    const match = (categories as Category[] | null)?.find(
      (c) => c.slug === params.category
    );
    categoryId = match?.id;
  }

  let query = supabase.from("products").select("*").eq("is_active", true);

  if (categoryId) query = query.eq("category_id", categoryId);
  if (params.q) query = query.ilike("name", `%${params.q}%`);

  if (params.sort === "price-asc") {
    query = query.order("price_kobo", { ascending: true });
  } else if (params.sort === "price-desc") {
    query = query.order("price_kobo", { ascending: false });
  } else if (params.sort === "new") {
    query = query.order("created_at", { ascending: false });
  } else {
    query = query.order("name", { ascending: true });
  }

  const { data: products } = await query;

  return (
    <div className="container py-12">
      <Reveal className="mb-10">
        <span className="eyebrow">Catalogue</span>
        <h1 className="section-title">Shop furniture &amp; decor</h1>
        {params.q && (
          <p className="mt-2 text-sm text-muted">Results for “{params.q}”</p>
        )}
      </Reveal>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/shop"
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              !params.category
                ? "bg-foreground text-background"
                : "bg-surface text-muted hover:text-foreground"
            }`}
          >
            All
          </Link>
          {(categories as Category[] | null)?.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                params.category === cat.slug
                  ? "bg-foreground text-background"
                  : "bg-surface text-muted hover:text-foreground"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <SortSelect
          defaultValue={params.sort ?? "name"}
          category={params.category}
          q={params.q}
        />
      </div>

      {(products as Product[] | null)?.length ? (
        <RevealGroup className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4" stagger={0.06}>
          {(products as Product[]).map((product) => (
            <RevealItem key={product.id}>
              <ProductCard product={product} />
            </RevealItem>
          ))}
        </RevealGroup>
      ) : (
        <p className="py-16 text-center text-muted">No products found.</p>
      )}
    </div>
  );
}
