/** Portfolio demo: block real Paystack charges when true. */
export const isDemoPayments =
  process.env.NEXT_PUBLIC_DEMO_PAYMENTS !== "false";
