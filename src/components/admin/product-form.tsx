"use client";

import Image from "next/image";
import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, X } from "lucide-react";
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
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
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
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }

    setUploading(true);
    setError(null);
    setFileName(file.name);

    const supabase = createClient();
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file, {
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      setError(uploadError.message);
      toast.error("Upload failed", { description: uploadError.message });
      setUploading(false);
      setFileName(null);
      return;
    }

    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    setForm((f) => ({ ...f, image_url: data.publicUrl }));
    setUploading(false);
    toast.success("Image uploaded");
  }

  function clearImage() {
    setForm((f) => ({ ...f, image_url: "" }));
    setFileName(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.image_url) {
      setError("Please upload a product image");
      toast.error("Product image is required");
      return;
    }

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
      image_url: form.image_url,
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
        <label className="mb-1.5 block text-xs font-bold uppercase">
          Product image
        </label>

        {form.image_url ? (
          <div className="relative overflow-hidden rounded-md border border-[#dde1e6] bg-[#f8f9fb]">
            <div className="relative aspect-[4/3] w-full max-w-sm">
              <Image
                src={form.image_url}
                alt="Product preview"
                fill
                className="object-cover"
                sizes="400px"
                unoptimized={form.image_url.includes("supabase")}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#dde1e6] px-3 py-2">
              <p className="truncate text-xs text-[#6b7380]">
                {fileName || "Current image"}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="text-xs font-semibold text-[#4a5562] hover:text-accent"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={clearImage}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <X className="h-3 w-3" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-[#c4cad3] bg-[#f8f9fb] px-4 py-10 text-center transition hover:border-accent hover:bg-white disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="h-8 w-8 animate-spin text-accent" />
            ) : (
              <ImagePlus className="h-8 w-8 text-[#8a93a0]" />
            )}
            <span className="text-sm font-semibold text-[#12151a]">
              {uploading ? "Uploading..." : "Click to upload image"}
            </span>
            <span className="text-xs text-[#8a93a0]">
              PNG, JPG or WebP · max 5MB
            </span>
          </button>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/jpg"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUpload(file);
          }}
        />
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
      <button
        type="submit"
        disabled={loading || uploading}
        className="btn-accent disabled:opacity-60"
      >
        {loading ? "Saving..." : product ? "Update product" : "Create product"}
      </button>
    </form>
  );
}
