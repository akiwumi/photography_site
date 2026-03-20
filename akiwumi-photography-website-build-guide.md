# Akiwumi Photography Website - Complete Build Guide
## Modern Photography Portfolio with E-commerce & Admin Panel

**Tech Stack:**
- **Frontend:** Next.js 14 (App Router) + Tailwind CSS
- **Database:** Supabase (PostgreSQL)
- **Payments:** Stripe
- **Storage:** Supabase Storage (images)
- **Email:** Resend or SendGrid
- **Deployment:** Vercel
- **Admin Auth:** Supabase Auth

---

## 🎯 WHAT YOU'RE BUILDING

A professional photography website with:
- ✅ Public portfolio galleries and collections
- ✅ E-commerce (sell limited edition prints with Stripe)
- ✅ Admin dashboard (upload photos, write blogs, manage orders)
- ✅ Blog system with SEO
- ✅ Newsletter signup and management
- ✅ Contact form
- ✅ About/Services pages
- ✅ Full SEO optimization
- ✅ Mobile responsive design

---

## 📋 PREREQUISITES - WHAT YOU NEED BEFORE STARTING

### 1. Install Required Software
```bash
# Install Node.js (if not already installed)
# Download from: https://nodejs.org/ (get LTS version)

# Verify installation
node --version  # Should show v18 or higher
npm --version   # Should show v9 or higher

# Install Git (if not already installed)
# Download from: https://git-scm.com/
git --version
```

### 2. Create Accounts (All Free to Start)

**A. Vercel Account** (Hosting)
- Go to: https://vercel.com/signup
- Sign up with GitHub (recommended)
- Free plan is perfect for this project

**B. Supabase Account** (Database)
- Go to: https://supabase.com/
- Sign up with GitHub
- Free tier: 500MB database, 1GB storage (plenty to start)

**C. Stripe Account** (Payments)
- Go to: https://stripe.com/
- Sign up for account
- You'll use TEST mode first (no real money)
- Get your API keys later (I'll show you where)

**D. Resend Account** (Email - Optional but recommended)
- Go to: https://resend.com/
- Sign up (free tier: 3,000 emails/month)
- Alternative: SendGrid (also free tier)

---

## 🗂️ PROJECT STRUCTURE

```
akiwumi-photo/
├── src/
│   ├── app/                          # Next.js App Router pages
│   │   ├── (public)/                 # Public-facing pages
│   │   │   ├── page.tsx              # Homepage
│   │   │   ├── about/page.tsx        # About page
│   │   │   ├── collections/          # Collections pages
│   │   │   │   ├── page.tsx          # All collections
│   │   │   │   └── [slug]/page.tsx   # Individual collection
│   │   │   ├── gallery/page.tsx      # Full gallery
│   │   │   ├── shop/                 # Shop pages
│   │   │   │   ├── page.tsx          # All products
│   │   │   │   └── [id]/page.tsx     # Individual product
│   │   │   ├── blog/                 # Blog
│   │   │   │   ├── page.tsx          # All posts
│   │   │   │   └── [slug]/page.tsx   # Individual post
│   │   │   ├── contact/page.tsx      # Contact form
│   │   │   └── layout.tsx            # Public layout
│   │   ├── admin/                    # Admin dashboard
│   │   │   ├── page.tsx              # Admin home
│   │   │   ├── photos/               # Photo management
│   │   │   ├── collections/          # Collection management
│   │   │   ├── blog/                 # Blog management
│   │   │   ├── orders/               # Order management
│   │   │   ├── newsletter/           # Newsletter management
│   │   │   ├── settings/             # Site settings (SEO, etc.)
│   │   │   └── layout.tsx            # Admin layout
│   │   ├── api/                      # API routes
│   │   │   ├── checkout/route.ts     # Stripe checkout
│   │   │   ├── webhook/route.ts      # Stripe webhook
│   │   │   └── newsletter/route.ts   # Newsletter signup
│   │   └── layout.tsx                # Root layout
│   ├── components/                   # React components
│   │   ├── ui/                       # Shadcn UI components
│   │   ├── home/                     # Homepage sections
│   │   ├── gallery/                  # Gallery components
│   │   ├── shop/                     # Shop components
│   │   ├── blog/                     # Blog components
│   │   ├── admin/                    # Admin components
│   │   └── shared/                   # Shared components (header, footer)
│   ├── lib/                          # Utility functions
│   │   ├── supabase/                 # Supabase client & helpers
│   │   ├── stripe.ts                 # Stripe configuration
│   │   └── utils.ts                  # General utilities
│   └── styles/
│       └── globals.css               # Global styles + Tailwind
├── public/                           # Static assets
│   ├── images/
│   └── favicon.ico
├── supabase/
│   └── migrations/                   # Database migrations
├── .env.local                        # Environment variables (DO NOT COMMIT)
├── next.config.js
├── tailwind.config.js
├── package.json
└── README.md
```

---

## 🚀 STEP-BY-STEP SETUP INSTRUCTIONS

### PHASE 1: SUPABASE SETUP (Database & Storage)

#### Step 1.1: Create Supabase Project

1. **Go to Supabase Dashboard:** https://app.supabase.com/
2. **Click "New Project"**
3. **Fill in details:**
   - Name: `akiwumi-photography`
   - Database Password: Create a strong password (SAVE THIS!)
   - Region: Choose closest to you (e.g., US East)
4. **Click "Create new project"** (takes 2-3 minutes)

#### Step 1.2: Get Supabase Credentials

Once project is created:

1. **Go to Project Settings** (gear icon in sidebar)
2. **Click "API"**
3. **Copy these values** (you'll need them later):
   ```
   Project URL: https://xxxxx.supabase.co
   anon/public key: eyJhbGc... (long string)
   service_role key: eyJhbGc... (another long string - KEEP SECRET!)
   ```

#### Step 1.3: Create Database Schema

1. **Go to SQL Editor** (in left sidebar)
2. **Click "New Query"**
3. **Paste this entire SQL code:**

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- TABLES
-- ================================================

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Collections (e.g., "Diplomatic Childhood", "Urban Narratives")
CREATE TABLE IF NOT EXISTS public.collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  seo_title TEXT,
  seo_description TEXT,
  published BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Photos
CREATE TABLE IF NOT EXISTS public.photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  story TEXT, -- The narrative behind the photo
  image_url TEXT NOT NULL, -- URL from Supabase Storage
  thumbnail_url TEXT,
  
  -- Photo details
  location TEXT,
  year INTEGER,
  camera TEXT,
  film_type TEXT,
  
  -- E-commerce fields
  is_for_sale BOOLEAN DEFAULT false,
  edition_size INTEGER, -- e.g., 15
  edition_sold INTEGER DEFAULT 0, -- How many sold
  
  -- Pricing (in cents to avoid decimal issues)
  price_small INTEGER, -- e.g., 30000 = $300
  price_medium INTEGER,
  price_large INTEGER,
  
  -- Dimensions (in cm)
  size_small_width INTEGER,
  size_small_height INTEGER,
  size_medium_width INTEGER,
  size_medium_height INTEGER,
  size_large_width INTEGER,
  size_large_height INTEGER,
  
  -- SEO
  seo_title TEXT,
  seo_description TEXT,
  alt_text TEXT,
  
  -- Organization
  collection_id UUID REFERENCES public.collections(id) ON DELETE SET NULL,
  featured BOOLEAN DEFAULT false,
  published BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Blog posts
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL, -- Markdown or HTML
  cover_image_url TEXT,
  
  -- SEO
  seo_title TEXT,
  seo_description TEXT,
  
  -- Organization
  published BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  publish_date TIMESTAMP WITH TIME ZONE,
  
  -- Author (always you, but good for future)
  author_id UUID REFERENCES public.profiles(id),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Newsletter subscribers
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  subscribed BOOLEAN DEFAULT true,
  subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  unsubscribed_at TIMESTAMP WITH TIME ZONE,
  source TEXT, -- e.g., 'homepage', 'blog', 'checkout'
  tags TEXT[], -- e.g., ['collector', 'buyer']
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT UNIQUE NOT NULL, -- e.g., "AKI-2024-001"
  
  -- Customer info
  customer_email TEXT NOT NULL,
  customer_name TEXT,
  shipping_address JSONB,
  
  -- Order details
  items JSONB NOT NULL, -- Array of {photo_id, size, price, edition_number}
  subtotal INTEGER NOT NULL, -- in cents
  shipping INTEGER DEFAULT 0,
  tax INTEGER DEFAULT 0,
  total INTEGER NOT NULL,
  currency TEXT DEFAULT 'USD',
  
  -- Payment
  stripe_payment_intent_id TEXT,
  stripe_session_id TEXT,
  payment_status TEXT DEFAULT 'pending', -- pending, paid, failed, refunded
  paid_at TIMESTAMP WITH TIME ZONE,
  
  -- Fulfillment
  fulfillment_status TEXT DEFAULT 'pending', -- pending, processing, shipped, delivered
  tracking_number TEXT,
  shipped_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  
  -- Notes
  customer_note TEXT,
  admin_note TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contact form submissions
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  inquiry_type TEXT, -- e.g., 'commission', 'print_purchase', 'exhibition', 'general'
  read BOOLEAN DEFAULT false,
  replied BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Site settings (SEO, general config)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value JSONB,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default settings
INSERT INTO public.site_settings (key, value) VALUES
  ('seo_home_title', '"Eugene Akiwumi Photography - Fine Art Prints"'),
  ('seo_home_description', '"Award-winning fine art photographer capturing stories through the lens. Limited edition prints on museum-quality paper."'),
  ('contact_email', '"hello@akiwumiphoto.com"'),
  ('instagram_url', '"https://instagram.com/yourusername"'),
  ('newsletter_enabled', 'true')
ON CONFLICT (key) DO NOTHING;

-- ================================================
-- INDEXES for performance
-- ================================================

CREATE INDEX idx_photos_collection ON public.photos(collection_id);
CREATE INDEX idx_photos_published ON public.photos(published);
CREATE INDEX idx_photos_featured ON public.photos(featured);
CREATE INDEX idx_photos_slug ON public.photos(slug);
CREATE INDEX idx_collections_published ON public.collections(published);
CREATE INDEX idx_blog_published ON public.blog_posts(published);
CREATE INDEX idx_blog_slug ON public.blog_posts(slug);
CREATE INDEX idx_orders_customer_email ON public.orders(customer_email);
CREATE INDEX idx_orders_payment_status ON public.orders(payment_status);

-- ================================================
-- ROW LEVEL SECURITY (RLS)
-- ================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public read access for published content
CREATE POLICY "Public can view published collections" ON public.collections
  FOR SELECT USING (published = true);

CREATE POLICY "Public can view published photos" ON public.photos
  FOR SELECT USING (published = true);

CREATE POLICY "Public can view published blog posts" ON public.blog_posts
  FOR SELECT USING (published = true);

CREATE POLICY "Public can view site settings" ON public.site_settings
  FOR SELECT USING (true);

-- Newsletter: anyone can insert (subscribe)
CREATE POLICY "Anyone can subscribe to newsletter" ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (true);

-- Contact: anyone can submit
CREATE POLICY "Anyone can submit contact form" ON public.contact_submissions
  FOR INSERT WITH CHECK (true);

-- Admin full access (we'll create admin role)
CREATE POLICY "Admins have full access to collections" ON public.collections
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins have full access to photos" ON public.photos
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins have full access to blog posts" ON public.blog_posts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins have full access to newsletter" ON public.newsletter_subscribers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins have full access to orders" ON public.orders
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins have full access to contact" ON public.contact_submissions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins have full access to settings" ON public.site_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- ================================================
-- FUNCTIONS
-- ================================================

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers to all tables with updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON public.collections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_photos_updated_at BEFORE UPDATE ON public.photos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  year TEXT;
  count INTEGER;
  order_num TEXT;
BEGIN
  year := TO_CHAR(NOW(), 'YYYY');
  SELECT COUNT(*) + 1 INTO count FROM public.orders WHERE created_at >= DATE_TRUNC('year', NOW());
  order_num := 'AKI-' || year || '-' || LPAD(count::TEXT, 3, '0');
  RETURN order_num;
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- STORAGE BUCKETS
-- ================================================
-- Note: You'll create these in the Supabase UI (next step)
```

4. **Click "Run"** (bottom right)
5. **You should see:** "Success. No rows returned"

#### Step 1.4: Create Storage Buckets

1. **Go to Storage** (in left sidebar)
2. **Click "New Bucket"**
3. **Create these 3 buckets:**

   **Bucket 1: photos**
   - Name: `photos`
   - Public: ✅ Yes (make bucket public)
   - Click "Create"

   **Bucket 2: blog-images**
   - Name: `blog-images`
   - Public: ✅ Yes
   - Click "Create"

   **Bucket 3: site-assets**
   - Name: `site-assets`
   - Public: ✅ Yes
   - Click "Create"

4. **Set Storage Policies** (for each bucket):
   - Click bucket name
   - Go to "Policies" tab
   - Click "New Policy"
   - Template: "Enable read for everyone"
   - Click "Review" → "Save Policy"

#### Step 1.5: Create Admin User

1. **Go to Authentication** (in left sidebar)
2. **Click "Add User"**
3. **Fill in:**
   - Email: your email
   - Password: create a strong password
   - Auto Confirm User: ✅ Yes
4. **Click "Create User"**
5. **Copy the User ID** (looks like: `a1b2c3d4-...`)

6. **Go back to SQL Editor**
7. **Run this query** (replace USER_ID with your actual ID):

```sql
-- Make yourself an admin
INSERT INTO public.profiles (id, email, full_name, role)
VALUES (
  'YOUR_USER_ID_HERE',  -- Replace this!
  'your@email.com',      -- Replace this!
  'Eugene Akiwumi',      -- Your name
  'admin'
);
```

✅ **Supabase setup complete!**

---

### PHASE 2: STRIPE SETUP (Payments)

#### Step 2.1: Get Stripe Keys

1. **Go to Stripe Dashboard:** https://dashboard.stripe.com/
2. **Click "Developers"** (top right)
3. **Click "API Keys"**
4. **You'll see:**
   - **Publishable key** (starts with `pk_test_...`)
   - **Secret key** (click "Reveal" - starts with `sk_test_...`)
5. **Copy both** (you'll need them later)

#### Step 2.2: Configure Webhook (Later - after deployment)

*We'll come back to this after deploying to Vercel*

---

### PHASE 3: PROJECT INITIALIZATION

#### Step 3.1: Create Next.js Project

Open terminal and run:

```bash
# Create the project
npx create-next-app@latest akiwumi-photo

# When prompted, answer:
✔ Would you like to use TypeScript? Yes
✔ Would you like to use ESLint? Yes
✔ Would you like to use Tailwind CSS? Yes
✔ Would you like to use `src/` directory? Yes
✔ Would you like to use App Router? Yes
✔ Would you like to customize the default import alias? No

# Navigate into project
cd akiwumi-photo
```

#### Step 3.2: Install Dependencies

```bash
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
npm install stripe @stripe/stripe-js
npm install resend
npm install react-hook-form zod
npm install lucide-react class-variance-authority clsx tailwind-merge
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-select @radix-ui/react-toast
npm install react-markdown remark-gfm
npm install date-fns
npm install sharp # For image optimization

# Dev dependencies
npm install -D @types/node @types/react @types/react-dom
```

#### Step 3.3: Create Environment Variables

Create a file called `.env.local` in the root directory:

```bash
# Create the file
touch .env.local
```

Open `.env.local` and add:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx  # Leave empty for now

# Email (Resend)
RESEND_API_KEY=re_xxxxx  # Get from resend.com

# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3000  # Change to your domain after deploy
```

**⚠️ IMPORTANT:**
- Replace all `xxxxx` values with your actual keys
- NEVER commit `.env.local` to git
- Add `.env.local` to `.gitignore` (Next.js does this by default)

---

### PHASE 4: BUILD THE WEBSITE

#### Step 4.1: File Structure Setup

Create all the necessary folders:

```bash
# In your project root (akiwumi-photo/)
mkdir -p src/components/{ui,home,gallery,shop,blog,admin,shared}
mkdir -p src/lib/{supabase,stripe}
mkdir -p src/app/{admin,api}
mkdir -p public/images
```

---

## 📝 COMPONENT CODE - COPY TO CURSOR

Now, I'll provide you with all the code. **Copy this entire section into Cursor** and ask it to:

> "Build this photography website according to these specifications. Create all files in the correct locations as specified in the file paths."

---

### 🎨 CORE CONFIGURATION FILES

#### `src/lib/supabase/client.ts`
```typescript
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'

// Client-side Supabase client (for browser)
export const createBrowserClient = () => {
  return createClientComponentClient()
}

// Server-side Supabase client (for admin operations)
export const createAdminClient = () => {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )
}
```

#### `src/lib/supabase/server.ts`
```typescript
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export const createServerClient = () => {
  const cookieStore = cookies()
  return createServerComponentClient({ cookies: () => cookieStore })
}
```

#### `src/lib/stripe.ts`
```typescript
import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
  typescript: true,
})
```

#### `src/lib/utils.ts`
```typescript
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim()
}
```

---

### 🏗️ DATABASE TYPES

#### `src/types/database.ts`
```typescript
export type Collection = {
  id: string
  slug: string
  title: string
  description: string | null
  cover_image_url: string | null
  seo_title: string | null
  seo_description: string | null
  published: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export type Photo = {
  id: string
  title: string
  slug: string
  description: string | null
  story: string | null
  image_url: string
  thumbnail_url: string | null
  location: string | null
  year: number | null
  camera: string | null
  film_type: string | null
  is_for_sale: boolean
  edition_size: number | null
  edition_sold: number
  price_small: number | null
  price_medium: number | null
  price_large: number | null
  size_small_width: number | null
  size_small_height: number | null
  size_medium_width: number | null
  size_medium_height: number | null
  size_large_width: number | null
  size_large_height: number | null
  seo_title: string | null
  seo_description: string | null
  alt_text: string | null
  collection_id: string | null
  featured: boolean
  published: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export type BlogPost = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  content: string
  cover_image_url: string | null
  seo_title: string | null
  seo_description: string | null
  published: boolean
  featured: boolean
  publish_date: string | null
  author_id: string | null
  created_at: string
  updated_at: string
}

export type Order = {
  id: string
  order_number: string
  customer_email: string
  customer_name: string | null
  shipping_address: any
  items: any
  subtotal: number
  shipping: number
  tax: number
  total: number
  currency: string
  stripe_payment_intent_id: string | null
  stripe_session_id: string | null
  payment_status: string
  paid_at: string | null
  fulfillment_status: string
  tracking_number: string | null
  shipped_at: string | null
  delivered_at: string | null
  customer_note: string | null
  admin_note: string | null
  created_at: string
  updated_at: string
}

export type NewsletterSubscriber = {
  id: string
  email: string
  name: string | null
  subscribed: boolean
  subscribed_at: string
  unsubscribed_at: string | null
  source: string | null
  tags: string[] | null
  created_at: string
}
```

---

### 🎨 UI COMPONENTS (Shadcn-style)

**Tell Cursor:** "Create these base UI components in `src/components/ui/`. These are reusable components for buttons, inputs, cards, etc."

#### `src/components/ui/button.tsx`
```typescript
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-black text-white hover:bg-black/90",
        outline: "border border-black bg-transparent hover:bg-black hover:text-white",
        ghost: "hover:bg-black/10",
        link: "text-black underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
```

#### `src/components/ui/input.tsx`
```typescript
import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
```

#### `src/components/ui/textarea.tsx`
```typescript
import * as React from "react"
import { cn } from "@/lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
```

---

### 🏠 HOMEPAGE LAYOUT & COMPONENTS

**Tell Cursor:** "Create the homepage with hero section, featured collections, about preview, and newsletter signup"

#### `src/app/page.tsx` (Homepage)
```typescript
import { createServerClient } from '@/lib/supabase/server'
import { Hero } from '@/components/home/Hero'
import { FeaturedCollections } from '@/components/home/FeaturedCollections'
import { FeaturedPhotos } from '@/components/home/FeaturedPhotos'
import { AboutPreview } from '@/components/home/AboutPreview'
import { NewsletterSignup } from '@/components/home/NewsletterSignup'

export default async function HomePage() {
  const supabase = createServerClient()
  
  // Fetch featured content
  const { data: featuredPhotos } = await supabase
    .from('photos')
    .select('*')
    .eq('published', true)
    .eq('featured', true)
    .order('sort_order')
    .limit(6)
  
  const { data: collections } = await supabase
    .from('collections')
    .select('*')
    .eq('published', true)
    .order('sort_order')
    .limit(4)

  return (
    <div className="min-h-screen">
      <Hero />
      <FeaturedCollections collections={collections || []} />
      <FeaturedPhotos photos={featuredPhotos || []} />
      <AboutPreview />
      <NewsletterSignup />
    </div>
  )
}
```

#### `src/components/home/Hero.tsx`
```typescript
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section className="relative h-screen flex items-center justify-center bg-black text-white">
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{ backgroundImage: 'url(/images/hero-bg.jpg)' }}
      />
      <div className="relative z-10 text-center px-4 max-w-4xl">
        <h1 className="text-5xl md:text-7xl font-bold mb-6">
          Capturing Stories Through the Lens
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-gray-300">
          Fine art photography that transcends the moment
        </p>
        <div className="flex gap-4 justify-center">
          <Button asChild size="lg">
            <Link href="/collections">View Collections</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="bg-white/10 border-white text-white hover:bg-white hover:text-black">
            <Link href="/shop">Shop Prints</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
```

#### `src/components/home/NewsletterSignup.tsx`
```typescript
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function NewsletterSignup() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      if (res.ok) {
        setStatus('success')
        setMessage('Thanks for subscribing!')
        setEmail('')
      } else {
        setStatus('error')
        setMessage('Something went wrong. Please try again.')
      }
    } catch (error) {
      setStatus('error')
      setMessage('Something went wrong. Please try again.')
    }
  }

  return (
    <section className="py-20 bg-gray-100">
      <div className="container mx-auto px-4 max-w-2xl text-center">
        <h2 className="text-3xl font-bold mb-4">Stay Connected</h2>
        <p className="text-gray-600 mb-8">
          Get updates on new collections, exhibitions, and exclusive prints
        </p>
        
        <form onSubmit={handleSubmit} className="flex gap-4 max-w-md mx-auto">
          <Input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={status === 'loading'}
          />
          <Button type="submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
          </Button>
        </form>

        {message && (
          <p className={`mt-4 ${status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
            {message}
          </p>
        )}
      </div>
    </section>
  )
}
```

---

### 🛒 SHOP & CHECKOUT

**Tell Cursor:** "Create the shop page with product listings, individual product pages with size selection, and Stripe checkout integration"

#### `src/app/shop/page.tsx`
```typescript
import { createServerClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { formatPrice } from '@/lib/utils'

export default async function ShopPage() {
  const supabase = createServerClient()
  
  const { data: photos } = await supabase
    .from('photos')
    .select('*')
    .eq('published', true)
    .eq('is_for_sale', true)
    .order('sort_order')

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">Limited Edition Prints</h1>
      <p className="text-gray-600 mb-12 max-w-2xl">
        All prints are limited editions on archival Hahnemühle Photo Rag paper,
        hand-signed and numbered with certificate of authenticity.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {photos?.map((photo) => (
          <Link
            key={photo.id}
            href={`/shop/${photo.slug}`}
            className="group"
          >
            <div className="relative aspect-[4/5] mb-4 overflow-hidden bg-gray-100">
              <Image
                src={photo.thumbnail_url || photo.image_url}
                alt={photo.alt_text || photo.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <h3 className="font-semibold text-lg mb-1">{photo.title}</h3>
            <p className="text-sm text-gray-600 mb-2">
              {photo.year} • {photo.location}
            </p>
            <p className="text-sm text-gray-500 mb-2">
              Edition of {photo.edition_size} • {photo.edition_sold} sold
            </p>
            {photo.price_small && (
              <p className="font-semibold">From {formatPrice(photo.price_small)}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}
```

#### `src/app/shop/[slug]/page.tsx`
```typescript
import { createServerClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { formatPrice } from '@/lib/utils'
import { AddToCartButton } from '@/components/shop/AddToCartButton'

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const supabase = createServerClient()
  
  const { data: photo } = await supabase
    .from('photos')
    .select('*')
    .eq('slug', params.slug)
    .eq('published', true)
    .eq('is_for_sale', true)
    .single()

  if (!photo) return notFound()

  const sizes = [
    {
      name: 'Small',
      price: photo.price_small,
      dimensions: `${photo.size_small_width}×${photo.size_small_height}cm`,
      available: photo.edition_sold < (photo.edition_size || 0)
    },
    {
      name: 'Medium',
      price: photo.price_medium,
      dimensions: `${photo.size_medium_width}×${photo.size_medium_height}cm`,
      available: photo.edition_sold < (photo.edition_size || 0)
    },
    {
      name: 'Large',
      price: photo.price_large,
      dimensions: `${photo.size_large_width}×${photo.size_large_height}cm`,
      available: photo.edition_sold < (photo.edition_size || 0)
    },
  ].filter(s => s.price)

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image */}
        <div className="relative aspect-[4/5] bg-gray-100">
          <Image
            src={photo.image_url}
            alt={photo.alt_text || photo.title}
            fill
            className="object-contain"
            priority
          />
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-4xl font-bold mb-4">{photo.title}</h1>
          
          <div className="text-gray-600 mb-6">
            <p>{photo.location} • {photo.year}</p>
            {photo.camera && <p>Camera: {photo.camera}</p>}
          </div>

          <div className="mb-8">
            <p className="font-semibold mb-2">Edition Information</p>
            <p className="text-gray-600">
              Limited edition of {photo.edition_size}
            </p>
            <p className="text-gray-600">
              {photo.edition_size - photo.edition_sold} remaining
            </p>
          </div>

          {photo.story && (
            <div className="mb-8">
              <h2 className="font-semibold text-xl mb-2">The Story</h2>
              <p className="text-gray-700 whitespace-pre-line">{photo.story}</p>
            </div>
          )}

          <div className="mb-8">
            <h2 className="font-semibold text-xl mb-4">Select Size</h2>
            <div className="space-y-3">
              {sizes.map((size) => (
                <div key={size.name} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold">{size.name}</span>
                    <span className="font-bold">{formatPrice(size.price!)}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{size.dimensions}</p>
                  <AddToCartButton
                    photoId={photo.id}
                    photoTitle={photo.title}
                    size={size.name}
                    price={size.price!}
                    imageUrl={photo.thumbnail_url || photo.image_url}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-8 text-sm text-gray-600">
            <h3 className="font-semibold mb-2">Print Specifications</h3>
            <ul className="space-y-1">
              <li>• Archival pigment print on Hahnemühle Photo Rag paper</li>
              <li>• Hand-signed and numbered</li>
              <li>• Certificate of authenticity included</li>
              <li>• 2-3cm white border (not included in listed dimensions)</li>
              <li>• Ships carefully packaged in protective tube</li>
              <li>• Framing available upon request</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
```

#### `src/components/shop/AddToCartButton.tsx`
```typescript
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

type Props = {
  photoId: string
  photoTitle: string
  size: string
  price: number
  imageUrl: string
}

export function AddToCartButton({ photoId, photoTitle, size, price, imageUrl }: Props) {
  const [loading, setLoading] = useState(false)

  const handlePurchase = async () => {
    setLoading(true)

    try {
      // Create Stripe Checkout Session
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{
            photoId,
            title: photoTitle,
            size,
            price,
            imageUrl,
            quantity: 1,
          }]
        }),
      })

      const { sessionId } = await res.json()

      // Redirect to Stripe Checkout
      const stripe = await stripePromise
      await stripe?.redirectToCheckout({ sessionId })
    } catch (error) {
      console.error('Purchase error:', error)
      alert('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button 
      onClick={handlePurchase} 
      disabled={loading}
      className="w-full"
    >
      {loading ? 'Processing...' : `Purchase - ${size}`}
    </Button>
  )
}
```

#### `src/app/api/checkout/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

export async function POST(req: NextRequest) {
  try {
    const { items } = await req.json()

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: items.map((item: any) => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${item.title} - ${item.size}`,
            images: [item.imageUrl],
            description: 'Limited edition fine art print',
          },
          unit_amount: item.price, // in cents
        },
        quantity: item.quantity,
      })),
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/shop/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/shop`,
      shipping_address_collection: {
        allowed_countries: ['US', 'CA', 'GB', 'AU'], // Add more as needed
      },
      metadata: {
        items: JSON.stringify(items),
      },
    })

    return NextResponse.json({ sessionId: session.id })
  } catch (error: any) {
    console.error('Checkout error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
```

#### `src/app/api/webhook/route.ts` (Stripe Webhook)
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/client'
import { headers } from 'next/headers'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = headers().get('stripe-signature')!

  let event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  const supabase = createAdminClient()

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object

    // Create order in database
    const items = JSON.parse(session.metadata?.items || '[]')
    
    await supabase.from('orders').insert({
      order_number: `AKI-${Date.now()}`, // Simplified; use the function in production
      customer_email: session.customer_details?.email,
      customer_name: session.customer_details?.name,
      shipping_address: session.shipping_details,
      items,
      subtotal: session.amount_subtotal,
      shipping: session.total_details?.amount_shipping || 0,
      tax: session.total_details?.amount_tax || 0,
      total: session.amount_total,
      stripe_payment_intent_id: session.payment_intent as string,
      stripe_session_id: session.id,
      payment_status: 'paid',
      paid_at: new Date().toISOString(),
    })

    // Update edition sold count
    for (const item of items) {
      await supabase.rpc('increment', {
        table_name: 'photos',
        row_id: item.photoId,
        column_name: 'edition_sold',
      })
    }

    // TODO: Send confirmation email
  }

  return NextResponse.json({ received: true })
}
```

---

### 🔐 ADMIN DASHBOARD

**Tell Cursor:** "Create a protected admin dashboard with authentication, photo upload, collection management, blog editor, order management, and newsletter management"

#### `src/app/admin/layout.tsx`
```typescript
import { createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/AdminSidebar'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createServerClient()
  
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session) {
    redirect('/admin/login')
  }

  // Check if user is admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single()

  if (profile?.role !== 'admin') {
    redirect('/')
  }

  return (
    <div className="flex h-screen">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto bg-gray-50 p-8">
        {children}
      </main>
    </div>
  )
}
```

#### `src/components/admin/AdminSidebar.tsx`
```typescript
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  LayoutDashboard, 
  Image, 
  FolderOpen, 
  FileText, 
  ShoppingBag, 
  Mail, 
  Settings,
  LogOut
} from 'lucide-react'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/photos', label: 'Photos', icon: Image },
  { href: '/admin/collections', label: 'Collections', icon: FolderOpen },
  { href: '/admin/blog', label: 'Blog', icon: FileText },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/newsletter', label: 'Newsletter', icon: Mail },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-black text-white p-6">
      <h1 className="text-2xl font-bold mb-8">Admin Panel</h1>
      
      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                isActive ? 'bg-white text-black' : 'hover:bg-white/10'
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <button
        onClick={() => {/* TODO: logout handler */}}
        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 mt-8 w-full"
      >
        <LogOut className="w-5 h-5" />
        <span>Logout</span>
      </button>
    </aside>
  )
}
```

#### `src/app/admin/page.tsx` (Admin Dashboard)
```typescript
import { createServerClient } from '@/lib/supabase/server'

export default async function AdminDashboard() {
  const supabase = createServerClient()
  
  // Fetch stats
  const { count: photosCount } = await supabase
    .from('photos')
    .select('*', { count: 'exact', head: true })

  const { count: ordersCount } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })

  const { count: subscribersCount } = await supabase
    .from('newsletter_subscribers')
    .select('*', { count: 'exact', head: true })
    .eq('subscribed', true)

  const { data: recentOrders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600 mb-2">Total Photos</p>
          <p className="text-3xl font-bold">{photosCount}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600 mb-2">Total Orders</p>
          <p className="text-3xl font-bold">{ordersCount}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600 mb-2">Newsletter Subscribers</p>
          <p className="text-3xl font-bold">{subscribersCount}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Recent Orders</h2>
        <div className="space-y-4">
          {recentOrders?.map((order) => (
            <div key={order.id} className="flex justify-between items-center border-b pb-4">
              <div>
                <p className="font-semibold">{order.order_number}</p>
                <p className="text-sm text-gray-600">{order.customer_email}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">${(order.total / 100).toFixed(2)}</p>
                <p className="text-sm text-gray-600">{order.payment_status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
```

#### `src/app/admin/photos/page.tsx` (Photo Management)
```typescript
import { createServerClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

export default async function AdminPhotosPage() {
  const supabase = createServerClient()
  
  const { data: photos } = await supabase
    .from('photos')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Photos</h1>
        <Button asChild>
          <Link href="/admin/photos/new">
            <Plus className="w-4 h-4 mr-2" />
            Add Photo
          </Link>
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Image</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">For Sale</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {photos?.map((photo) => (
              <tr key={photo.id}>
                <td className="px-6 py-4">
                  <div className="relative w-16 h-16 bg-gray-100">
                    <Image
                      src={photo.thumbnail_url || photo.image_url}
                      alt={photo.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="font-medium">{photo.title}</p>
                  <p className="text-sm text-gray-500">{photo.slug}</p>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    photo.published 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {photo.published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    photo.is_for_sale 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {photo.is_for_sale ? 'Yes' : 'No'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/admin/photos/${photo.id}`}>Edit</Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

---

## ✅ WHAT TO TELL CURSOR

Copy this entire guide and say:

> "Build a complete photography portfolio website with e-commerce using this tech stack:
> 
> - Next.js 14 (App Router) + TypeScript + Tailwind CSS
> - Supabase for database, auth, and storage
> - Stripe for payments
> - Deployed on Vercel
> 
> Create all the files specified in this guide, including:
> 
> 1. Supabase database schema (already created in Supabase dashboard)
> 2. All page routes (homepage, shop, collections, blog, admin dashboard)
> 3. All components (UI components, home sections, shop components, admin panels)
> 4. API routes (Stripe checkout, webhooks, newsletter)
> 5. Authentication and admin protection
> 6. Image upload functionality using Supabase Storage
> 7. Full responsive design
> 
> Follow the file structure exactly as shown. Use the component code provided as reference. Make sure all environment variables are properly configured in .env.local.
> 
> After building, I'll need:
> - Photo upload with drag-and-drop
> - Rich text editor for blog posts
> - SEO meta tag management
> - Order management dashboard
> - Newsletter export functionality
> 
> Build this as a production-ready application with proper error handling, loading states, and TypeScript types."

---

## 🚀 DEPLOYMENT TO VERCEL

### Step 1: Push to GitHub

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit - Akiwumi Photography Website"

# Create repo on GitHub, then:
git remote add origin https://github.com/yourusername/akiwumi-photo.git
git push -u origin main
```

### Step 2: Deploy to Vercel

1. **Go to:** https://vercel.com/
2. **Click:** "Add New" → "Project"
3. **Import** your GitHub repository
4. **Configure:**
   - Framework Preset: Next.js (auto-detected)
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `.next`
5. **Add Environment Variables:**
   - Click "Environment Variables"
   - Add ALL variables from your `.env.local` file
   - CHANGE `NEXT_PUBLIC_SITE_URL` to your Vercel URL
6. **Click:** "Deploy"
7. **Wait** 2-3 minutes for deployment

### Step 3: Configure Stripe Webhook

1. **Copy your Vercel URL** (e.g., `https://akiwumi-photo.vercel.app`)
2. **Go to Stripe Dashboard** → Developers → Webhooks
3. **Click:** "Add endpoint"
4. **Endpoint URL:** `https://your-vercel-url.vercel.app/api/webhook`
5. **Events to send:** Select `checkout.session.completed`
6. **Click:** "Add endpoint"
7. **Copy the "Signing secret"** (starts with `whsec_...`)
8. **Go back to Vercel** → Your Project → Settings → Environment Variables
9. **Add:** `STRIPE_WEBHOOK_SECRET` with the signing secret
10. **Redeploy** your application

✅ **You're live!**

---

## 📚 ADDITIONAL FEATURES TO ADD (Phase 2)

**Tell Cursor to add these after the core site is working:**

### 1. Image Upload with Drag-and-Drop
```
"Add a drag-and-drop image upload component in the admin photo form using react-dropzone.
Upload images to Supabase Storage bucket 'photos'.
Generate thumbnails automatically using sharp.
Show upload progress."
```

### 2. Rich Text Blog Editor
```
"Add a rich text editor for blog posts using TipTap or React Quill.
Support markdown, images, headings, lists, and links.
Save as HTML in the database."
```

### 3. SEO Sitemap & robots.txt
```
"Generate a dynamic sitemap.xml that includes all published photos, collections, and blog posts.
Create robots.txt file.
Add JSON-LD structured data for photos and blog posts."
```

### 4. Email Notifications
```
"Use Resend to send:
- Order confirmation emails to customers
- New order notifications to admin
- Newsletter welcome email
- Contact form notification to admin"
```

### 5. Image Gallery Lightbox
```
"Add a lightbox component for viewing photos in fullscreen.
Support keyboard navigation (arrow keys).
Include zoom functionality."
```

---

## 🐛 TROUBLESHOOTING

### "Module not found" errors
```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
npm run dev
```

### Supabase connection issues
- Check `.env.local` has correct URLs and keys
- Verify RLS policies in Supabase dashboard
- Check browser console for specific error messages

### Stripe webhook not working
- Make sure webhook URL is correct
- Verify signing secret in environment variables
- Check webhook logs in Stripe dashboard
- Test with Stripe CLI first:
```bash
stripe listen --forward-to localhost:3000/api/webhook
```

### Images not displaying
- Check Supabase Storage bucket is public
- Verify image URLs are correct
- Check CORS settings in Supabase
- Make sure `next.config.js` has proper image domains:
```js
module.exports = {
  images: {
    domains: ['xxxxx.supabase.co'],
  },
}
```

---

## 📧 NEED HELP?

If Cursor gets confused or makes errors:

1. **Be specific:** "Fix the TypeScript error in src/app/shop/page.tsx line 23"
2. **Share errors:** Copy the exact error message
3. **One thing at a time:** Don't ask to fix multiple issues at once
4. **Reference the guide:** "Follow the component structure in the guide for AdminSidebar"

---

## ✅ CHECKLIST - BEFORE LAUNCH

- [ ] All environment variables set in Vercel
- [ ] Stripe webhook configured and tested
- [ ] Admin user created in Supabase
- [ ] At least 3 photos uploaded and published
- [ ] At least 1 collection created
- [ ] About page content added
- [ ] Contact form tested
- [ ] Newsletter signup tested
- [ ] Test purchase completed successfully
- [ ] Mobile responsiveness checked
- [ ] SEO meta tags added to all pages
- [ ] Analytics installed (Google Analytics)
- [ ] Favicon and social preview images added
- [ ] 404 and error pages created
- [ ] Terms & Privacy Policy pages added (if selling)

---

## 🎉 YOU'RE DONE!

Your photography website is now live with:
✅ Beautiful portfolio galleries
✅ E-commerce with Stripe
✅ Admin dashboard
✅ Blog system
✅ Newsletter management
✅ SEO optimization
✅ Mobile responsive
✅ Professional design

**Next steps:**
1. Upload your photos
2. Create your collections
3. Write your first blog post
4. Share your website!

Good luck, Eugene! 🚀📸
