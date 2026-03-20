import Link from "next/link";
import type { Metadata } from "next";
import { getShopPhotos, getPublishedCollections } from "@/lib/data/collections";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { editionRemaining, formatUsdCents } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop",
  description: "Limited edition fine art prints — clear pricing, numbered editions, direct from the artist.",
};

export default async function ShopPage() {
  const [photos, collections] = await Promise.all([getShopPhotos(), getPublishedCollections()]);
  const slugByCollectionId = Object.fromEntries(collections.map((c) => [c.id, c.slug]));

  return (
    <div className="mx-auto max-w-[var(--max-content-width)] px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-[family-name:var(--font-heading)] text-4xl text-charcoal sm:text-5xl">Shop</h1>
      <p className="mt-4 max-w-2xl text-lg text-warm-gray">
        Every print is a limited run on archival paper. Prices and edition counts are listed plainly — no DMs, no
        guessing.
      </p>
      <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p) => {
          const prices = [p.price_small, p.price_medium, p.price_large].filter(
            (x): x is number => x != null && x > 0
          );
          const from = prices.length ? Math.min(...prices) : null;
          const rem = editionRemaining(p);
          const colSlug = p.collection_id ? slugByCollectionId[p.collection_id] : null;
          const href = colSlug ? `/collections/${colSlug}/${p.slug}` : "#";

          return (
            <Link key={p.id} href={href} className="group block no-underline">
              <div className="overflow-hidden bg-stone">
                <OptimizedImage
                  src={p.thumbnail_url || p.image_url}
                  alt={p.alt_text || p.title}
                  className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  sizes="33vw"
                />
              </div>
              <h2 className="mt-4 font-[family-name:var(--font-heading)] text-xl text-charcoal group-hover:text-terracotta">
                {p.title}
              </h2>
              {from != null && <p className="text-charcoal">From {formatUsdCents(from)}</p>}
              {rem != null && p.edition_size != null && (
                <p className="text-sm text-muted-brown">
                  {rem} of {p.edition_size} remaining
                </p>
              )}
            </Link>
          );
        })}
      </div>
      {photos.length === 0 && <p className="mt-10 text-warm-gray">No prints for sale yet.</p>}
    </div>
  );
}
