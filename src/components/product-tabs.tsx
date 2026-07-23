"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";

type Tab = "latest" | "sale" | "best";

export function ProductTabs({ products }: { products: Product[] }) {
  const [tab, setTab] = useState<Tab>("latest");

  const filtered = useMemo(() => {
    if (tab === "sale") return products.filter((p) => p.is_sale).slice(0, 8);
    if (tab === "best") return products.filter((p) => p.is_featured).slice(0, 8);
    return products.slice(0, 8);
  }, [products, tab]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "latest", label: "Latest" },
    { id: "sale", label: "Sale off" },
    { id: "best", label: "Best sale" },
  ];

  return (
    <section className="container-simen py-12">
      <h2 className="section-title">Featured products</h2>
      <div className="section-title-rule" />

      <div className="mb-8 flex flex-wrap items-center justify-center gap-2 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-4 py-3 text-sm font-bold tracking-wide uppercase transition-colors ${
              tab === t.id
                ? "border-accent text-accent"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
