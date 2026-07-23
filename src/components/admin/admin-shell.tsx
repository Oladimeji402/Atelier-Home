"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  PlusSquare,
  Settings,
  ShoppingBag,
  Store,
  Tags,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { adminNav } from "@/lib/admin-nav";

const icons = {
  LayoutDashboard,
  BarChart3,
  Package,
  PlusSquare,
  Tags,
  ShoppingBag,
  Users,
  Mail,
  Settings,
  Store,
} as const;

type Props = {
  userEmail: string;
  userName: string;
  children: React.ReactNode;
};

export function AdminShell({ userEmail, userName, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const activeGroup = useMemo(() => {
    for (const group of adminNav) {
      if (
        group.items.some((item) =>
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href)
        )
      ) {
        return group.id;
      }
    }
    return "overview";
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    setCollapsed((prev) => ({ ...prev, [activeGroup]: false }));
  }, [activeGroup]);

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Signed out of admin");
    router.push("/admin/login");
    router.refresh();
  }

  const pageTitle = useMemo(() => {
    for (const group of adminNav) {
      for (const item of group.items) {
        if (item.href === "/admin" && pathname === "/admin") return item.label;
        if (item.href !== "/admin" && pathname.startsWith(item.href)) {
          return item.label;
        }
      }
    }
    return "Admin";
  }, [pathname]);

  const sidebar = (
    <aside className="flex h-full w-[260px] flex-col bg-[#12151a] text-[#c8ced6]">
      <div className="border-b border-white/8 px-5 py-5">
        <Link href="/admin" className="block">
          <p className="text-[10px] font-semibold tracking-[0.22em] text-[#e34444] uppercase">
            Atelier Home
          </p>
          <p className="mt-1 text-base font-semibold tracking-wide text-white">
            Operations
          </p>
        </Link>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {adminNav.map((group) => {
          const isOpen = collapsed[group.id] !== true;
          return (
            <div key={group.id}>
              <button
                type="button"
                onClick={() =>
                  setCollapsed((c) => ({ ...c, [group.id]: !c[group.id] }))
                }
                className="mb-1 flex w-full items-center justify-between px-2 text-[10px] font-semibold tracking-[0.16em] text-[#6b7380] uppercase"
              >
                {group.label}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    isOpen ? "rotate-0" : "-rotate-90"
                  }`}
                />
              </button>
              {isOpen && (
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = icons[item.icon];
                    const active =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname === item.href ||
                          (item.href !== "/admin/products/new" &&
                            pathname.startsWith(item.href) &&
                            !(
                              item.href === "/admin/products" &&
                              pathname.startsWith("/admin/products/new")
                            ));
                    return (
                      <li key={item.href + item.label}>
                        <Link
                          href={item.href}
                          className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors ${
                            active
                              ? "bg-[#e34444] font-medium text-white"
                              : "hover:bg-white/6 hover:text-white"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0 opacity-90" />
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/8 p-4">
        <div className="mb-3 truncate">
          <p className="truncate text-sm font-medium text-white">
            {userName || "Administrator"}
          </p>
          <p className="truncate text-xs text-[#6b7380]">{userEmail}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-white/10 px-3 py-2 text-xs font-medium text-[#c8ced6] transition-colors hover:border-[#e34444]/40 hover:bg-[#e34444]/10 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-[#eef0f3] text-[#1c2128]">
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-[260px]">
        {sidebar}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 shadow-2xl">{sidebar}</div>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#dde1e6] bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-md border border-[#dde1e6] p-2 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.14em] text-[#8a93a0] uppercase">
                Control centre
              </p>
              <h1 className="text-sm font-semibold text-[#12151a] sm:text-base">
                {pageTitle}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-[#12151a] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white uppercase sm:inline">
              Live
            </span>
            <Link
              href="/"
              className="rounded-md border border-[#dde1e6] px-3 py-1.5 text-xs font-medium text-[#4a5562] transition-colors hover:border-[#e34444] hover:text-[#e34444]"
            >
              Storefront
            </Link>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
