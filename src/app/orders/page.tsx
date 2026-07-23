import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Reveal } from "@/components/fx/reveal";
import { formatNaira, type Order } from "@/lib/types";

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/orders");

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="container py-12">
      <Reveal>
        <span className="eyebrow">Account</span>
        <h1 className="section-title mb-8">Order history</h1>
      </Reveal>

      {(orders as Order[] | null)?.length ? (
        <Reveal delay={0.1} className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs font-medium text-muted">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Total</th>
              </tr>
            </thead>
            <tbody>
              {(orders as Order[]).map((order) => (
                <tr key={order.id} className="border-b border-border last:border-b-0">
                  <td className="p-4">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-medium hover:text-accent"
                    >
                      #{order.id.slice(0, 8)}
                    </Link>
                  </td>
                  <td className="p-4">
                    {new Date(order.created_at).toLocaleDateString("en-NG")}
                  </td>
                  <td className="p-4 capitalize">{order.status}</td>
                  <td className="p-4 font-semibold text-foreground">
                    {formatNaira(order.total_kobo)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      ) : (
        <p className="py-12 text-center text-muted">No orders yet.</p>
      )}
    </div>
  );
}
