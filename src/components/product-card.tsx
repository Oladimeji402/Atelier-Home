"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { formatNaira } from "@/lib/types";
import { useCart } from "@/components/cart-provider";
import { Magnetic } from "@/components/fx/magnetic";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  async function handleAdd() {
    setAdding(true);
    try {
      await addItem(product, 1);
      setAdded(true);
      toast.success("Added to cart", {
        description: product.name,
      });
      setTimeout(() => setAdded(false), 1500);
    } catch {
      toast.error("Could not add to cart");
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="product-card group relative">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
        <Link href={`/shop/${product.slug}`}>
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="product-image object-cover transition-transform duration-500"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              No image
            </div>
          )}
        </Link>

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.is_new && (
            <span className="rounded-full bg-badge-new px-2.5 py-1 text-[10px] font-semibold text-white">
              New
            </span>
          )}
          {product.is_sale && (
            <span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold text-white">
              Sale
            </span>
          )}
        </div>

        <div className="product-actions absolute right-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300">
          <Magnetic strength={0.5} className="inline-block">
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding || product.stock < 1}
              aria-label="Add to cart"
              data-cursor-hover
              className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-background shadow-md transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className={`h-4 w-4 ${added ? "rotate-45" : ""} transition-transform`} />
            </button>
          </Magnetic>
        </div>
      </div>

      <div className="mt-3 space-y-1">
        <Link
          href={`/shop/${product.slug}`}
          className="block text-sm font-medium text-foreground transition-colors hover:text-accent"
        >
          {product.name}
        </Link>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-foreground">
            {formatNaira(product.price_kobo)}
          </span>
          {product.compare_at_price_kobo &&
            product.compare_at_price_kobo > product.price_kobo && (
              <span className="text-muted line-through">
                {formatNaira(product.compare_at_price_kobo)}
              </span>
            )}
        </div>
        {product.stock < 1 && (
          <span className="text-xs text-muted">Out of stock</span>
        )}
      </div>
    </article>
  );
}
