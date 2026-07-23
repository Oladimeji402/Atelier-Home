import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ProductCard } from "@/components/product-card";
import { SortSelect } from "@/components/sort-select";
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
    <div className="container-simen py-10">
      <div className="mb-8 text-center">
        <h1 className="section-title">Shop</h1>
        <div className="section-title-rule" />
        {params.q && (
          <p className="text-sm text-muted">Results for “{params.q}”</p>
        )}
      </div>

      <div className="mb-8 flex flex-col gap-4 border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/shop"
            className={`border px-3 py-1.5 text-xs font-bold uppercase tracking-wide ${
              !params.category
                ? "border-accent bg-accent text-white"
                : "border-border hover:border-accent hover:text-accent"
            }`}
          >
            All
          </Link>
          {(categories as Category[] | null)?.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className={`border px-3 py-1.5 text-xs font-bold uppercase tracking-wide ${
                params.category === cat.slug
                  ? "border-accent bg-accent text-white"
                  : "border-border hover:border-accent hover:text-accent"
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
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {(products as Product[]).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-muted">No products found.</p>
      )}
    </div>
  );
}
