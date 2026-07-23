"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/components/cart-provider";
import { formatNaira } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { isDemoPayments } from "@/lib/demo";

declare global {
  interface Window {
    PaystackPop?: {
      setup: (options: Record<string, unknown>) => { openIframe: () => void };
    };
  }
}

function loadPaystackScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.PaystackPop) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Paystack"));
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { items, guestItems, subtotalKobo, clearLocal, refresh } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
  });

  const demoMode = isDemoPayments;

  const lines = useMemo(
    () =>
      items.length > 0
        ? items.map((i) => ({
            product_id: i.product_id,
            name: i.products?.name ?? "Item",
            price_kobo: i.products?.price_kobo ?? 0,
            quantity: i.quantity,
          }))
        : guestItems.map((g) => ({
            product_id: g.product.id,
            name: g.product.name,
            price_kobo: g.product.price_kobo,
            quantity: g.quantity,
          })),
    [items, guestItems]
  );

  async function placeDemoOrder() {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.message("Please log in to place a demo order");
        window.location.href = "/login?next=/checkout";
        return;
      }

      const reference = `DEMO-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          status: "pending",
          total_kobo: subtotalKobo,
          paystack_reference: reference,
          shipping_address: form,
          customer_email: form.email,
          customer_name: form.full_name,
        })
        .select("id")
        .single();

      if (orderError || !order) {
        throw new Error(orderError?.message || "Could not create demo order");
      }

      const { error: itemsError } = await supabase.from("order_items").insert(
        lines.map((item) => ({
          order_id: order.id,
          product_id: item.product_id,
          product_name: item.name,
          quantity: item.quantity,
          unit_price_kobo: item.price_kobo,
        }))
      );

      if (itemsError) throw new Error(itemsError.message);

      clearLocal();
      await refresh();
      toast.success("Demo order placed", {
        description: "No payment was taken — portfolio demo only.",
      });
      window.location.href = `/checkout/success?reference=${reference}&demo=1`;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Demo checkout failed";
      setError(message);
      toast.error("Demo checkout failed", { description: message });
      setLoading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (lines.length === 0) {
      setError("Your cart is empty.");
      toast.error("Your cart is empty");
      return;
    }

    if (demoMode) {
      toast.message("Demo store — no live payment", {
        description:
          "This is a portfolio project. Real card charges are disabled.",
      });
      await placeDemoOrder();
      return;
    }

    const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
    if (!publicKey) {
      const msg =
        "Paystack is not configured yet. Add NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY to .env.local.";
      setError(msg);
      toast.error("Paystack not configured", {
        description: "Add your Paystack keys to .env.local",
      });
      return;
    }

    setLoading(true);
    toast.loading("Starting payment...", { id: "checkout" });
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.dismiss("checkout");
        toast.message("Please log in to checkout");
        window.location.href = "/login?next=/checkout";
        return;
      }

      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          amount_kobo: subtotalKobo,
          shipping_address: form,
          customer_name: form.full_name,
          items: lines,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start payment");

      await loadPaystackScript();
      toast.success("Opening Paystack", {
        id: "checkout",
        description: "Complete payment in the popup",
      });
      const handler = window.PaystackPop!.setup({
        key: publicKey,
        email: form.email,
        amount: subtotalKobo,
        currency: "NGN",
        ref: data.reference,
        callback: (response: { reference: string }) => {
          clearLocal();
          refresh();
          toast.success("Payment successful");
          window.location.href = `/checkout/success?reference=${response.reference}`;
        },
        onClose: () => {
          setLoading(false);
          toast.message("Payment window closed");
        },
      });
      handler.openIframe();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Checkout failed";
      setError(message);
      toast.error("Checkout failed", { id: "checkout", description: message });
      setLoading(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="container-simen py-16 text-center">
        <h1 className="section-title">Checkout</h1>
        <div className="section-title-rule" />
        <p className="text-muted">Your cart is empty.</p>
        <Link href="/shop" className="btn-accent mt-6 inline-flex">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container-simen py-10">
      <h1 className="section-title">Checkout</h1>
      <div className="section-title-rule" />

      {demoMode && (
        <div className="mb-8 border border-[#e34444]/30 bg-[#e34444]/06 px-4 py-3 text-sm text-[#333]">
          <p className="font-bold text-accent">Portfolio demo — payments disabled</p>
          <p className="mt-1 text-muted">
            Atelier Home is a showcase project. You can walk through checkout and
            place a <strong>demo order</strong>, but no card is charged and
            Paystack is not opened. Set{" "}
            <code className="text-xs">NEXT_PUBLIC_DEMO_PAYMENTS=false</code> and
            add Paystack keys when you want live payments.
          </p>
        </div>
      )}

      <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-sm font-bold uppercase tracking-wide">
            Shipping details
          </h2>
          {(
            [
              ["full_name", "Full name", "text"],
              ["email", "Email", "email"],
              ["phone", "Phone", "tel"],
              ["address", "Address", "text"],
              ["city", "City", "text"],
              ["state", "State", "text"],
            ] as const
          ).map(([key, label, type]) => (
            <div key={key}>
              <label className="mb-1 block text-xs font-bold uppercase" htmlFor={key}>
                {label}
              </label>
              <input
                id={key}
                type={type}
                required
                value={form[key]}
                onChange={(e) =>
                  setForm((f) => ({ ...f, [key]: e.target.value }))
                }
                className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </div>
          ))}
          {error && <p className="text-sm text-accent">{error}</p>}
        </div>

        <aside className="h-fit border border-border p-5">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide">
            Your order
          </h2>
          <ul className="space-y-2 text-sm">
            {lines.map((line) => (
              <li key={line.product_id} className="flex justify-between gap-2">
                <span className="line-clamp-1">
                  {line.name} × {line.quantity}
                </span>
                <span className="shrink-0 font-bold">
                  {formatNaira(line.price_kobo * line.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-border pt-3 font-bold">
            <span>Total</span>
            <span className="text-accent">{formatNaira(subtotalKobo)}</span>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-accent mt-5 w-full disabled:opacity-60"
          >
            {loading
              ? "Processing..."
              : demoMode
                ? "Place demo order (no charge)"
                : "Pay with Paystack"}
          </button>
          <p className="mt-3 text-xs text-muted">
            {demoMode
              ? "Demo mode: no money will be taken. Order is saved for portfolio walkthrough only."
              : "You will be charged in Nigerian Naira (NGN)."}
          </p>
        </aside>
      </form>
    </div>
  );
}
