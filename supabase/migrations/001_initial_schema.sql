-- Akiwumi Photography — initial schema (PRD-aligned)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles (admin)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  seo_title TEXT,
  seo_description TEXT,
  published BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  story TEXT,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  location TEXT,
  year INTEGER,
  camera TEXT,
  film_type TEXT,
  is_for_sale BOOLEAN DEFAULT FALSE,
  edition_size INTEGER,
  edition_sold INTEGER DEFAULT 0,
  price_small INTEGER,
  price_medium INTEGER,
  price_large INTEGER,
  size_small_width INTEGER,
  size_small_height INTEGER,
  size_medium_width INTEGER,
  size_medium_height INTEGER,
  size_large_width INTEGER,
  size_large_height INTEGER,
  seo_title TEXT,
  seo_description TEXT,
  alt_text TEXT,
  collection_id UUID REFERENCES public.collections(id) ON DELETE SET NULL,
  featured BOOLEAN DEFAULT FALSE,
  published BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image_url TEXT,
  seo_title TEXT,
  seo_description TEXT,
  published BOOLEAN DEFAULT FALSE,
  featured BOOLEAN DEFAULT FALSE,
  publish_date TIMESTAMPTZ,
  tags TEXT[] DEFAULT '{}',
  author_id UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  subscribed BOOLEAN DEFAULT TRUE,
  subscribed_at TIMESTAMPTZ DEFAULT NOW(),
  unsubscribed_at TIMESTAMPTZ,
  source TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT UNIQUE NOT NULL,
  customer_email TEXT NOT NULL,
  customer_name TEXT,
  shipping_address JSONB,
  items JSONB NOT NULL,
  subtotal INTEGER NOT NULL,
  shipping INTEGER DEFAULT 0,
  tax INTEGER DEFAULT 0,
  total INTEGER NOT NULL,
  currency TEXT DEFAULT 'USD',
  stripe_payment_intent_id TEXT,
  stripe_session_id TEXT UNIQUE,
  payment_status TEXT DEFAULT 'pending',
  paid_at TIMESTAMPTZ,
  fulfillment_status TEXT DEFAULT 'pending',
  tracking_number TEXT,
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  customer_note TEXT,
  admin_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  inquiry_type TEXT,
  read BOOLEAN DEFAULT FALSE,
  replied BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value JSONB,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_photos_collection ON public.photos(collection_id);
CREATE INDEX idx_photos_published ON public.photos(published);
CREATE INDEX idx_photos_slug ON public.photos(slug);
CREATE INDEX idx_collections_published ON public.collections(published);
CREATE INDEX idx_blog_published ON public.blog_posts(published);
CREATE INDEX idx_blog_slug ON public.blog_posts(slug);
CREATE INDEX idx_orders_customer_email ON public.orders(customer_email);
CREATE INDEX idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX idx_orders_stripe_session ON public.orders(stripe_session_id);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Helper: is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  );
$$;

-- Collections
CREATE POLICY collections_public_read ON public.collections
  FOR SELECT USING (published = true);
CREATE POLICY collections_admin_all ON public.collections
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Photos
CREATE POLICY photos_public_read ON public.photos
  FOR SELECT USING (published = true);
CREATE POLICY photos_admin_all ON public.photos
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Blog
CREATE POLICY blog_public_read ON public.blog_posts
  FOR SELECT USING (published = true);
CREATE POLICY blog_admin_all ON public.blog_posts
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Newsletter: anyone can insert subscribe; admin reads
CREATE POLICY newsletter_insert ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (true);
CREATE POLICY newsletter_admin ON public.newsletter_subscribers
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Orders: admin only (webhook uses service role)
CREATE POLICY orders_admin ON public.orders
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Contact
CREATE POLICY contact_insert ON public.contact_submissions
  FOR INSERT WITH CHECK (true);
CREATE POLICY contact_admin ON public.contact_submissions
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Site settings: public read, admin write
CREATE POLICY settings_public_read ON public.site_settings
  FOR SELECT USING (true);
CREATE POLICY settings_admin_write ON public.site_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Profiles: users read own; admin read all
CREATE POLICY profiles_self ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY profiles_admin ON public.profiles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
