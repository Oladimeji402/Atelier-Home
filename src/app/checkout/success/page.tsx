import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatNaira } from "@/lib/types";

type Props = {
  searchParams: Promise<{ reference?: string; demo?: string }>;
};

export const metadata = { title: "Order confirmed" };

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const { reference, demo } = await searchParams;
  const isDemo = demo === "1" || Boolean(reference?.startsWith("DEMO-"));

  let verified = false;
  let amount = 0;
  let orderId: string | null = null;

  const supabase = await createClient();

  if (isDemo && reference) {
    const { data: order } = await supabase
      .from("orders")
      .select("id, total_kobo")
      .eq("paystack_reference", reference)
      .single();
    if (order) {
      orderId = order.id;
      amount = order.total_kobo;
    }
  } else if (reference && process.env.PAYSTACK_SECRET_KEY) {
    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
        cache: "no-store",
      }
    );
    const data = await res.json();
    if (data.status && data.data?.status === "success") {
      verified = true;
      amount = data.data.amount;

      const { data: order } = await supabase
        .from("orders")
        .select("id, status")
        .eq("paystack_reference", reference)
        .single();

      if (order) {
        orderId = order.id;
        if (order.status === "pending") {
          await supabase
            .from("orders")
            .update({ status: "paid" })
            .eq("id", order.id);
        }
      }
    }
  } else if (reference) {
    const { data: order } = await supabase
      .from("orders")
      .select("id, total_kobo")
      .eq("paystack_reference", reference)
      .single();
    if (order) {
      orderId = order.id;
      amount = order.total_kobo;
    }
  }

  return (
    <div className="container-simen py-16 text-center">
      <h1 className="section-title">
        {isDemo
          ? "Demo order placed"
          : verified
            ? "Payment successful"
            : "Thank you"}
      </h1>
      <div className="section-title-rule" />

      {isDemo ? (
        <div className="mx-auto max-w-lg space-y-3 text-sm text-muted">
          <p className="font-bold text-accent">No payment was taken.</p>
          <p>
            This is a portfolio demo of Atelier Home. Your order was saved so
            you can explore order history and the admin console
            {amount ? ` (${formatNaira(amount)})` : ""}
            {reference ? ` · ref ${reference}` : ""}.
          </p>
        </div>
      ) : verified ? (
        <p className="text-muted">
          We received {formatNaira(amount)}
          {reference ? ` (ref ${reference})` : ""}.
        </p>
      ) : (
        <p className="text-muted">
          If you completed payment, your order will update shortly
          {reference ? ` for reference ${reference}` : ""}.
        </p>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {orderId && (
          <Link href={`/orders/${orderId}`} className="btn-accent">
            View order
          </Link>
        )}
        <Link href="/shop" className="btn-outline">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
