import type { Metadata } from "next";
import { NewsletterForm } from "@/components/site/NewsletterForm";

export const metadata: Metadata = {
  title: "Newsletter",
  description: "Occasional letters about new work, stories behind collections, and print releases.",
};

export default function NewsletterPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-[family-name:var(--font-heading)] text-4xl text-charcoal sm:text-5xl">Newsletter</h1>
      <p className="mt-6 text-lg text-warm-gray">
        I share new work, stories behind collections, and the occasional behind-the-scenes look. No spam — just
        photography.
      </p>
      <div className="mt-10">
        <NewsletterForm source="newsletter-page" />
      </div>
    </div>
  );
}
