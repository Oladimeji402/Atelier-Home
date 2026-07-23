"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/fx/reveal";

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
    { id: "sale", label: "On sale" },
    { id: "best", label: "Best sellers" },
  ];

  return (
    <section className="container py-14">
      <Reveal>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="eyebrow">Selection</span>
            <h2 className="section-title">Featured pieces</h2>
          </div>

          <div className="flex gap-1 rounded-full bg-surface p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  tab === t.id ? "text-background" : "text-muted hover:text-foreground"
                }`}
              >
                {tab === t.id && (
                  <motion.span
                    layoutId="product-tab-pill"
                    className="absolute inset-0 rounded-full bg-foreground"
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </Reveal>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4"
        >
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
