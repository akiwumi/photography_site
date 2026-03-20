import Link from "next/link";
import { getPublishedCollections, getFeaturedPhoto } from "@/lib/data/collections";
import { OptimizedImage } from "@/components/ui/OptimizedImage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [collections, hero] = await Promise.all([getPublishedCollections(), getFeaturedPhoto()]);
  const heroSrc = hero?.image_url || collections[0]?.cover_image_url;
  const heroAlt = hero?.alt_text || hero?.title || "Featured photograph";

  return (
    <div>
      <section className="relative min-h-[70vh] bg-rich-black">
        {heroSrc ? (
          <OptimizedImage
            src={heroSrc}
            alt={heroAlt}
            className="h-[70vh] w-full object-cover opacity-95"
            priority
            sizes="100vw"
          />
        ) : (
          <div className="flex h-[70vh] items-center justify-center text-cream/60">Connect Supabase to load imagery</div>
        )}
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-rich-black/80 to-transparent px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[var(--max-content-width)]">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cream/80">Fine art photography</p>
            <h1 className="mt-4 max-w-3xl font-[family-name:var(--font-heading)] text-4xl leading-tight text-cream sm:text-5xl lg:text-6xl">
              Limited editions. The stories behind every frame.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-cream/85">
              Browse by collection, read the narrative, and own a numbered print — directly from my studio.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/collections"
                className="inline-flex h-12 min-h-[48px] items-center justify-center rounded-sm bg-terracotta px-6 text-sm font-semibold uppercase tracking-widest text-cream no-underline hover:opacity-90"
              >
                View collections
              </Link>
              <Link
                href="/shop"
                className="inline-flex h-12 min-h-[48px] items-center justify-center rounded-sm border border-cream/50 px-6 text-sm font-semibold uppercase tracking-widest text-cream no-underline hover:bg-cream/10"
              >
                Shop prints
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[var(--max-content-width)] px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="font-[family-name:var(--font-heading)] text-3xl text-charcoal sm:text-4xl">Collections</h2>
        <p className="mt-3 max-w-2xl text-lg text-warm-gray">
          Each series is built around a place, a question, or a season of life — experienced as a sequence, not a feed.
        </p>
        <div className="mt-12 grid gap-10 sm:grid-cols-2">
          {collections.map((c) => (
            <Link
              key={c.id}
              href={`/collections/${c.slug}`}
              className="group block no-underline"
            >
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
              <h3 className="mt-4 font-[family-name:var(--font-heading)] text-2xl text-charcoal group-hover:text-terracotta">
                {c.title}
              </h3>
              {c.description ? (
                <p className="mt-2 line-clamp-3 text-warm-gray">{c.description}</p>
              ) : null}
            </Link>
          ))}
        </div>
        {collections.length === 0 && (
          <p className="mt-8 text-warm-gray">
            No collections yet. Run Supabase migrations and seed, or add content in the admin dashboard.
          </p>
        )}
      </section>
    </div>
  );
}
