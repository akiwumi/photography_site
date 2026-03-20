import type { Metadata } from "next";
import { ContactForm } from "@/components/site/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach out about commissions, exhibitions, or a print you’re considering.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-[family-name:var(--font-heading)] text-4xl text-charcoal sm:text-5xl">Contact</h1>
      <p className="mt-4 text-lg text-warm-gray">
        Tell me what you&apos;re looking for — a specific print, a commission question, or an exhibition idea. I respond
        personally.
      </p>
      <ContactForm />
    </div>
  );
}
