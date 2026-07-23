"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/components/cart-provider";
import { useClickOutside } from "@/hooks/use-click-outside";
import { formatNaira } from "@/lib/types";
import type { Category } from "@/lib/types";

const EASE = [0.16, 1, 0.3, 1] as const;
const dropdownMotion = {
  initial: { opacity: 0, y: -8, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -8, scale: 0.97 },
  transition: { duration: 0.2, ease: EASE },
};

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
  const [scrolled, setScrolled] = useState(false);

  const furnitureRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);

  useClickOutside(furnitureRef, () => setFurnitureOpen(false), furnitureOpen);
  useClickOutside(accountRef, () => setAccountOpen(false), accountOpen);
  useClickOutside(cartRef, () => setCartOpen(false), cartOpen);

  useLenis(({ scroll }) => {
    setScrolled(scroll > 24);
  });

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
    <header
      className={`sticky top-0 z-30 w-full border-b transition-all duration-300 ${
        scrolled
          ? "border-border bg-background/85 shadow-[0_1px_0_0_rgba(0,0,0,0.02),0_8px_24px_-16px_rgba(36,32,27,0.25)] backdrop-blur-md"
          : "border-transparent bg-background/95 backdrop-blur-sm"
      }`}
    >
      <div
        className={`container flex items-center gap-4 transition-all duration-300 ${
          scrolled ? "py-3" : "py-4"
        }`}
      >
        <button
          type="button"
          className="lg:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Link href="/" className="mr-auto lg:mr-0">
          <span className="font-display block text-xl leading-none tracking-tight text-foreground sm:text-2xl">
            Atelier Home
          </span>
          <span className="mt-0.5 block text-[10px] tracking-[0.2em] text-muted uppercase">
            Furniture &amp; Decor
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-8 lg:flex">
          {navLinks.map((link) =>
            link.href === "/shop" ? (
              <div
                key={link.href}
                ref={furnitureRef}
                className="relative"
                onMouseEnter={() => setFurnitureOpen(true)}
                onMouseLeave={() => setFurnitureOpen(false)}
              >
                <Link
                  href="/shop"
                  onClick={() => setFurnitureOpen(false)}
                  className={`flex items-center gap-1 py-2 text-sm font-medium transition-colors hover:text-accent ${
                    pathname.startsWith("/shop") ? "text-accent" : "text-foreground"
                  }`}
                >
                  {link.label}
                  <motion.span
                    animate={{ rotate: furnitureOpen ? 180 : 0 }}
                    transition={{ duration: 0.25, ease: EASE }}
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </motion.span>
                </Link>
                <AnimatePresence>
                  {furnitureOpen && categories.length > 0 && (
                    <motion.div
                      {...dropdownMotion}
                      className="absolute left-1/2 z-50 min-w-[220px] origin-top -translate-x-1/2 rounded-xl border border-border bg-white p-2 shadow-lg"
                    >
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/shop?category=${cat.slug}`}
                          onClick={() => setFurnitureOpen(false)}
                          className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface hover:text-accent"
                        >
                          {cat.name}
                        </Link>
                      ))}
                      <Link
                        href="/shop"
                        onClick={() => setFurnitureOpen(false)}
                        className="mt-1 block rounded-lg px-3 py-2 text-sm font-medium text-accent hover:bg-surface"
                      >
                        View all
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={`py-2 text-sm font-medium transition-colors hover:text-accent ${
                  pathname === link.href ? "text-accent" : "text-foreground"
                }`}
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        <form
          action="/shop"
          className="hidden items-center md:flex md:max-w-[200px]"
        >
          <div className="flex w-full items-center overflow-hidden rounded-full border border-border bg-white px-3">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
            <input
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="w-full bg-transparent px-2 py-2 text-sm text-foreground outline-none placeholder:text-muted"
            />
          </div>
        </form>

        <div className="relative" ref={accountRef}>
          <button
            type="button"
            className={`flex items-center gap-1 rounded-full p-2 text-foreground transition-colors ${
              accountOpen ? "bg-surface" : "hover:bg-surface"
            }`}
            onClick={() => setAccountOpen((v) => !v)}
            aria-label="Account menu"
          >
            <User className="h-5 w-5" />
          </button>
          <AnimatePresence>
            {accountOpen && (
              <motion.div
                {...dropdownMotion}
                className="absolute right-0 z-50 mt-2 min-w-[180px] origin-top-right rounded-xl border border-border bg-white p-2 shadow-lg"
              >
                {email ? (
                  <>
                    <Link
                      href="/account"
                      className="block rounded-lg px-3 py-2 text-sm hover:bg-surface hover:text-accent"
                    >
                      My Account
                    </Link>
                    <Link
                      href="/orders"
                      className="block rounded-lg px-3 py-2 text-sm hover:bg-surface hover:text-accent"
                    >
                      Orders
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-surface hover:text-accent"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="block rounded-lg px-3 py-2 text-sm hover:bg-surface hover:text-accent"
                    >
                      Login
                    </Link>
                    <Link
                      href="/signup"
                      className="block rounded-lg px-3 py-2 text-sm hover:bg-surface hover:text-accent"
                    >
                      Sign up
                    </Link>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative" ref={cartRef}>
          <button
            type="button"
            className={`relative flex items-center gap-1 rounded-full p-2 text-foreground transition-colors ${
              cartOpen ? "bg-surface" : "hover:bg-surface"
            }`}
            onClick={() => setCartOpen((v) => !v)}
            aria-label="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <AnimatePresence>
            {cartOpen && (
              <motion.div
                {...dropdownMotion}
                className="absolute right-0 z-50 mt-2 w-72 origin-top-right rounded-xl border border-border bg-white p-4 shadow-lg"
              >
                {miniLines.length === 0 ? (
                  <p className="text-sm text-muted">Your cart is empty.</p>
                ) : (
                  <ul className="space-y-3">
                    {miniLines.map((line) => (
                      <li key={line.id} className="flex justify-between gap-2 text-sm">
                        <span className="line-clamp-1">
                          {line.name} × {line.qty}
                        </span>
                        <span className="shrink-0 font-medium">
                          {formatNaira(line.price * line.qty)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-sm">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-semibold">
                    {formatNaira(subtotalKobo)}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link href="/cart" className="btn-outline flex-1 text-center text-xs">
                    Cart
                  </Link>
                  <Link href="/checkout" className="btn-accent flex-1 text-center text-xs">
                    Checkout
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden border-t border-border bg-background lg:hidden"
          >
            <div className="container flex flex-col py-2">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.04, ease: EASE }}
                >
                  <Link
                    href={link.href}
                    className={`block rounded-lg px-2 py-2.5 text-sm font-medium ${
                      pathname === link.href ? "text-accent" : "text-foreground"
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
