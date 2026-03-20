import { createClient } from "@/lib/supabase/server";
import type { Collection, Photo } from "@/types/database";

export async function getPublishedCollections(): Promise<Collection[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("collections")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error(error);
    return [];
  }
  return data as Collection[];
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("collections")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single();
  if (error || !data) return null;
  return data as Collection;
}

export async function getPhotosForCollection(collectionId: string): Promise<Photo[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("collection_id", collectionId)
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error(error);
    return [];
  }
  return data as Photo[];
}

export async function getPhotoInCollection(
  collectionSlug: string,
  photoSlug: string
): Promise<{ photo: Photo; collection: Collection } | null> {
  const collection = await getCollectionBySlug(collectionSlug);
  if (!collection) return null;
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("collection_id", collection.id)
    .eq("slug", photoSlug)
    .eq("published", true)
    .single();
  if (error || !data) return null;
  return { photo: data as Photo, collection };
}

export async function getShopPhotos(): Promise<Photo[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("published", true)
    .eq("is_for_sale", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error(error);
    return [];
  }
  return data as Photo[];
}

export async function getFeaturedPhoto(): Promise<Photo | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("published", true)
    .eq("featured", true)
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return data as Photo;
}
