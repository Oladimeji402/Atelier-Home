export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="container-simen py-14">
      <h1 className="section-title">About Atelier Home</h1>
      <div className="section-title-rule" />
      <div className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed text-muted">
        <p>
          Atelier Home is a furniture and home décor store for Nigerian homes.
          Soft neutrals, clear proportions, and pieces priced in Naira.
        </p>
        <p>
          We stock sofas, tables, chairs, lighting, and accents. Delivery is
          available nationwide on qualifying orders, and checkout supports
          Paystack when live payments are enabled.
        </p>
        <p>
          Built by Bello Sulaimon — full-stack developer based in Lagos.
        </p>
      </div>
    </div>
  );
}
