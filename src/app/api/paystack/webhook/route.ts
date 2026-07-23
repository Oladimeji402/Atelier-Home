import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

export async function POST(request: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secret) {
    return NextResponse.json({ error: "Missing Paystack secret" }, { status: 500 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature") || "";
  const hash = crypto.createHmac("sha512", secret).update(rawBody).digest("hex");

  if (hash !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);

  if (event.event === "charge.success") {
    const reference = event.data?.reference as string;
    const supabase = serviceKey
      ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey)
      : null;

    if (supabase && reference) {
      const { data: order } = await supabase
        .from("orders")
        .select("id, status")
        .eq("paystack_reference", reference)
        .single();

      if (order && order.status === "pending") {
        await supabase
          .from("orders")
          .update({ status: "paid" })
          .eq("id", order.id);

        const { data: items } = await supabase
          .from("order_items")
          .select("product_id, quantity")
          .eq("order_id", order.id);

        for (const item of items ?? []) {
          if (!item.product_id) continue;
          const { data: product } = await supabase
            .from("products")
            .select("stock")
            .eq("id", item.product_id)
            .single();
          if (product) {
            await supabase
              .from("products")
              .update({
                stock: Math.max(0, product.stock - item.quantity),
              })
              .eq("id", item.product_id);
          }
        }

        await supabase.from("cart_items").delete().eq("user_id", event.data.metadata?.user_id);
      }
    }
  }

  return NextResponse.json({ received: true });
}
