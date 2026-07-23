"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { Order } from "@/lib/types";

const statuses: Order["status"][] = [
  "pending",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
];

export function OrderStatusSelect({ order }: { order: Order }) {
  const router = useRouter();

  async function onChange(status: Order["status"]) {
    const supabase = createClient();
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", order.id);
    if (error) {
      toast.error("Could not update order", { description: error.message });
      return;
    }
    toast.success("Order updated", { description: `Status → ${status}` });
    router.refresh();
  }

  return (
    <select
      defaultValue={order.status}
      onChange={(e) => onChange(e.target.value as Order["status"])}
      className="rounded-md border border-[#dde1e6] bg-[#f8f9fb] px-2.5 py-1.5 text-xs font-semibold capitalize outline-none focus:border-[#e34444]"
    >
      {statuses.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
