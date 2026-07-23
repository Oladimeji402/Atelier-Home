import { Reveal } from "@/components/fx/reveal";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="container py-16">
      <Reveal>
        <span className="eyebrow">Our story</span>
        <h1 className="section-title mb-8">About Atelier Home</h1>
      </Reveal>
      <Reveal delay={0.1} className="max-w-2xl space-y-4 text-base leading-relaxed text-muted">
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
      </Reveal>
    </div>
  );
}
