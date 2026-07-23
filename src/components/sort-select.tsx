"use client";

import { useRouter } from "next/navigation";
import { SelectDropdown } from "@/components/fx/select-dropdown";

const options = [
  { value: "name", label: "Name" },
  { value: "new", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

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
    <SelectDropdown
      label="Sort"
      value={defaultValue}
      options={options}
      onChange={(next) => {
        const params = new URLSearchParams();
        if (category) params.set("category", category);
        if (q) params.set("q", q);
        if (next !== "name") params.set("sort", next);
        const qs = params.toString();
        router.push(qs ? `/shop?${qs}` : "/shop");
      }}
    />
  );
}
