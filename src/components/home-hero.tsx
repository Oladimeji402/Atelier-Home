"use client";

import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Magnetic } from "@/components/fx/magnetic";
import { RevealGroup, RevealItem } from "@/components/fx/reveal";

const slides = [
  {
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1400&q=80",
    title: "New season living",
    subtitle: "Quiet furniture for considered homes",
    href: "/shop",
  },
  {
    image:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1400&q=80",
    title: "Dining, refined",
    subtitle: "Tables and chairs crafted for gathering",
    href: "/shop?category=tables",
  },
  {
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1400&q=80",
    title: "Sofas worth staying in for",
    subtitle: "Soft forms, honest materials",
    href: "/shop?category=sofas",
  },
];

const sideBanners = [
  {
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80",
    title: "Lighting",
    href: "/shop?category=lighting",
  },
  {
    image:
      "https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=600&q=80",
    title: "Decor",
    href: "/shop?category=decor",
  },
];

export function HomeHero() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    const id = setInterval(() => emblaApi.scrollNext(), 5500);
    return () => {
      clearInterval(id);
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section ref={heroRef} className="container grid gap-4 py-8 lg:grid-cols-3">
      <div className="relative overflow-hidden rounded-2xl lg:col-span-2">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {slides.map((slide) => (
              <div key={slide.title} className="relative min-w-0 flex-[0_0_100%]">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface sm:aspect-[16/9]">
                  <motion.div
                    className="absolute inset-0"
                    style={{ y: parallaxY, scale: 1.12 }}
                  >
                    <Image
                      src={slide.image}
                      alt={slide.title}
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 66vw"
                    />
                  </motion.div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                  <div className="absolute inset-0 flex flex-col justify-end px-8 pb-10 sm:px-12 sm:pb-14">
                    <p className="animate-fade-up mb-2 text-xs font-medium tracking-[0.18em] text-white/80 uppercase [animation-delay:0ms]">
                      Atelier Home
                    </p>
                    <h2 className="font-display animate-fade-up max-w-md text-3xl leading-tight text-white sm:text-5xl [animation-delay:80ms]">
                      {slide.title}
                    </h2>
                    <p className="animate-fade-up mt-3 max-w-sm text-sm text-white/85 [animation-delay:160ms]">
                      {slide.subtitle}
                    </p>
                    <Magnetic className="mt-6 w-fit" strength={0.4}>
                      <Link
                        href={slide.href}
                        className="btn-accent animate-fade-up !border-white !bg-white !text-foreground hover:!border-accent hover:!bg-accent hover:!text-white [animation-delay:240ms]"
                      >
                        Shop now
                      </Link>
                    </Magnetic>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          aria-label="Previous slide"
          className="absolute top-1/2 left-4 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-foreground shadow-sm hover:text-accent"
          onClick={() => emblaApi?.scrollPrev()}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          className="absolute top-1/2 right-4 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-foreground shadow-sm hover:text-accent"
          onClick={() => emblaApi?.scrollNext()}
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                selected === i ? "w-6 bg-white" : "w-1.5 bg-white/50"
              }`}
              onClick={() => emblaApi?.scrollTo(i)}
            />
          ))}
        </div>
      </div>

      <RevealGroup
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1"
        stagger={0.12}
      >
        {sideBanners.map((banner) => (
          <RevealItem key={banner.title}>
            <Link
              href={banner.href}
              className="group relative block aspect-[16/10] overflow-hidden rounded-2xl bg-surface lg:aspect-auto lg:min-h-[190px]"
            >
              <Image
                src={banner.image}
                alt={banner.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 1024px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/30" />
              <div className="absolute inset-0 flex items-end p-6">
                <span className="font-display text-xl text-white">
                  {banner.title}
                </span>
              </div>
            </Link>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
