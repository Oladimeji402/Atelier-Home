"use client";

import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/components/cart-provider";
import { formatNaira } from "@/lib/types";
import { Reveal } from "@/components/fx/reveal";

export default function CartPage() {
  const {
    items,
    guestItems,
    subtotalKobo,
    updateQuantity,
    removeItem,
    loading,
  } = useCart();

  const lines =
    items.length > 0
      ? items.map((i) => ({
          productId: i.product_id,
          name: i.products?.name ?? "Item",
          slug: i.products?.slug,
          image: i.products?.image_url,
          price: i.products?.price_kobo ?? 0,
          quantity: i.quantity,
        }))
      : guestItems.map((g) => ({
          productId: g.product.id,
          name: g.product.name,
          slug: g.product.slug,
          image: g.product.image_url,
          price: g.product.price_kobo,
          quantity: g.quantity,
        }));

  async function handleRemove(productId: string, name: string) {
    await removeItem(productId);
    toast.success("Removed from cart", { description: name });
  }

  return (
    <div className="container py-12">
      <Reveal>
        <span className="eyebrow">Cart</span>
        <h1 className="section-title mb-8">Shopping cart</h1>
      </Reveal>

      {loading ? (
        <p className="text-center text-muted">Loading cart...</p>
      ) : lines.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-muted">Your cart is empty.</p>
          <Link href="/shop" className="btn-accent mt-6 inline-flex">
            Continue shopping
          </Link>
        </div>
      ) : (
        <Reveal delay={0.1} className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="overflow-x-auto rounded-2xl border border-border">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-border bg-surface text-xs font-medium text-muted">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Qty</th>
                    <th className="p-4">Total</th>
                    <th className="p-4" />
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line) => (
                    <tr key={line.productId} className="border-b border-border last:border-b-0">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface">
                            {line.image && (
                              <Image
                                src={line.image}
                                alt={line.name}
                                fill
                                className="object-cover"
                                sizes="64px"
                              />
                            )}
                          </div>
                          <Link
                            href={line.slug ? `/shop/${line.slug}` : "/shop"}
                            className="font-medium hover:text-accent"
                          >
                            {line.name}
                          </Link>
                        </div>
                      </td>
                      <td className="p-4">{formatNaira(line.price)}</td>
                      <td className="p-4">
                        <input
                          type="number"
                          min={1}
                          value={line.quantity}
                          onChange={(e) =>
                            updateQuantity(
                              line.productId,
                              Math.max(1, Number(e.target.value) || 1)
                            )
                          }
                          className="field-input w-16 rounded-lg py-1.5 text-center"
                        />
                      </td>
                      <td className="p-4 font-semibold text-foreground">
                        {formatNaira(line.price * line.quantity)}
                      </td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => handleRemove(line.productId, line.name)}
                          className="text-xs text-muted hover:text-accent"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="card-surface h-fit p-6">
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              Cart totals
            </h2>
            <div className="flex justify-between border-b border-border py-3 text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-semibold">
                {formatNaira(subtotalKobo)}
              </span>
            </div>
            <div className="flex justify-between py-3 text-sm">
              <span className="text-muted">Total</span>
              <span className="text-lg font-semibold text-foreground">
                {formatNaira(subtotalKobo)}
              </span>
            </div>
            <Link href="/checkout" className="btn-accent mt-4 w-full">
              Proceed to checkout
            </Link>
            <Link
              href="/shop"
              className="btn-ghost mt-3 w-full text-center"
            >
              Continue shopping
            </Link>
          </aside>
        </Reveal>
      )}
    </div>
  );
}
