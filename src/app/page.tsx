import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { HomeHero } from "@/components/home-hero";
import { ProductTabs } from "@/components/product-tabs";
import { CategoryGrid } from "@/components/category-grid";
import { Reveal } from "@/components/fx/reveal";
import { Magnetic } from "@/components/fx/magnetic";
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

      <section className="container py-6">
        <Reveal>
          <Link
            href="/shop?sort=new"
            className="group relative block overflow-hidden rounded-2xl"
          >
            <div
              className="flex min-h-[220px] items-center justify-center bg-cover bg-center px-6 py-16 text-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(20,16,12,.45), rgba(20,16,12,.45)), url(https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1400&q=80)",
              }}
            >
              <div>
                <p className="text-xs font-medium tracking-[0.2em] text-white/80 uppercase">
                  New products
                </p>
                <h2 className="font-display mt-3 text-3xl text-white sm:text-4xl">
                  Fresh pieces for the season
                </h2>
                <Magnetic className="mt-6 inline-block w-fit">
                  <span className="btn-accent !border-white !bg-white !text-foreground hover:!border-accent hover:!bg-accent hover:!text-white">
                    Shop arrivals
                  </span>
                </Magnetic>
              </div>
            </div>
          </Link>
        </Reveal>
      </section>

      <CategoryGrid categories={(categories as Category[]) ?? []} />
    </>
  );
}
