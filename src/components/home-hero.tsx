"use client";

import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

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
    <section className="container-simen grid gap-4 py-6 lg:grid-cols-3">
      <div className="relative overflow-hidden lg:col-span-2">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {slides.map((slide) => (
              <div key={slide.title} className="relative min-w-0 flex-[0_0_100%]">
                <div className="relative aspect-[16/10] w-full bg-[#f5f5f5] sm:aspect-[16/9]">
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 66vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/20 to-transparent" />
                  <div className="absolute inset-0 flex flex-col justify-center px-8 sm:px-12">
                    <p className="animate-fade-up mb-2 text-xs font-bold tracking-[0.2em] text-white uppercase">
                      Atelier Home
                    </p>
                    <h2 className="animate-fade-up max-w-md text-2xl font-bold text-white sm:text-4xl">
                      {slide.title}
                    </h2>
                    <p className="animate-fade-up mt-2 max-w-sm text-sm text-white/90">
                      {slide.subtitle}
                    </p>
                    <Link
                      href={slide.href}
                      className="btn-accent animate-fade-up mt-5 w-fit"
                    >
                      Shop now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          aria-label="Previous slide"
          className="absolute top-1/2 left-3 z-10 -translate-y-1/2 bg-white/90 p-2 text-foreground hover:text-accent"
          onClick={() => emblaApi?.scrollPrev()}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          className="absolute top-1/2 right-3 z-10 -translate-y-1/2 bg-white/90 p-2 text-foreground hover:text-accent"
          onClick={() => emblaApi?.scrollNext()}
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              className={`h-2 w-2 rounded-full ${
                selected === i ? "bg-accent" : "bg-white/80"
              }`}
              onClick={() => emblaApi?.scrollTo(i)}
            />
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {sideBanners.map((banner) => (
          <Link
            key={banner.title}
            href={banner.href}
            className="group relative block aspect-[16/10] overflow-hidden bg-[#f5f5f5] lg:aspect-auto lg:min-h-[190px]"
          >
            <Image
              src={banner.image}
              alt={banner.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 1024px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-black/25" />
            <div className="absolute inset-0 flex items-end p-5">
              <span className="text-lg font-bold tracking-wide text-white uppercase">
                {banner.title}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
