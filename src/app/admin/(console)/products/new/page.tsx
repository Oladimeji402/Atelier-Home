import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/product-form";
import type { Category } from "@/lib/types";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#12151a]">
          Add product
        </h2>
        <p className="mt-1 text-sm text-[#6b7380]">
          Create a new catalogue entry with pricing in Naira.
        </p>
      </div>
      <div className="rounded-xl border border-[#dde1e6] bg-white p-5 sm:p-6">
        <ProductForm categories={(categories as Category[]) ?? []} />
      </div>
    </div>
  );
}
