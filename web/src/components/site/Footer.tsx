import Link from "next/link";
import { NewsletterForm } from "./NewsletterForm";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-stone bg-warm-white">
      <div className="mx-auto max-w-[var(--max-content-width)] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <p className="font-[family-name:var(--font-heading)] text-2xl text-charcoal">Stories worth owning.</p>
            <p className="mt-3 max-w-md text-warm-gray">
              I share new work, stories behind collections, and the occasional behind-the-scenes look. No spam — just
              photography.
            </p>
            <div className="mt-6">
              <NewsletterForm source="footer" />
            </div>
          </div>
          <div className="flex flex-col gap-6 sm:flex-row sm:justify-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-brown">Explore</p>
              <ul className="mt-3 space-y-2 text-charcoal">
                <li>
                  <Link href="/collections" className="no-underline hover:text-terracotta">
                    Collections
                  </Link>
                </li>
                <li>
                  <Link href="/shop" className="no-underline hover:text-terracotta">
                    Shop
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="no-underline hover:text-terracotta">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/newsletter" className="no-underline hover:text-terracotta">
                    Newsletter
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-brown">Studio</p>
              <ul className="mt-3 space-y-2 text-charcoal">
                <li>
                  <Link href="/about" className="no-underline hover:text-terracotta">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="no-underline hover:text-terracotta">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="text-sm text-muted-brown no-underline hover:text-terracotta">
                    Admin
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <p className="mt-12 text-center text-xs text-muted-brown">
          © {new Date().getFullYear()} Eugene Akiwumi. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
