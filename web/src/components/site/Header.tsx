import Link from "next/link";
import { Menu } from "lucide-react";

const links = [
  { href: "/collections", label: "Collections" },
  { href: "/shop", label: "Shop" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-stone/80 bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[var(--max-content-width)] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-[family-name:var(--font-heading)] text-lg tracking-tight text-charcoal no-underline sm:text-xl"
        >
          Akiwumi Photography
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-semibold uppercase tracking-widest text-charcoal no-underline hover:text-terracotta"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <details className="relative md:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-sm p-2 text-charcoal marker:hidden">
            <Menu className="h-6 w-6" aria-hidden />
            <span className="sr-only">Open menu</span>
          </summary>
          <div className="absolute right-0 mt-2 w-48 rounded-md border border-stone bg-warm-white py-2 shadow-sm">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="block px-4 py-3 text-sm font-semibold text-charcoal no-underline hover:bg-cream"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </details>
      </div>
    </header>
  );
}
