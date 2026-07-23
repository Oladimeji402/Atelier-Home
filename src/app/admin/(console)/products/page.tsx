import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatNaira, type Product } from "@/lib/types";
import { DeleteProductButton } from "@/components/admin/delete-product-button";

export const metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#12151a]">
            Product catalogue
          </h2>
          <p className="mt-1 text-sm text-[#6b7380]">
            {products?.length ?? 0} SKUs in inventory
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-md bg-[#12151a] px-3 py-2 text-xs font-semibold !text-white hover:bg-[#e34444]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add product
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#dde1e6] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-[#f8f9fb] text-[11px] tracking-wide text-[#8a93a0] uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Price</th>
                <th className="px-5 py-3 font-semibold">Stock</th>
                <th className="px-5 py-3 font-semibold">Flags</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {(products as Product[] | null)?.map((p) => (
                <tr
                  key={p.id}
                  className="border-t border-[#eef0f3] hover:bg-[#fafbfc]"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 overflow-hidden rounded-md border border-[#eef0f3] bg-[#f8f9fb]">
                        {p.image_url && (
                          <Image
                            src={p.image_url}
                            alt={p.name}
                            fill
                            className="object-cover"
                            sizes="44px"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-[#12151a]">{p.name}</p>
                        <p className="text-xs text-[#8a93a0]">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 font-medium">
                    {formatNaira(p.price_kobo)}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={
                        p.stock < 5
                          ? "font-semibold text-[#e34444]"
                          : "text-[#4a5562]"
                      }
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.is_featured && (
                        <span className="rounded bg-[#f3f5f7] px-1.5 py-0.5 text-[10px] font-semibold uppercase">
                          Featured
                        </span>
                      )}
                      {p.is_new && (
                        <span className="rounded bg-[#5492db]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#5492db] uppercase">
                          New
                        </span>
                      )}
                      {p.is_sale && (
                        <span className="rounded bg-[#e34444]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#e34444] uppercase">
                          Sale
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        p.is_active
                          ? "bg-[#3d8b6e]/12 text-[#3d8b6e]"
                          : "bg-[#f3f5f7] text-[#8a93a0]"
                      }`}
                    >
                      {p.is_active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="text-xs font-semibold text-[#4a5562] hover:text-[#e34444]"
                      >
                        Edit
                      </Link>
                      <DeleteProductButton id={p.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
