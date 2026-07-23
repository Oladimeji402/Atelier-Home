"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  Gift,
  Menu,
  Search,
  ShoppingCart,
  Truck,
  User,
  X,
  Percent,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/components/cart-provider";
import { formatNaira } from "@/lib/types";
import type { Category } from "@/lib/types";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Furniture" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const { count, subtotalKobo, items, guestItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [furnitureOpen, setFurnitureOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setCartOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  const miniLines =
    items.length > 0
      ? items.slice(0, 3).map((i) => ({
          id: i.product_id,
          name: i.products?.name ?? "Item",
          qty: i.quantity,
          price: i.products?.price_kobo ?? 0,
        }))
      : guestItems.slice(0, 3).map((g) => ({
          id: g.product.id,
          name: g.product.name,
          qty: g.quantity,
          price: g.product.price_kobo,
        }));

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <header className="w-full border-b border-border bg-white">
      {/* Top bar */}
      <div className="border-b border-border">
        <div className="container-simen flex items-center justify-between py-2 text-xs text-muted">
          <p className="hidden sm:block">Welcome to Atelier Home</p>
          <div className="ml-auto flex items-center gap-4">
            <span className="font-bold text-foreground">NGN ₦</span>
            <div className="relative">
              <button
                type="button"
                className="flex items-center gap-1 hover:text-accent"
                onClick={() => setAccountOpen((v) => !v)}
              >
                <User className="h-3.5 w-3.5" />
                <span>My account</span>
                <ChevronDown className="h-3 w-3" />
              </button>
              {accountOpen && (
                <div className="absolute right-0 z-50 mt-2 min-w-[160px] border border-border bg-white py-2 shadow-sm">
                  {email ? (
                    <>
                      <Link
                        href="/account"
                        className="block px-4 py-1.5 hover:text-accent"
                      >
                        My Account
                      </Link>
                      <Link
                        href="/orders"
                        className="block px-4 py-1.5 hover:text-accent"
                      >
                        Orders
                      </Link>
                      <Link
                        href="/checkout"
                        className="block px-4 py-1.5 hover:text-accent"
                      >
                        Checkout
                      </Link>
                      <button
                        type="button"
                        onClick={logout}
                        className="block w-full px-4 py-1.5 text-left hover:text-accent"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="block px-4 py-1.5 hover:text-accent"
                      >
                        Login
                      </Link>
                      <Link
                        href="/signup"
                        className="block px-4 py-1.5 hover:text-accent"
                      >
                        Sign up
                      </Link>
                      <Link
                        href="/checkout"
                        className="block px-4 py-1.5 hover:text-accent"
                      >
                        Checkout
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Logo + policy */}
      <div className="container-simen py-5">
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="text-center md:text-left">
            <span className="block text-2xl font-bold tracking-[0.12em] text-foreground uppercase sm:text-3xl">
              Atelier Home
            </span>
            <span className="mt-1 block text-[10px] tracking-[0.25em] text-muted uppercase">
              Furniture &amp; Decor
            </span>
          </Link>

          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3 md:max-w-3xl">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide">
                  Free delivery nationwide
                </p>
                <p className="text-xs text-muted">On orders over ₦100,000</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Percent className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide">
                  Up to 20% off
                </p>
                <p className="text-xs text-muted">Selected cosy layers</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Gift className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide">
                  Buy 1 get 1 free
                </p>
                <p className="text-xs text-muted">On selected décor pieces</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu bar */}
      <div className="bg-menu text-white">
        <div className="container-simen flex items-center justify-between gap-4">
          <button
            type="button"
            className="py-3 lg:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <nav
            className={`${
              menuOpen ? "flex" : "hidden"
            } absolute left-0 right-0 top-[auto] z-40 flex-col border-b border-white/10 bg-menu lg:static lg:flex lg:flex-1 lg:flex-row lg:items-center lg:border-0`}
          >
            {navLinks.map((link) =>
              link.href === "/shop" ? (
                <div
                  key={link.href}
                  className="relative"
                  onMouseEnter={() => setFurnitureOpen(true)}
                  onMouseLeave={() => setFurnitureOpen(false)}
                >
                  <Link
                    href="/shop"
                    className={`block px-4 py-3 text-sm font-bold uppercase tracking-wide hover:bg-white/10 ${
                      pathname.startsWith("/shop") ? "bg-white/10" : ""
                    }`}
                  >
                    {link.label}
                  </Link>
                  {furnitureOpen && categories.length > 0 && (
                    <div className="absolute left-0 z-50 min-w-[220px] border border-border bg-white py-3 text-foreground shadow-md">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/shop?category=${cat.slug}`}
                          className="block px-4 py-1.5 text-sm hover:text-accent"
                        >
                          {cat.name}
                        </Link>
                      ))}
                      <Link
                        href="/shop"
                        className="mt-1 block border-t border-border px-4 pt-2 text-sm font-bold text-accent"
                      >
                        View all
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block px-4 py-3 text-sm font-bold uppercase tracking-wide hover:bg-white/10 ${
                    pathname === link.href ? "bg-white/10" : ""
                  }`}
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>

          <form
            action="/shop"
            className="hidden flex-1 items-center md:flex md:max-w-xs"
          >
            <div className="flex w-full overflow-hidden border border-white/20">
              <input
                name="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-white/50"
              />
              <button type="submit" className="px-3 text-white" aria-label="Search">
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="relative py-3">
            <button
              type="button"
              className="relative flex items-center gap-2 text-sm"
              onClick={() => setCartOpen((v) => !v)}
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="hidden sm:inline">Cart</span>
              {count > 0 && (
                <span className="absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold">
                  {count}
                </span>
              )}
            </button>
            {cartOpen && (
              <div className="absolute right-0 z-50 mt-2 w-72 border border-border bg-white p-4 text-foreground shadow-md">
                {miniLines.length === 0 ? (
                  <p className="text-sm text-muted">Your cart is empty.</p>
                ) : (
                  <ul className="space-y-3">
                    {miniLines.map((line) => (
                      <li key={line.id} className="flex justify-between gap-2 text-sm">
                        <span className="line-clamp-1">
                          {line.name} × {line.qty}
                        </span>
                        <span className="shrink-0 font-bold text-accent">
                          {formatNaira(line.price * line.qty)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-sm">
                  <span>Subtotal</span>
                  <span className="font-bold text-accent">
                    {formatNaira(subtotalKobo)}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link href="/cart" className="btn-outline flex-1 text-center text-[11px]">
                    Cart
                  </Link>
                  <Link href="/checkout" className="btn-accent flex-1 text-center text-[11px]">
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
