"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { Category, Product } from "@/lib/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

type Props = {
  categories: Category[];
  product?: Product;
};

export function ProductForm({ categories, product }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    price_naira: product ? String(product.price_kobo / 100) : "",
    compare_naira: product?.compare_at_price_kobo
      ? String(product.compare_at_price_kobo / 100)
      : "",
    category_id: product?.category_id ?? "",
    stock: product ? String(product.stock) : "10",
    image_url: product?.image_url ?? "",
    is_featured: product?.is_featured ?? false,
    is_active: product?.is_active ?? true,
    is_new: product?.is_new ?? false,
    is_sale: product?.is_sale ?? false,
  });

  async function onUpload(file: File) {
    setUploading(true);
    setError(null);
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file, { upsert: false });
    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    setForm((f) => ({ ...f, image_url: data.publicUrl }));
    setUploading(false);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();

    const payload = {
      name: form.name,
      slug: form.slug || slugify(form.name),
      description: form.description,
      price_kobo: Math.round(Number(form.price_naira) * 100),
      compare_at_price_kobo: form.compare_naira
        ? Math.round(Number(form.compare_naira) * 100)
        : null,
      category_id: form.category_id || null,
      stock: Number(form.stock) || 0,
      image_url: form.image_url || null,
      is_featured: form.is_featured,
      is_active: form.is_active,
      is_new: form.is_new,
      is_sale: form.is_sale,
    };

    const result = product
      ? await supabase.from("products").update(payload).eq("id", product.id)
      : await supabase.from("products").insert(payload);

    setLoading(false);
    if (result.error) {
      setError(result.error.message);
      toast.error("Could not save product", {
        description: result.error.message,
      });
      return;
    }
    toast.success(product ? "Product updated" : "Product created");
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-4">
      <div>
        <label className="mb-1 block text-xs font-bold uppercase">Name</label>
        <input
          required
          value={form.name}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              name: e.target.value,
              slug: product ? f.slug : slugify(e.target.value),
            }))
          }
          className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-bold uppercase">Slug</label>
        <input
          required
          value={form.slug}
          onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
          className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-bold uppercase">Description</label>
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase">Price (₦)</label>
          <input
            required
            type="number"
            min={0}
            value={form.price_naira}
            onChange={(e) => setForm((f) => ({ ...f, price_naira: e.target.value }))}
            className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase">
            Compare at (₦)
          </label>
          <input
            type="number"
            min={0}
            value={form.compare_naira}
            onChange={(e) =>
              setForm((f) => ({ ...f, compare_naira: e.target.value }))
            }
            className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase">Category</label>
          <select
            value={form.category_id}
            onChange={(e) =>
              setForm((f) => ({ ...f, category_id: e.target.value }))
            }
            className="w-full border border-border px-3 py-2 text-sm outline-none"
          >
            <option value="">None</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase">Stock</label>
          <input
            type="number"
            min={0}
            value={form.stock}
            onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
            className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-bold uppercase">Image URL</label>
        <input
          value={form.image_url}
          onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))}
          className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <label className="mt-2 inline-block cursor-pointer text-xs text-accent hover:underline">
          {uploading ? "Uploading..." : "Or upload to Supabase Storage"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUpload(file);
            }}
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        {(
          [
            ["is_active", "Active"],
            ["is_featured", "Featured"],
            ["is_new", "New"],
            ["is_sale", "Sale"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form[key]}
              onChange={(e) =>
                setForm((f) => ({ ...f, [key]: e.target.checked }))
              }
            />
            {label}
          </label>
        ))}
      </div>
      {error && <p className="text-sm text-accent">{error}</p>}
      <button type="submit" disabled={loading} className="btn-accent">
        {loading ? "Saving..." : product ? "Update product" : "Create product"}
      </button>
    </form>
  );
}
