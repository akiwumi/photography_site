import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedCollections } from "@/lib/data/collections";
import { OptimizedImage } from "@/components/ui/OptimizedImage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections",
  description: "Thematic fine art photography series — narrative, light, and limited editions.",
};

export default async function CollectionsPage() {
  const collections = await getPublishedCollections();
  return (
    <div className="mx-auto max-w-[var(--max-content-width)] px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-[family-name:var(--font-heading)] text-4xl text-charcoal sm:text-5xl">Collections</h1>
      <p className="mt-4 max-w-2xl text-lg text-warm-gray">
        Start with the story — then move through the photographs in the order they were meant to be read.
      </p>
      <div className="mt-14 grid gap-12 sm:grid-cols-2">
        {collections.map((c) => (
          <Link key={c.id} href={`/collections/${c.slug}`} className="group block no-underline">
            <div className="overflow-hidden bg-stone">
              {c.cover_image_url ? (
                <OptimizedImage
                  src={c.cover_image_url}
                  alt={c.title}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : null}
            </div>
            <h2 className="mt-5 font-[family-name:var(--font-heading)] text-2xl text-charcoal group-hover:text-terracotta">
              {c.title}
            </h2>
            {c.description ? <p className="mt-2 text-warm-gray">{c.description}</p> : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
