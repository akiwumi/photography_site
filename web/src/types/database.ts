export type Collection = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Photo = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  story: string | null;
  image_url: string;
  thumbnail_url: string | null;
  location: string | null;
  year: number | null;
  camera: string | null;
  film_type: string | null;
  is_for_sale: boolean;
  edition_size: number | null;
  edition_sold: number;
  price_small: number | null;
  price_medium: number | null;
  price_large: number | null;
  size_small_width: number | null;
  size_small_height: number | null;
  size_medium_width: number | null;
  size_medium_height: number | null;
  size_large_width: number | null;
  size_large_height: number | null;
  seo_title: string | null;
  seo_description: string | null;
  alt_text: string | null;
  collection_id: string | null;
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  published: boolean;
  featured: boolean;
  publish_date: string | null;
  tags: string[] | null;
  author_id: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  photoId: string;
  photoSlug?: string;
  photoTitle?: string;
  size: "small" | "medium" | "large";
  price: number;
  editionNumber?: number;
};

export type Order = {
  id: string;
  order_number: string;
  customer_email: string;
  customer_name: string | null;
  shipping_address: Record<string, unknown> | null;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  currency: string;
  stripe_payment_intent_id: string | null;
  stripe_session_id: string | null;
  payment_status: string;
  paid_at: string | null;
  fulfillment_status: string;
  tracking_number: string | null;
  created_at: string;
};

export type NewsletterSubscriber = {
  id: string;
  email: string;
  name: string | null;
  subscribed: boolean;
  source: string | null;
  subscribed_at: string;
};

export type ContactSubmission = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  inquiry_type: string | null;
  read: boolean;
  created_at: string;
};
