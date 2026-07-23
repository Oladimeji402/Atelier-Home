import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isDemoPayments } from "@/lib/demo";

type BodyItem = {
  product_id: string;
  name: string;
  price_kobo: number;
  quantity: number;
};

export async function POST(request: Request) {
  if (isDemoPayments) {
    return NextResponse.json(
      {
        error:
          "Live Paystack is disabled in demo mode. Set NEXT_PUBLIC_DEMO_PAYMENTS=false to enable real payments.",
      },
      { status: 403 }
    );
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return NextResponse.json(
      { error: "Paystack secret key is not configured" },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const {
    email,
    amount_kobo,
    shipping_address,
    customer_name,
    items,
  }: {
    email: string;
    amount_kobo: number;
    shipping_address: Record<string, string>;
    customer_name: string;
    items: BodyItem[];
  } = body;

  if (!email || !amount_kobo || !items?.length) {
    return NextResponse.json({ error: "Invalid checkout payload" }, { status: 400 });
  }

  const reference = `AH-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      status: "pending",
      total_kobo: amount_kobo,
      paystack_reference: reference,
      shipping_address,
      customer_email: email,
      customer_name,
    })
    .select("id")
    .single();

  if (orderError || !order) {
    return NextResponse.json(
      { error: orderError?.message || "Could not create order" },
      { status: 500 }
    );
  }

  const orderItems = items.map((item) => ({
    order_id: order.id,
    product_id: item.product_id,
    product_name: item.name,
    quantity: item.quantity,
    unit_price_kobo: item.price_kobo,
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItems);

  if (itemsError) {
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  const paystackRes = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: amount_kobo,
        currency: "NGN",
        reference,
        callback_url: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/success?reference=${reference}`,
        metadata: {
          order_id: order.id,
          user_id: user.id,
        },
      }),
    }
  );

  const paystackData = await paystackRes.json();
  if (!paystackRes.ok || !paystackData.status) {
    return NextResponse.json(
      { error: paystackData.message || "Paystack initialize failed" },
      { status: 502 }
    );
  }

  return NextResponse.json({
    reference,
    authorization_url: paystackData.data.authorization_url,
    access_code: paystackData.data.access_code,
    order_id: order.id,
  });
}
