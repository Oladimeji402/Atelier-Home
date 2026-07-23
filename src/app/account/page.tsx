import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Reveal } from "@/components/fx/reveal";
import type { Profile } from "@/lib/types";

export const metadata = { title: "My Account" };

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const p = profile as Profile | null;

  return (
    <div className="container py-12">
      <Reveal>
        <span className="eyebrow">Profile</span>
        <h1 className="section-title mb-8">My account</h1>
      </Reveal>

      <Reveal delay={0.1} className="card-surface max-w-lg p-6">
        <dl className="space-y-4 text-sm">
          <div>
            <dt className="text-xs font-medium text-muted">
              Name
            </dt>
            <dd className="mt-1 font-semibold text-foreground">{p?.full_name || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted">
              Email
            </dt>
            <dd className="mt-1">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted">
              Role
            </dt>
            <dd className="mt-1 capitalize">{p?.role ?? "customer"}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/orders" className="btn-outline">
            Order history
          </Link>
          {p?.role === "admin" && (
            <Link href="/admin" className="btn-accent">
              Admin console
            </Link>
          )}
        </div>
      </Reveal>
    </div>
  );
}
