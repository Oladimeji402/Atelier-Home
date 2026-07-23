import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { RevealGroup, RevealItem } from "@/components/fx/reveal";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.23c-3.34.73-4.03-1.42-4.03-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <RevealGroup
        className="container grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4"
        stagger={0.1}
      >
        <RevealItem>
          <span className="font-display block text-lg text-foreground">
            Atelier Home
          </span>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              {siteConfig.location}
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                <a href={`tel:${siteConfig.phones[0]}`} className="hover:text-accent">
                  {siteConfig.phones[0]}
                </a>
                <span className="mx-1">·</span>
                <a href={`tel:${siteConfig.phones[1]}`} className="hover:text-accent">
                  {siteConfig.phones[1]}
                </a>
              </span>
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <a
                href={`mailto:${siteConfig.email}`}
                className="hover:text-accent"
              >
                {siteConfig.email}
              </a>
            </li>
            <li className="flex gap-2">
              <GitHubIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <a
                href={siteConfig.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                github.com/{siteConfig.github.username}
              </a>
            </li>
          </ul>
        </RevealItem>

        <RevealItem>
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Service
          </h3>
          <ul className="space-y-2.5 text-sm text-muted">
            <li>
              <Link href="/about" className="hover:text-accent">
                About us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-accent">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-accent">
                Shop
              </Link>
            </li>
          </ul>
        </RevealItem>

        <RevealItem>
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Account
          </h3>
          <ul className="space-y-2.5 text-sm text-muted">
            <li>
              <Link href="/account" className="hover:text-accent">
                My account
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-accent">
                Order history
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-accent">
                Shopping cart
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-accent">
                Checkout
              </Link>
            </li>
          </ul>
        </RevealItem>

        <RevealItem>
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Newsletter
          </h3>
          <p className="mb-3 text-sm text-muted">
            New arrivals and quiet seasonal offers — no spam.
          </p>
          <form className="flex overflow-hidden rounded-full border border-border bg-white">
            <input
              type="email"
              placeholder="Your email"
              className="w-full px-4 py-2 text-sm outline-none"
              aria-label="Email"
            />
            <button type="button" className="btn-accent shrink-0 rounded-full px-4 py-2 text-xs">
              Sign up
            </button>
          </form>
        </RevealItem>
      </RevealGroup>

      <div className="border-t border-border py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        <span className="mx-1.5">·</span>
        Built by{" "}
        <a
          href={siteConfig.github.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground hover:text-accent"
        >
          {siteConfig.author}
        </a>
      </div>
    </footer>
  );
}
