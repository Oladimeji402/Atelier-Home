import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatNaira, type Order, type OrderItem } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export default async function OrderDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/orders/${id}`);

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();

  if (!order) notFound();
  const o = order as Order;
  if (o.user_id !== user.id) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role !== "admin") notFound();
  }

  const { data: items } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", id);

  const address = o.shipping_address || {};

  return (
    <div className="container py-10">
      <nav className="mb-6 text-xs text-muted">
        <Link href="/orders" className="hover:text-accent">
          Orders
        </Link>
        <span className="mx-2">/</span>
        <span>#{o.id.slice(0, 8)}</span>
      </nav>

      <h1 className="font-display text-2xl sm:text-3xl">Order #{o.id.slice(0, 8)}</h1>
      <p className="mt-2 text-sm text-muted">
        {new Date(o.created_at).toLocaleString("en-NG")} ·{" "}
        <span className="capitalize text-accent">{o.status}</span>
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Items</h2>
          <ul className="space-y-3 text-sm">
            {(items as OrderItem[] | null)?.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <span className="text-muted">
                  {item.product_name} × {item.quantity}
                </span>
                <span className="font-semibold text-foreground">
                  {formatNaira(item.unit_price_kobo * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-border pt-3 font-semibold">
            <span>Total</span>
            <span className="text-foreground">{formatNaira(o.total_kobo)}</span>
          </div>
        </div>

        <div className="card-surface p-6 text-sm">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Shipping</h2>
          <p>{address.full_name}</p>
          <p className="text-muted">{address.phone}</p>
          <p className="mt-2 text-muted">
            {address.address}
            <br />
            {address.city}
            {address.state ? `, ${address.state}` : ""}
          </p>
          {o.paystack_reference && (
            <p className="mt-4 text-xs text-muted">
              Paystack ref: {o.paystack_reference}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
