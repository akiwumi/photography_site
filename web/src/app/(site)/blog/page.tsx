import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedPosts, allTags } from "@/lib/data/blog";
import { OptimizedImage } from "@/components/ui/OptimizedImage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog",
  description: "Essays on fine art photography, print collecting, and the stories behind the work.",
};

export default async function BlogIndexPage() {
  const posts = await getPublishedPosts();
  const tags = allTags(posts);

  return (
    <div className="mx-auto max-w-[var(--max-content-width)] px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-[family-name:var(--font-heading)] text-4xl text-charcoal sm:text-5xl">Writing</h1>
      <p className="mt-4 max-w-2xl text-lg text-warm-gray">
        Long-form notes on process, collecting, and the ideas behind each series.
      </p>
      {tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {tags.map((t) => (
            <Link
              key={t}
              href={`/blog/tags/${encodeURIComponent(t)}`}
              className="rounded-sm border border-stone bg-warm-white px-3 py-1 text-sm text-charcoal no-underline hover:border-terracotta"
            >
              {t}
            </Link>
          ))}
        </div>
      )}
      <div className="mt-14 grid gap-12 sm:grid-cols-2">
        {posts.map((post) => (
          <Link key={post.id} href={`/blog/${post.slug}`} className="group block no-underline">
            {post.cover_image_url ? (
              <div className="overflow-hidden bg-stone">
                <OptimizedImage
                  src={post.cover_image_url}
                  alt={post.title}
                  className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  sizes="50vw"
                />
              </div>
            ) : null}
            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-2xl text-charcoal group-hover:text-terracotta">
              {post.title}
            </h2>
            {post.excerpt ? <p className="mt-2 text-warm-gray">{post.excerpt}</p> : null}
          </Link>
        ))}
      </div>
      {posts.length === 0 && <p className="mt-10 text-warm-gray">Posts coming soon.</p>}
    </div>
  );
}
