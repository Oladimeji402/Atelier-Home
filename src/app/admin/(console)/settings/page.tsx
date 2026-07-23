import Link from "next/link";
import { siteConfig } from "@/lib/site";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#12151a]">
          Settings
        </h2>
        <p className="mt-1 text-sm text-[#6b7380]">
          Console identity and integration checklist.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-[#dde1e6] bg-white p-5">
          <h3 className="text-sm font-semibold text-[#12151a]">Store identity</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-[#eef0f3] pb-3">
              <dt className="text-[#8a93a0]">Brand</dt>
              <dd className="font-medium">{siteConfig.name}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#eef0f3] pb-3">
              <dt className="text-[#8a93a0]">Author</dt>
              <dd className="font-medium">{siteConfig.author}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#eef0f3] pb-3">
              <dt className="text-[#8a93a0]">Support email</dt>
              <dd className="font-medium">{siteConfig.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#8a93a0]">Phones</dt>
              <dd className="text-right font-medium">
                {siteConfig.phones.join(" · ")}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-[#dde1e6] bg-white p-5">
          <h3 className="text-sm font-semibold text-[#12151a]">
            Integration status
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            {[
              {
                name: "Supabase Auth + DB",
                ok: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
              },
              {
                name: "Paystack public key",
                ok: Boolean(process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY),
              },
              {
                name: "Paystack secret key",
                ok: Boolean(process.env.PAYSTACK_SECRET_KEY),
              },
              {
                name: "Service role (webhooks)",
                ok: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
              },
            ].map((item) => (
              <li
                key={item.name}
                className="flex items-center justify-between border-b border-[#eef0f3] pb-3 last:border-0"
              >
                <span className="text-[#4a5562]">{item.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    item.ok
                      ? "bg-[#3d8b6e]/12 text-[#3d8b6e]"
                      : "bg-[#e34444]/10 text-[#e34444]"
                  }`}
                >
                  {item.ok ? "Configured" : "Missing"}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-md border border-[#dde1e6] px-3 py-2 text-xs font-semibold text-[#4a5562] hover:border-[#e34444] hover:text-[#e34444]"
          >
            Open storefront
          </Link>
        </section>
      </div>
    </div>
  );
}
