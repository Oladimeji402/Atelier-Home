import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { AppToaster } from "@/components/app-toaster";
import { StoreShell } from "@/components/store-shell";
import { SmoothScrollProvider } from "@/components/smooth-scroll-provider";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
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
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full`}>
      <body
        className="flex min-h-full flex-col font-sans antialiased"
        suppressHydrationWarning
      >
        <SmoothScrollProvider>
          <CartProvider>
            <StoreShell categories={(categories as Category[]) ?? []}>
              {children}
            </StoreShell>
            <AppToaster />
          </CartProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
