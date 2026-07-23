import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatNaira, type Order } from "@/lib/types";
import { OrderStatusSelect } from "@/components/admin/order-status-select";

export const metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#12151a]">
          Order operations
        </h2>
        <p className="mt-1 text-sm text-[#6b7380]">
          Fulfilment pipeline · update status as goods move
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#dde1e6] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-[#f8f9fb] text-[11px] tracking-wide text-[#8a93a0] uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Total</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {(orders as Order[] | null)?.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-[#eef0f3] hover:bg-[#fafbfc]"
                >
                  <td className="px-5 py-3">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-semibold text-[#12151a] hover:text-[#e34444]"
                    >
                      #{order.id.slice(0, 8)}
                    </Link>
                    {order.paystack_reference && (
                      <p className="mt-0.5 text-[11px] text-[#8a93a0]">
                        {order.paystack_reference}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="font-medium text-[#12151a]">
                      {order.customer_name || "—"}
                    </div>
                    <div className="text-xs text-[#8a93a0]">
                      {order.customer_email}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[#6b7380]">
                    {new Date(order.created_at).toLocaleString("en-NG")}
                  </td>
                  <td className="px-5 py-3 font-semibold">
                    {formatNaira(order.total_kobo)}
                  </td>
                  <td className="px-5 py-3">
                    <OrderStatusSelect order={order} />
                  </td>
                </tr>
              ))}
              {!orders?.length && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-[#8a93a0]"
                  >
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
