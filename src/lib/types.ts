export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: "customer" | "admin";
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_kobo: number;
  compare_at_price_kobo: number | null;
  category_id: string | null;
  stock: number;
  is_featured: boolean;
  is_active: boolean;
  is_new: boolean;
  is_sale: boolean;
  image_url: string | null;
  gallery: string[];
  categories?: Category | null;
};

export type CartItem = {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  products?: Product | null;
};

export type Order = {
  id: string;
  user_id: string;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  total_kobo: number;
  paystack_reference: string | null;
  shipping_address: Record<string, string>;
  customer_email: string | null;
  customer_name: string | null;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price_kobo: number;
};

export function formatNaira(kobo: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(kobo / 100);
}
