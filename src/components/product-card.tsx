"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { formatNaira } from "@/lib/types";
import { useCart } from "@/components/cart-provider";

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
    <article className="product-card group relative border border-border bg-white">
      <div className="relative aspect-square overflow-hidden bg-[#fafafa]">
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

        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.is_new && (
            <span className="bg-badge-new px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
              New
            </span>
          )}
          {product.is_sale && (
            <span className="bg-accent px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
              Sale
            </span>
          )}
        </div>

        <div className="product-actions absolute right-2 bottom-2 left-2 flex translate-y-2 justify-center opacity-0 transition-all duration-300">
          <button
            type="button"
            onClick={handleAdd}
            disabled={adding || product.stock < 1}
            className="btn-accent w-full text-[11px] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {product.stock < 1
              ? "Out of stock"
              : added
                ? "Added"
                : adding
                  ? "Adding..."
                  : "Add to cart"}
          </button>
        </div>
      </div>

      <div className="space-y-1 p-4 text-center">
        <Link
          href={`/shop/${product.slug}`}
          className="block text-sm font-bold text-foreground transition-colors hover:text-accent"
        >
          {product.name}
        </Link>
        <div className="flex items-center justify-center gap-2 text-sm">
          <span className="font-bold text-accent">
            {formatNaira(product.price_kobo)}
          </span>
          {product.compare_at_price_kobo &&
            product.compare_at_price_kobo > product.price_kobo && (
              <span className="text-muted line-through">
                {formatNaira(product.compare_at_price_kobo)}
              </span>
            )}
        </div>
      </div>
    </article>
  );
}
