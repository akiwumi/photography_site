import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPhotoInCollection, getPhotosForCollection } from "@/lib/data/collections";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { PurchaseSection } from "@/components/photos/PurchaseSection";

type Props = { params: Promise<{ slug: string; photoSlug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, photoSlug } = await params;
  const res = await getPhotoInCollection(slug, photoSlug);
  if (!res) return {};
  const { photo } = res;
  return {
    title: photo.seo_title || photo.title,
    description: photo.seo_description || photo.description || undefined,
  };
}

export default async function PhotoPage({ params }: Props) {
  const { slug, photoSlug } = await params;
  const res = await getPhotoInCollection(slug, photoSlug);
  if (!res) notFound();
  const { photo, collection } = res;
  const ordered = await getPhotosForCollection(collection.id);
  const idx = ordered.findIndex((p) => p.id === photo.id);
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;
  const siblings = ordered.filter((p) => p.id !== photo.id);

  return (
    <article className="mx-auto max-w-[var(--max-content-width)] px-4 py-16 sm:px-6 lg:px-8">
      <nav className="text-sm text-warm-gray">
        <Link href="/collections" className="text-terracotta no-underline hover:underline">
          Collections
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/collections/${collection.slug}`} className="text-terracotta no-underline hover:underline">
          {collection.title}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-charcoal">{photo.title}</span>
      </nav>
      <div className="mt-10">
        <OptimizedImage
          src={photo.image_url}
          alt={photo.alt_text || photo.title}
          className="w-full object-contain"
          priority
          sizes="100vw"
        />
      </div>
      <div className="mx-auto mt-12 max-w-3xl">
        <h1 className="font-[family-name:var(--font-heading)] text-4xl text-charcoal">{photo.title}</h1>
        <dl className="mt-6 grid gap-2 text-sm text-muted-brown sm:grid-cols-2">
          {photo.location ? (
            <>
              <dt className="font-semibold text-charcoal">Location</dt>
              <dd>{photo.location}</dd>
            </>
          ) : null}
          {photo.year ? (
            <>
              <dt className="font-semibold text-charcoal">Year</dt>
              <dd>{photo.year}</dd>
            </>
          ) : null}
          {photo.camera ? (
            <>
              <dt className="font-semibold text-charcoal">Camera</dt>
              <dd>{photo.camera}</dd>
            </>
          ) : null}
          {photo.film_type ? (
            <>
              <dt className="font-semibold text-charcoal">Film / sensor</dt>
              <dd>{photo.film_type}</dd>
            </>
          ) : null}
        </dl>
        {photo.story ? (
          <div className="prose prose-lg mt-10 max-w-none text-warm-gray prose-p:leading-relaxed">
            {photo.story.split("\n\n").map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        ) : null}
        <PurchaseSection photo={photo} />
        <div className="mt-12 flex flex-wrap justify-between gap-4 border-t border-stone pt-8 text-sm">
          {prev ? (
            <Link href={`/collections/${collection.slug}/${prev.slug}`} className="no-underline hover:text-terracotta">
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/collections/${collection.slug}/${next.slug}`} className="no-underline hover:text-terracotta">
              {next.title} →
            </Link>
          ) : null}
        </div>
      </div>
      {siblings.length > 0 && (
        <section className="mt-20 border-t border-stone pt-16">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl text-charcoal">More from this collection</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {siblings.slice(0, 3).map((p) => (
              <Link key={p.id} href={`/collections/${collection.slug}/${p.slug}`} className="block no-underline">
                <OptimizedImage
                  src={p.thumbnail_url || p.image_url}
                  alt={p.alt_text || p.title}
                  className="aspect-square w-full object-cover"
                  sizes="33vw"
                />
                <p className="mt-2 font-medium text-charcoal">{p.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
