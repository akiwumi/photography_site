import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Markdown from "react-markdown";
import { getPublishedPosts, getPostBySlug, relatedPosts } from "@/lib/data/blog";
import { OptimizedImage } from "@/components/ui/OptimizedImage";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || undefined,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const all = await getPublishedPosts();
  const related = relatedPosts(all, post.slug, post.tags);

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <nav className="text-sm text-warm-gray">
        <Link href="/blog" className="text-terracotta no-underline hover:underline">
          Blog
        </Link>
        <span className="mx-2">/</span>
        <span className="text-charcoal">{post.title}</span>
      </nav>
      {post.cover_image_url ? (
        <div className="mt-8 overflow-hidden bg-stone">
          <OptimizedImage
            src={post.cover_image_url}
            alt={post.title}
            className="aspect-[16/9] w-full object-cover"
            priority
            sizes="100vw"
          />
        </div>
      ) : null}
      <header className="mt-10">
        <h1 className="font-[family-name:var(--font-heading)] text-4xl text-charcoal sm:text-5xl">{post.title}</h1>
        {post.publish_date ? (
          <time className="mt-3 block text-sm text-muted-brown" dateTime={post.publish_date}>
            {new Date(post.publish_date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
        ) : null}
      </header>
      <div className="prose prose-lg prose-headings:font-[family-name:var(--font-heading)] prose-a:text-terracotta mt-10 max-w-none text-warm-gray prose-p:leading-relaxed">
        <Markdown
          components={{
            a: ({ href, children }) => (
              <Link href={href || "#"} className="underline-offset-2 hover:underline">
                {children}
              </Link>
            ),
          }}
        >
          {post.content}
        </Markdown>
      </div>
      {related.length > 0 && (
        <section className="mt-16 border-t border-stone pt-12">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl text-charcoal">Related</h2>
          <ul className="mt-4 space-y-2">
            {related.map((r) => (
              <li key={r.id}>
                <Link href={`/blog/${r.slug}`} className="text-terracotta no-underline hover:underline">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
