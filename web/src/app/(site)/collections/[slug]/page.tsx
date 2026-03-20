import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCollectionBySlug, getPhotosForCollection } from "@/lib/data/collections";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { editionRemaining } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCollectionBySlug(slug);
  if (!c) return {};
  return {
    title: c.seo_title || c.title,
    description: c.seo_description || c.description || undefined,
  };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();
  const photos = await getPhotosForCollection(collection.id);

  return (
    <article className="mx-auto max-w-[var(--max-content-width)] px-4 py-16 sm:px-6 lg:px-8">
      <nav className="text-sm text-warm-gray">
        <Link href="/collections" className="text-terracotta no-underline hover:underline">
          Collections
        </Link>
        <span className="mx-2">/</span>
        <span className="text-charcoal">{collection.title}</span>
      </nav>
      <header className="mt-8 max-w-3xl">
        <h1 className="font-[family-name:var(--font-heading)] text-4xl text-charcoal sm:text-5xl">{collection.title}</h1>
        {collection.description ? (
          <div className="prose prose-lg mt-6 max-w-none text-warm-gray prose-p:leading-relaxed">
            {collection.description.split("\n\n").map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        ) : null}
      </header>
      <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p) => {
          const rem = editionRemaining(p);
          return (
            <Link
              key={p.id}
              href={`/collections/${collection.slug}/${p.slug}`}
              className="group block no-underline"
            >
              <div className="overflow-hidden bg-stone">
                <OptimizedImage
                  src={p.thumbnail_url || p.image_url}
                  alt={p.alt_text || p.title}
                  className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
              </div>
              <h2 className="mt-3 font-[family-name:var(--font-heading)] text-xl text-charcoal group-hover:text-terracotta">
                {p.title}
              </h2>
              {p.is_for_sale && rem != null && (
                <p className="text-sm text-muted-brown">
                  {rem} of {p.edition_size} remaining
                </p>
              )}
            </Link>
          );
        })}
      </div>
    </article>
  );
}
