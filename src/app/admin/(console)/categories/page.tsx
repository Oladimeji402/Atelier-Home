import { createClient } from "@/lib/supabase/server";
import { CategoriesAdmin } from "@/components/admin/categories-admin";
import type { Category } from "@/lib/types";

export const metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#12151a]">
          Categories
        </h2>
        <p className="mt-1 text-sm text-[#6b7380]">
          Structure the storefront navigation and filters.
        </p>
      </div>
      <CategoriesAdmin categories={(categories as Category[]) ?? []} />
    </div>
  );
}
