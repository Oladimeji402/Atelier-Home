"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/lib/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function CategoriesAdmin({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.from("categories").insert({
      name,
      slug: slugify(name),
      sort_order: categories.length + 1,
    });
    if (err) {
      setError(err.message);
      toast.error("Could not create category", { description: err.message });
      return;
    }
    setName("");
    toast.success("Category created");
    router.refresh();
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this category?")) return;
    const supabase = createClient();
    const { error: err } = await supabase.from("categories").delete().eq("id", id);
    if (err) {
      toast.error("Could not delete", { description: err.message });
      return;
    }
    toast.success("Category deleted");
    router.refresh();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form
        onSubmit={onCreate}
        className="space-y-3 rounded-xl border border-[#dde1e6] bg-white p-5"
      >
        <h2 className="text-sm font-semibold text-[#12151a]">Add category</h2>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name"
          className="w-full rounded-md border border-[#dde1e6] bg-[#f8f9fb] px-3 py-2 text-sm outline-none focus:border-[#e34444] focus:bg-white"
        />
        {error && <p className="text-sm text-[#e34444]">{error}</p>}
        <button
          type="submit"
          className="rounded-md bg-[#12151a] px-3 py-2 text-xs font-semibold text-white hover:bg-[#e34444]"
        >
          Create
        </button>
      </form>

      <ul className="divide-y divide-[#eef0f3] overflow-hidden rounded-xl border border-[#dde1e6] bg-white">
        {categories.map((cat) => (
          <li
            key={cat.id}
            className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
          >
            <div>
              <p className="font-semibold text-[#12151a]">{cat.name}</p>
              <p className="text-xs text-[#8a93a0]">{cat.slug}</p>
            </div>
            <button
              type="button"
              onClick={() => onDelete(cat.id)}
              className="text-xs font-semibold text-[#e34444] hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
        {!categories.length && (
          <li className="px-4 py-10 text-center text-sm text-[#8a93a0]">
            No categories yet.
          </li>
        )}
      </ul>
    </div>
  );
}
