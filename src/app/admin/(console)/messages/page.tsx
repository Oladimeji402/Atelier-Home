import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Inbox" };

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data: messages } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#12151a]">
          Inbox
        </h2>
        <p className="mt-1 text-sm text-[#6b7380]">
          Contact form submissions from the storefront.
        </p>
      </div>

      <div className="space-y-3">
        {(messages ?? []).map((m) => (
          <article
            key={m.id}
            className="rounded-xl border border-[#dde1e6] bg-white p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-[#12151a]">
                  {m.subject || "No subject"}
                </h3>
                <p className="mt-0.5 text-xs text-[#8a93a0]">
                  {m.name} · {m.email} ·{" "}
                  {new Date(m.created_at).toLocaleString("en-NG")}
                </p>
              </div>
              <a
                href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject || "Atelier Home")}`}
                className="text-xs font-semibold text-[#e34444] hover:underline"
              >
                Reply
              </a>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#4a5562]">
              {m.message}
            </p>
          </article>
        ))}
        {!messages?.length && (
          <div className="rounded-xl border border-dashed border-[#dde1e6] bg-white px-5 py-12 text-center text-sm text-[#8a93a0]">
            Inbox is empty.
          </div>
        )}
      </div>
    </div>
  );
}
