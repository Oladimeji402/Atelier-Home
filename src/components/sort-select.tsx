"use client";

import { useRouter } from "next/navigation";

export function SortSelect({
  defaultValue,
  category,
  q,
}: {
  defaultValue: string;
  category?: string;
  q?: string;
}) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor="sort" className="text-muted">
        Sort
      </label>
      <select
        id="sort"
        defaultValue={defaultValue}
        className="border border-border px-2 py-1.5 outline-none"
        onChange={(e) => {
          const params = new URLSearchParams();
          if (category) params.set("category", category);
          if (q) params.set("q", q);
          if (e.target.value !== "name") params.set("sort", e.target.value);
          const qs = params.toString();
          router.push(qs ? `/shop?${qs}` : "/shop");
        }}
      >
        <option value="name">Name</option>
        <option value="new">Newest</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
      </select>
    </div>
  );
}
