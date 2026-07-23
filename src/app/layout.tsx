import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { AppToaster } from "@/components/app-toaster";
import { StoreShell } from "@/components/store-shell";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Atelier Home — Furniture & Decor",
    template: "%s | Atelier Home",
  },
  description:
    "Modern furniture and home decor for considered Nigerian homes. Shop sofas, tables, lighting and more — priced in Naira.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <html lang="en" className={`${poppins.variable} h-full`}>
      <body
        className="flex min-h-full flex-col font-sans antialiased"
        suppressHydrationWarning
      >
        <CartProvider>
          <StoreShell categories={(categories as Category[]) ?? []}>
            {children}
          </StoreShell>
          <AppToaster />
        </CartProvider>
      </body>
    </html>
  );
}
