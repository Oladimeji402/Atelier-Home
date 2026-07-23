import { createClient } from "@/lib/supabase/server";
import { formatNaira } from "@/lib/types";
import {
  CategoryBarChart,
  OrderStatusPie,
  RevenueAreaChart,
} from "@/components/admin/charts";

export const metadata = { title: "Analytics" };

function lastNDays(n: number) {
  const days: { key: string; label: string }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    days.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-NG", {
        month: "short",
        day: "numeric",
      }),
    });
  }
  return days;
}

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const since = new Date();
  since.setDate(since.getDate() - 29);

  const [{ data: orders }, { data: categories }, { data: products }] =
    await Promise.all([
      supabase
        .from("orders")
        .select("total_kobo, status, created_at")
        .gte("created_at", since.toISOString()),
      supabase.from("categories").select("id, name"),
      supabase.from("products").select("category_id, price_kobo, stock"),
    ]);

  const days = lastNDays(14);
  const revenueSeries = days.map((day) => {
    const dayOrders = (orders ?? []).filter(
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
  for (const o of orders ?? []) {
    statusMap.set(o.status, (statusMap.get(o.status) || 0) + 1);
  }
  const statusPie = Array.from(statusMap.entries()).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    color: statusColors[name] || "#8a93a0",
  }));
  if (!statusPie.length) {
    statusPie.push({ name: "No data", value: 1, color: "#e6e9ee" });
  }

  const categoryBars = (categories ?? []).map((cat) => ({
    name: cat.name,
    products: (products ?? []).filter((p) => p.category_id === cat.id).length,
  }));

  const inventoryValue = (products ?? []).reduce(
    (s, p) => s + p.price_kobo * p.stock,
    0
  );
  const conversionProxy =
    (orders?.length ?? 0) > 0
      ? Math.min(100, Math.round(((orders?.length ?? 0) / 50) * 100))
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#12151a]">
          Analytics desk
        </h2>
        <p className="mt-1 text-sm text-[#6b7380]">
          Deeper read on revenue, mix, and catalogue composition.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "14-day revenue",
            value: formatNaira(
              revenueSeries.reduce((s, d) => s + d.revenue, 0)
            ),
          },
          {
            label: "Inventory book value",
            value: formatNaira(inventoryValue),
          },
          {
            label: "Activity index",
            value: `${conversionProxy}%`,
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-[#dde1e6] bg-white p-5"
          >
            <p className="text-[11px] font-semibold tracking-wide text-[#8a93a0] uppercase">
              {card.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-[#12151a]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-[#dde1e6] bg-white p-5 xl:col-span-2">
          <h3 className="mb-1 text-sm font-semibold">Revenue · 14 days</h3>
          <p className="mb-4 text-xs text-[#8a93a0]">Paid pipeline only</p>
          <RevenueAreaChart data={revenueSeries} />
        </div>
        <div className="rounded-xl border border-[#dde1e6] bg-white p-5">
          <h3 className="mb-1 text-sm font-semibold">Status mix</h3>
          <p className="mb-4 text-xs text-[#8a93a0]">Last 30 days</p>
          <OrderStatusPie data={statusPie} />
        </div>
      </div>

      <div className="rounded-xl border border-[#dde1e6] bg-white p-5">
        <h3 className="mb-1 text-sm font-semibold">Category concentration</h3>
        <p className="mb-4 text-xs text-[#8a93a0]">How deep each aisle runs</p>
        <CategoryBarChart data={categoryBars} />
      </div>
    </div>
  );
}
