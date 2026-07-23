export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="container-simen py-14">
      <h1 className="section-title">About Atelier Home</h1>
      <div className="section-title-rule" />
      <div className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed text-muted">
        <p>
          Atelier Home is a modern furniture and décor studio for Nigerian
          homes — calm rooms, honest materials, and pieces that earn their
          place.
        </p>
        <p>
          We curate sofas, tables, lighting, and accents with a clean visual
          language: soft neutrals, clear proportions, and no unnecessary
          noise. Every product is priced in Naira and checkout runs through
          Paystack.
        </p>
        <p>
          This storefront is built as a full-stack portfolio project — Next.js,
          Supabase, and a design inspired by a classic furniture theme kept
          intentionally clean.
        </p>
      </div>
    </div>
  );
}
