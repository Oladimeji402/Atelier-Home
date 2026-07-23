import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Customers" };

export default async function CustomersPage() {
  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, created_at")
    .order("created_at", { ascending: false });

  const { data: orders } = await supabase
    .from("orders")
    .select("user_id, total_kobo, customer_email");

  const spendByUser = new Map<string, number>();
  const emailByUser = new Map<string, string>();
  for (const o of orders ?? []) {
    spendByUser.set(
      o.user_id,
      (spendByUser.get(o.user_id) || 0) + o.total_kobo
    );
    if (o.customer_email) emailByUser.set(o.user_id, o.customer_email);
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#12151a]">
          Customers
        </h2>
        <p className="mt-1 text-sm text-[#6b7380]">
          Registered profiles and lifetime order spend.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#dde1e6] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-[#f8f9fb] text-[11px] tracking-wide text-[#8a93a0] uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
                <th className="px-5 py-3 font-semibold">Lifetime spend</th>
              </tr>
            </thead>
            <tbody>
              {(profiles ?? []).map((p) => (
                <tr
                  key={p.id}
                  className="border-t border-[#eef0f3] hover:bg-[#fafbfc]"
                >
                  <td className="px-5 py-3">
                    <p className="font-semibold text-[#12151a]">
                      {p.full_name || "Unnamed"}
                    </p>
                    <p className="text-xs text-[#8a93a0]">
                      {emailByUser.get(p.id) || p.phone || p.id.slice(0, 8)}
                    </p>
                  </td>
                  <td className="px-5 py-3 capitalize text-[#4a5562]">
                    {p.role}
                  </td>
                  <td className="px-5 py-3 text-[#6b7380]">
                    {new Date(p.created_at).toLocaleDateString("en-NG")}
                  </td>
                  <td className="px-5 py-3 font-semibold">
                    {new Intl.NumberFormat("en-NG", {
                      style: "currency",
                      currency: "NGN",
                      maximumFractionDigits: 0,
                    }).format((spendByUser.get(p.id) || 0) / 100)}
                  </td>
                </tr>
              ))}
              {!profiles?.length && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-[#8a93a0]"
                  >
                    No customers yet.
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
