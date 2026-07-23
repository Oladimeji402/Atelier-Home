"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import type { CartItem, Product } from "@/lib/types";

type GuestLine = { product: Product; quantity: number };

type CartContextValue = {
  items: CartItem[];
  guestItems: GuestLine[];
  count: number;
  subtotalKobo: number;
  loading: boolean;
  refresh: () => Promise<void>;
  addItem: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearLocal: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const GUEST_KEY = "atelier-guest-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [items, setItems] = useState<CartItem[]>([]);
  const [guestItems, setGuestItems] = useState<GuestLine[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadGuest = useCallback(() => {
    try {
      const raw = localStorage.getItem(GUEST_KEY);
      if (!raw) {
        setGuestItems([]);
        return;
      }
      setGuestItems(JSON.parse(raw) as GuestLine[]);
    } catch {
      setGuestItems([]);
    }
  }, []);

  const saveGuest = useCallback((next: GuestLine[]) => {
    setGuestItems(next);
    localStorage.setItem(GUEST_KEY, JSON.stringify(next));
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);

    if (!user) {
      loadGuest();
      setItems([]);
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from("cart_items")
      .select("*, products(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    setItems((data as CartItem[]) ?? []);
    setLoading(false);
  }, [supabase, loadGuest]);

  useEffect(() => {
    refresh();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      refresh();
    });
    return () => subscription.unsubscribe();
  }, [refresh, supabase]);

  const addItem = useCallback(
    async (product: Product, quantity = 1) => {
      if (!userId) {
        const existing = guestItems.find((g) => g.product.id === product.id);
        if (existing) {
          saveGuest(
            guestItems.map((g) =>
              g.product.id === product.id
                ? { ...g, quantity: g.quantity + quantity }
                : g
            )
          );
        } else {
          saveGuest([...guestItems, { product, quantity }]);
        }
        return;
      }

      const existing = items.find((i) => i.product_id === product.id);
      if (existing) {
        await supabase
          .from("cart_items")
          .update({ quantity: existing.quantity + quantity })
          .eq("id", existing.id);
      } else {
        await supabase.from("cart_items").insert({
          user_id: userId,
          product_id: product.id,
          quantity,
        });
      }
      await refresh();
    },
    [userId, guestItems, items, saveGuest, supabase, refresh]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (quantity < 1) return;
      if (!userId) {
        saveGuest(
          guestItems.map((g) =>
            g.product.id === productId ? { ...g, quantity } : g
          )
        );
        return;
      }
      await supabase
        .from("cart_items")
        .update({ quantity })
        .eq("user_id", userId)
        .eq("product_id", productId);
      await refresh();
    },
    [userId, guestItems, saveGuest, supabase, refresh]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      if (!userId) {
        saveGuest(guestItems.filter((g) => g.product.id !== productId));
        return;
      }
      await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", userId)
        .eq("product_id", productId);
      await refresh();
    },
    [userId, guestItems, saveGuest, supabase, refresh]
  );

  const clearLocal = useCallback(() => {
    saveGuest([]);
  }, [saveGuest]);

  const count = userId
    ? items.reduce((s, i) => s + i.quantity, 0)
    : guestItems.reduce((s, i) => s + i.quantity, 0);

  const subtotalKobo = userId
    ? items.reduce(
        (s, i) => s + (i.products?.price_kobo ?? 0) * i.quantity,
        0
      )
    : guestItems.reduce((s, i) => s + i.product.price_kobo * i.quantity, 0);

  const value: CartContextValue = {
    items,
    guestItems,
    count,
    subtotalKobo,
    loading,
    refresh,
    addItem,
    updateQuantity,
    removeItem,
    clearLocal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
