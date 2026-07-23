import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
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
    <div className="container-simen py-10">
      <h1 className="section-title">Order history</h1>
      <div className="section-title-rule" />

      {(orders as Order[] | null)?.length ? (
        <div className="overflow-x-auto border border-border">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-border bg-[#fafafa] text-xs uppercase">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Date</th>
                <th className="p-3">Status</th>
                <th className="p-3">Total</th>
              </tr>
            </thead>
            <tbody>
              {(orders as Order[]).map((order) => (
                <tr key={order.id} className="border-b border-border">
                  <td className="p-3">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-bold hover:text-accent"
                    >
                      #{order.id.slice(0, 8)}
                    </Link>
                  </td>
                  <td className="p-3">
                    {new Date(order.created_at).toLocaleDateString("en-NG")}
                  </td>
                  <td className="p-3 capitalize">{order.status}</td>
                  <td className="p-3 font-bold text-accent">
                    {formatNaira(order.total_kobo)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="py-12 text-center text-muted">No orders yet.</p>
      )}
    </div>
  );
}
