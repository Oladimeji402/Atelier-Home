"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { siteConfig } from "@/lib/site";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin";
  const unauthorized = searchParams.get("error") === "unauthorized";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      setLoading(false);
      toast.error("Sign in failed", {
        description: error?.message || "Invalid credentials",
      });
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    setLoading(false);

    if (profile?.role !== "admin") {
      await supabase.auth.signOut();
      toast.error("Access denied", {
        description: "This account is not an administrator.",
      });
      return;
    }

    toast.success("Welcome to Operations");
    router.push(next.startsWith("/admin") ? next : "/admin");
    router.refresh();
  }

  return (
    <div className="w-full max-w-[420px] rounded-xl border border-[#dde1e6] bg-white p-7 shadow-[0_20px_60px_rgba(18,21,26,0.08)]">
      <div className="mb-7">
        <p className="text-[10px] font-semibold tracking-[0.22em] text-[#e34444] uppercase">
          Atelier Home
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#12151a]">
          Operations login
        </h1>
        <p className="mt-2 text-sm text-[#6b7380]">
          Restricted console for catalogue, orders, and analytics.
        </p>
      </div>

      {unauthorized && (
        <div className="mb-4 rounded-md border border-[#e34444]/25 bg-[#e34444]/06 px-3 py-2 text-sm text-[#e34444]">
          You need an administrator role to continue.
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[#4a5562] uppercase"
          >
            Work email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-[#dde1e6] bg-[#f8f9fb] px-3 py-2.5 text-sm outline-none transition focus:border-[#e34444] focus:bg-white"
          />
        </div>
        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[#4a5562] uppercase"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-[#dde1e6] bg-[#f8f9fb] px-3 py-2.5 text-sm outline-none transition focus:border-[#e34444] focus:bg-white"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-[#12151a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e34444] disabled:opacity-60"
        >
          {loading ? "Authenticating..." : "Enter console"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#8a93a0]">
        Customer storefront?{" "}
        <Link href="/login" className="font-medium text-[#e34444] hover:underline">
          Shop login
        </Link>
        <span className="mx-1.5">·</span>
        <a
          href={siteConfig.github.url}
          className="font-medium text-[#4a5562] hover:text-[#e34444]"
          target="_blank"
          rel="noopener noreferrer"
        >
          {siteConfig.author}
        </a>
      </p>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0f1216] px-4 py-12">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 50% at 20% 20%, rgba(227,68,68,0.22), transparent), radial-gradient(ellipse 50% 40% at 80% 80%, rgba(84,146,219,0.12), transparent)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <Suspense
        fallback={
          <p className="relative text-sm text-white/60">Loading console...</p>
        }
      >
        <div className="relative">
          <AdminLoginForm />
        </div>
      </Suspense>
    </div>
  );
}
