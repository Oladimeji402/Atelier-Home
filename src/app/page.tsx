import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { HomeHero } from "@/components/home-hero";
import { ProductTabs } from "@/components/product-tabs";
import { CategoryGrid } from "@/components/category-grid";
import type { Category, Product } from "@/lib/types";

export default async function HomePage() {
  const supabase = await createClient();

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <>
      <HomeHero />
      <ProductTabs products={(products as Product[]) ?? []} />

      <section className="container-simen py-6">
        <Link
          href="/shop?sort=new"
          className="relative block overflow-hidden border border-border"
        >
          <div
            className="flex min-h-[160px] items-center justify-center bg-cover bg-center px-6 py-12 text-center"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0,0,0,.35), rgba(0,0,0,.35)), url(https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1400&q=80)",
            }}
          >
            <div>
              <p className="text-xs font-bold tracking-[0.25em] text-white uppercase">
                New products
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Fresh pieces for the season
              </h2>
              <span className="btn-accent mt-5 inline-flex">Shop arrivals</span>
            </div>
          </div>
        </Link>
      </section>

      <CategoryGrid categories={(categories as Category[]) ?? []} />
    </>
  );
}
