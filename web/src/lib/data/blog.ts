import { createClient } from "@/lib/supabase/server";
import type { BlogPost } from "@/types/database";

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("published", true)
    .order("publish_date", { ascending: false, nullsFirst: false });
  if (error) {
    console.error(error);
    return [];
  }
  return data as BlogPost[];
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single();
  if (error || !data) return null;
  return data as BlogPost;
}

export function relatedPosts(all: BlogPost[], currentSlug: string, tags: string[] | null, limit = 3): BlogPost[] {
  if (!tags?.length) return [];
  const tagSet = new Set(tags);
  return all
    .filter((p) => p.slug !== currentSlug && (p.tags || []).some((t) => tagSet.has(t)))
    .slice(0, limit);
}

export function allTags(posts: BlogPost[]): string[] {
  const s = new Set<string>();
  posts.forEach((p) => (p.tags || []).forEach((t) => s.add(t)));
  return [...s].sort();
}
