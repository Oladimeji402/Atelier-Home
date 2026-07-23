"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/cart-provider";
import { Magnetic } from "@/components/fx/magnetic";
import { ShoppingCart } from "lucide-react";

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  async function handleAdd() {
    setAdding(true);
    try {
      await addItem(product, qty);
      setAdded(true);
      toast.success("Added to cart", {
        description: `${qty} × ${product.name}`,
      });
      setTimeout(() => setAdded(false), 1600);
    } catch {
      toast.error("Could not add to cart");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex overflow-hidden rounded-full border border-border">
        <button
          type="button"
          className="px-3.5 py-2.5 text-sm text-muted hover:text-foreground"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
        >
          −
        </button>
        <input
          type="number"
          min={1}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
          className="w-14 border-x border-border py-2.5 text-center text-sm outline-none"
        />
        <button
          type="button"
          className="px-3.5 py-2.5 text-sm text-muted hover:text-foreground"
          onClick={() => setQty((q) => q + 1)}
        >
          +
        </button>
      </div>
      <Magnetic strength={0.3} className="inline-block">
        <button
          type="button"
          onClick={handleAdd}
          disabled={adding || product.stock < 1}
          data-cursor-hover
          className="btn-accent disabled:opacity-60"
        >
          <ShoppingCart className="h-4 w-4" />
          {product.stock < 1
            ? "Out of stock"
            : added
              ? "Added to cart"
              : adding
                ? "Adding..."
                : "Add to cart"}
        </button>
      </Magnetic>
    </div>
  );
}
