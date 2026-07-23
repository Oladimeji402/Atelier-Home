// When true, checkout skips Paystack and creates a local demo order.
export const isDemoPayments =
  process.env.NEXT_PUBLIC_DEMO_PAYMENTS !== "false";
