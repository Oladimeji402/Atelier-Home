import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/product-form";
import type { Category, Product } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).single(),
    supabase.from("categories").select("*").order("sort_order"),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#12151a]">
          Edit product
        </h2>
        <p className="mt-1 text-sm text-[#6b7380]">{(product as Product).name}</p>
      </div>
      <div className="rounded-xl border border-[#dde1e6] bg-white p-5 sm:p-6">
        <ProductForm
          product={product as Product}
          categories={(categories as Category[]) ?? []}
        />
      </div>
    </div>
  );
}
