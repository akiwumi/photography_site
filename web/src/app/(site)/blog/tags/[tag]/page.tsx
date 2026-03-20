import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedPosts } from "@/lib/data/blog";

type Props = { params: Promise<{ tag: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  return { title: `Tag: ${decodeURIComponent(tag)}` };
}

export default async function BlogTagPage({ params }: Props) {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  const posts = await getPublishedPosts();
  const filtered = posts.filter((p) => (p.tags || []).includes(decoded));

  return (
    <div className="mx-auto max-w-[var(--max-content-width)] px-4 py-16 sm:px-6 lg:px-8">
      <Link href="/blog" className="text-sm text-terracotta no-underline hover:underline">
        ← All posts
      </Link>
      <h1 className="mt-6 font-[family-name:var(--font-heading)] text-4xl text-charcoal">#{decoded}</h1>
      <ul className="mt-10 space-y-6">
        {filtered.map((p) => (
          <li key={p.id}>
            <Link href={`/blog/${p.slug}`} className="text-xl text-charcoal no-underline hover:text-terracotta">
              {p.title}
            </Link>
            {p.excerpt ? <p className="mt-1 text-warm-gray">{p.excerpt}</p> : null}
          </li>
        ))}
      </ul>
      {filtered.length === 0 && <p className="mt-8 text-warm-gray">No posts with this tag.</p>}
    </div>
  );
}
