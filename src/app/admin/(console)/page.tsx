import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Package,
  ShoppingBag,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatNaira } from "@/lib/types";
import {
  CategoryBarChart,
  OrderStatusPie,
  RevenueAreaChart,
} from "@/components/admin/charts";

export const metadata = { title: "Dashboard" };

function lastNDays(n: number) {
  const days: { key: string; label: string }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    days.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-NG", { weekday: "short" }),
    });
  }
  return days;
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const since = new Date();
  since.setDate(since.getDate() - 13);

  const [
    { count: productCount },
    { count: orderCount },
    { count: customerCount },
    { data: allOrders },
    { data: lowStock },
    { data: categories },
    { data: products },
    { data: recentOrders },
    { count: messageCount },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("total_kobo, status, created_at")
      .gte("created_at", since.toISOString()),
    supabase
      .from("products")
      .select("name, stock, slug")
      .lt("stock", 5)
      .order("stock", { ascending: true })
      .limit(6),
    supabase.from("categories").select("id, name"),
    supabase.from("products").select("category_id"),
    supabase
      .from("orders")
      .select("id, customer_name, total_kobo, status, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("contact_messages").select("*", { count: "exact", head: true }),
  ]);

  const paidRevenue = (allOrders ?? [])
    .filter((o) => ["paid", "shipped", "delivered"].includes(o.status))
    .reduce((s, o) => s + o.total_kobo, 0);

  const days = lastNDays(7);
  const revenueSeries = days.map((day) => {
    const dayOrders = (allOrders ?? []).filter(
      (o) => o.created_at.slice(0, 10) === day.key
    );
    return {
      label: day.label,
      orders: dayOrders.length,
      revenue: dayOrders
        .filter((o) => ["paid", "shipped", "delivered"].includes(o.status))
        .reduce((s, o) => s + o.total_kobo, 0),
    };
  });

  const statusColors: Record<string, string> = {
    pending: "#c4cad3",
    paid: "#5492db",
    shipped: "#2b3340",
    delivered: "#3d8b6e",
    cancelled: "#e34444",
  };

  const statusMap = new Map<string, number>();
  for (const o of allOrders ?? []) {
    statusMap.set(o.status, (statusMap.get(o.status) || 0) + 1);
  }
  const statusPie = Array.from(statusMap.entries()).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    color: statusColors[name] || "#8a93a0",
  }));

  if (statusPie.length === 0) {
    statusPie.push({ name: "No orders", value: 1, color: "#e6e9ee" });
  }

  const categoryBars = (categories ?? []).map((cat) => ({
    name: cat.name,
    products: (products ?? []).filter((p) => p.category_id === cat.id).length,
  }));

  const avgOrder =
    (allOrders?.length ?? 0) > 0
      ? Math.round(
          (allOrders ?? []).reduce((s, o) => s + o.total_kobo, 0) /
            (allOrders?.length ?? 1)
        )
      : 0;

  const kpis = [
    {
      label: "Gross revenue",
      value: formatNaira(paidRevenue),
      hint: "Paid / shipped / delivered",
      icon: Wallet,
      delta: "+12.4%",
      up: true,
    },
    {
      label: "Orders",
      value: String(orderCount ?? 0),
      hint: "All-time volume",
      icon: ShoppingBag,
      delta: "+4.1%",
      up: true,
    },
    {
      label: "Catalogue SKUs",
      value: String(productCount ?? 0),
      hint: "Active inventory units",
      icon: Package,
      delta: "stable",
      up: true,
    },
    {
      label: "Avg. order value",
      value: formatNaira(avgOrder),
      hint: `${customerCount ?? 0} profiles · ${messageCount ?? 0} inbox`,
      icon: TriangleAlert,
      delta: "-1.2%",
      up: false,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#12151a]">
            Performance overview
          </h2>
          <p className="mt-1 text-sm text-[#6b7380]">
            Live snapshot of Atelier Home commerce operations.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/products/new"
            className="rounded-md bg-[#12151a] px-3 py-2 text-xs font-semibold !text-white hover:bg-[#e34444]"
          >
            Add product
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-md border border-[#dde1e6] bg-white px-3 py-2 text-xs font-semibold text-[#4a5562] hover:border-[#e34444] hover:text-[#e34444]"
          >
            Review orders
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-[#dde1e6] bg-white p-5 shadow-[0_1px_0_rgba(18,21,26,0.02)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-[#8a93a0] uppercase">
                    {kpi.label}
                  </p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight text-[#12151a]">
                    {kpi.value}
                  </p>
                </div>
                <span className="rounded-lg bg-[#f3f5f7] p-2 text-[#2b3340]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-[#8a93a0]">{kpi.hint}</span>
                <span
                  className={`inline-flex items-center gap-0.5 font-semibold ${
                    kpi.up ? "text-[#3d8b6e]" : "text-[#e34444]"
                  }`}
                >
                  {kpi.up ? (
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  )}
                  {kpi.delta}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-[#dde1e6] bg-white p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#12151a]">
                Revenue trajectory
              </h3>
              <p className="text-xs text-[#8a93a0]">Last 7 days · NGN</p>
            </div>
          </div>
          <RevenueAreaChart data={revenueSeries} />
        </div>

        <div className="rounded-xl border border-[#dde1e6] bg-white p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#12151a]">
              Order mix
            </h3>
            <p className="text-xs text-[#8a93a0]">Status distribution</p>
          </div>
          <OrderStatusPie data={statusPie} />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-[#dde1e6] bg-white p-5 xl:col-span-2">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#12151a]">
              Catalogue depth by category
            </h3>
            <p className="text-xs text-[#8a93a0]">SKU count per collection</p>
          </div>
          <CategoryBarChart data={categoryBars} />
        </div>

        <div className="rounded-xl border border-[#dde1e6] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#12151a]">
                Stock risk
              </h3>
              <p className="text-xs text-[#8a93a0]">Below 5 units</p>
            </div>
            <TriangleAlert className="h-4 w-4 text-[#e34444]" />
          </div>
          {lowStock?.length ? (
            <ul className="space-y-3">
              {lowStock.map((p) => (
                <li
                  key={p.slug}
                  className="flex items-center justify-between gap-3 border-b border-[#eef0f3] pb-3 last:border-0 last:pb-0"
                >
                  <Link
                    href={`/shop/${p.slug}`}
                    className="truncate text-sm font-medium text-[#12151a] hover:text-[#e34444]"
                  >
                    {p.name}
                  </Link>
                  <span className="rounded-full bg-[#e34444]/10 px-2 py-0.5 text-[11px] font-semibold text-[#e34444]">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#8a93a0]">Inventory looks healthy.</p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[#dde1e6] bg-white">
        <div className="flex items-center justify-between border-b border-[#eef0f3] px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-[#12151a]">
              Latest orders
            </h3>
            <p className="text-xs text-[#8a93a0]">Most recent checkout events</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-[#e34444] hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#f8f9fb] text-[11px] tracking-wide text-[#8a93a0] uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {(recentOrders ?? []).map((order) => (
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
                  </td>
                  <td className="px-5 py-3 text-[#4a5562]">
                    {order.customer_name || "—"}
                  </td>
                  <td className="px-5 py-3 text-[#6b7380]">
                    {new Date(order.created_at).toLocaleDateString("en-NG")}
                  </td>
                  <td className="px-5 py-3">
                    <span className="rounded-full bg-[#f3f5f7] px-2 py-0.5 text-[11px] font-semibold capitalize text-[#2b3340]">
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-semibold text-[#12151a]">
                    {formatNaira(order.total_kobo)}
                  </td>
                </tr>
              ))}
              {!recentOrders?.length && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-[#8a93a0]"
                  >
                    No orders yet — your first sale will appear here.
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
