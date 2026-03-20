import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "The practice behind Akiwumi Photography — fine art, narrative, and limited editions.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-[family-name:var(--font-heading)] text-4xl text-charcoal sm:text-5xl">About</h1>
      <div className="prose prose-lg mt-10 max-w-none text-warm-gray prose-p:leading-relaxed">
        <p>
          I&apos;m Eugene Akiwumi — a fine art photographer working at the intersection of identity, culture, and
          urban life. My series like <em>Diplomatic Childhood</em> and <em>Urban Narratives</em> are built as complete
          statements: each frame is part of a larger story, not a standalone post in a feed.
        </p>
        <p>
          This site is my permanent home for that work. You&apos;ll find collection narratives first, then the
          photographs in the order they were meant to be read. When a piece is offered as a print, the edition count and
          pricing are visible — the same information I&apos;d give you if we were standing together in a gallery.
        </p>
        <p>
          If something here resonates, subscribe to the newsletter or reach out through the contact form. I read every
          message.
        </p>
      </div>
    </div>
  );
}
