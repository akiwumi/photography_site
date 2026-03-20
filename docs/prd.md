# Product Requirements Document — Akiwumi Photography

**Document Version:** 1.0
**Last Updated:** 2026-03-20
**Status:** Ready for Implementation
**Target Coding Agent:** Cursor with Claude

---

## Table of Contents

1. [Overview](#overview)
2. [Technical Architecture](#technical-architecture)
3. [Data Model](#data-model)
4. [API Specification](#api-specification)
5. [User Stories](#user-stories)
6. [Functional Requirements](#functional-requirements)
7. [Non-Functional Requirements](#non-functional-requirements)
8. [UI/UX Requirements](#uiux-requirements)
9. [Design System](#design-system)
10. [Auth Implementation](#auth-implementation)
11. [Payment Integration](#payment-integration)
12. [Email Integration](#email-integration)
13. [Edge Cases & Error Handling](#edge-cases--error-handling)
14. [Dependencies & Integrations](#dependencies--integrations)
15. [Out of Scope](#out-of-scope)
16. [Open Questions](#open-questions)

---

## Overview

### Product Summary

Akiwumi Photography is a fine art photography portfolio and limited edition print e-commerce platform. It serves as the definitive online gallery for photographer Eugene Akiwumi, enabling collectors to discover thematic photo collections, read the stories behind each image, and purchase numbered limited edition prints directly from the artist.

The product combines three core experiences:
1. **Public Portfolio** — Curated collections organized by narrative theme with museum-quality photography and storytelling
2. **E-Commerce Storefront** — Limited edition print sales with size options, transparent edition tracking, and Stripe checkout
3. **Admin Dashboard** — Content management system for photos, collections, blog posts, orders, and site settings

### Objective

**Primary Goal:** Generate 5–10 print orders within 90 days of launch, producing at least $2,000 in revenue while establishing the site as Eugene's credible, permanent online presence.

**Secondary Goals:**
- Build an engaged newsletter list of 500+ subscribers by month 6
- Drive 3,000–5,000 monthly unique visitors through organic search and content
- Establish blog content as a traffic acquisition engine
- Create a seamless, premium purchasing experience that converts casual browsers into collectors

### Market Differentiation

Unlike generic portfolio templates (Squarespace, Format) that offer no e-commerce and marketplace solutions (Saatchi Art, Artsy) that dilute the artist's brand through commission-heavy middleman models, Akiwumi Photography provides a bespoke experience where:

- Every collection is tied to a narrative that transforms browsing from viewing images to experiencing a body of work
- Limited editions are transparent — collectors see exactly how many editions remain before purchase
- Purchasing happens directly from the artist with no marketplace intermediary or brand dilution
- The entire design and editorial voice reflects the individual artist, not a template

This is defensible because it's labor-intensive to replicate. The value isn't in the technology—it's in the combination of unique artistic vision, deep narrative content, and a premium purchasing experience tailored to one artist's work.

### Magic Moment

A visitor discovers the "Diplomatic Childhood" collection, reads the personal narrative introduction that provides context for the series, scrolls through evocative photographs from the collection, clicks into one that resonates emotionally, reads the story behind that specific image, sees it's currently "Edition 7 of 15 remaining" (scarcity is real and visible), selects a medium size print, and completes checkout in under 3 minutes through a seamless Stripe experience. They receive a warm confirmation email that acknowledges the edition number they've acquired. This experience — from discovery through purchase — feels like acquiring a piece of narrative, not clicking "add to cart."

### Success Criteria

**90-Day Targets:**
- 5–10 print orders placed
- $2,000+ in gross revenue
- 200+ newsletter subscribers
- 1,000+ unique monthly visitors
- All core features live and functioning

**6-Month Targets:**
- 15–20 monthly print orders
- $2,000–4,000 monthly revenue
- 500+ newsletter subscribers
- 3,000–5,000 monthly unique visitors
- At least 8 published blog posts
- Demonstrated organic search traffic growth

**Qualitative Metrics:**
- Collectors express confidence in purchasing limited edition prints online
- Site communicates Eugene's artistic vision clearly
- Navigation is intuitive (no confusion about where content is)
- Admin dashboard is usable without developer assistance

---

## Technical Architecture

### Architecture Overview

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser<br/>Next.js App]
        IMG[Image Optimization<br/>next/image]
    end

    subgraph "Edge & Deployment"
        VERCEL[Vercel<br/>CDN & Hosting]
    end

    subgraph "Backend & Database"
        SUPABASE[Supabase<br/>PostgreSQL Database]
        STORAGE[Supabase Storage<br/>Image Bucket]
        AUTH[Supabase Auth<br/>JWT Tokens]
    end

    subgraph "External Services"
        STRIPE[Stripe<br/>Payment Processing]
        RESEND[Resend<br/>Email Service]
    end

    WEB -->|API Calls| VERCEL
    WEB -->|RLS Queries| SUPABASE
    WEB -->|Image URLs| STORAGE
    WEB -->|Checkout| STRIPE
    VERCEL -->|API Routes| SUPABASE
    VERCEL -->|Webhooks| STRIPE
    STRIPE -->|Webhooks| VERCEL
    VERCEL -->|Send Email| RESEND
    VERCEL -->|Image Upload| STORAGE
```

### Tech Stack Overview

| Layer | Technology | Purpose | Notes |
|-------|-----------|---------|-------|
| **Frontend Framework** | Next.js 14 (App Router) | React-based SSR/SSG framework | SEO optimization, image optimization, API routes, deployment simplicity |
| **Styling** | Tailwind CSS v4 | Utility-first CSS framework | Rapid consistent styling, responsive design |
| **Database** | Supabase PostgreSQL | Relational database with full schema | Auto-managed backups, Row-Level Security (RLS), real-time subscriptions |
| **Authentication** | Supabase Auth | Admin-only JWT token authentication | No public user accounts; admin-only dashboard access |
| **File Storage** | Supabase Storage | Cloud object storage for images | Public photo, blog image, and asset buckets |
| **Payment Processing** | Stripe | PCI-compliant checkout and webhooks | Handles all payment logic; test mode for development |
| **Email Service** | Resend | Transactional email delivery | Newsletter signup, order confirmations, contact form notifications |
| **Hosting & CDN** | Vercel | Next.js deployment platform | Free tier, auto-scaling, global CDN, preview deployments |
| **Image Optimization** | Next.js Image component | Responsive image serving | Automatic compression, multiple formats (WebP), lazy loading |
| **ORM / Database Client** | Supabase JS Client | JavaScript interface to PostgreSQL | Row-level security enforcement, real-time subscriptions |

### Deployment & Infrastructure

**Production Environment:**
- **Frontend Hosting:** Vercel (free tier sufficient for MVP)
- **Database Hosting:** Supabase (free tier: 500MB database, 1GB storage)
- **Object Storage:** Supabase (free tier: 1GB total storage)
- **Domain:** Custom domain pointing to Vercel
- **SSL/HTTPS:** Automatic via Vercel

**Development Environment:**
- Local Next.js development server (`npm run dev`)
- Supabase local development (optional, via `supabase start` — uses Docker)
- Stripe test mode with test API keys

**Cost Estimate (First Year):**
- Vercel hosting: $0/month (free tier)
- Supabase database: $0–50/month (free tier covers MVP; scales on storage)
- Stripe: 2.9% + $0.30 per transaction (no monthly fee, only pay per sale)
- Resend email: $0/month (free tier: 3,000 emails/month; more than sufficient for initial subscriber base)
- Domain name: $10–15/year
- Total: $0–70/month before revenue; entirely variable after launch

### Integration Architecture

**Frontend → Backend:**
- Client-side Supabase JS SDK for authenticated queries (with RLS enforcing security)
- Next.js API routes (`/api/`) for backend-only operations (Stripe webhooks, server-side email)
- Standard REST API patterns; no GraphQL complexity needed

**Public Data Access (No Auth Required):**
- Published collections, photos, and blog posts via Supabase public SELECT policies
- Site settings visible to all
- Newsletter subscribers can be created without auth

**Admin Data Access (Auth Required):**
- Admin users (via Supabase Auth + profiles table role check) can manage all content
- RLS policies enforce role-based access
- Admin routes protected by middleware checking JWT token + admin role

**Payment Flow:**
- Frontend initiates Stripe Checkout session via `/api/checkout` route
- Stripe handles payment securely (PCI-compliant)
- Stripe webhook at `/api/webhook` confirms payment and updates order status
- Order created in database with `payment_status: 'paid'` and edition counts decremented

**Email Flow:**
- Transactional emails sent via Resend API from backend (`/api/` routes and scheduled functions)
- Newsletter signup via form submission to `/api/newsletter`
- Order confirmation emails sent after webhook confirms payment

### Repository Structure

```
akiwumi-photo/
├── src/
│   ├── app/                                    # Next.js App Router
│   │   ├── (public)/                          # Public-facing routes
│   │   │   ├── page.tsx                       # Homepage
│   │   │   ├── layout.tsx                     # Public layout (header, footer)
│   │   │   ├── about/page.tsx                 # About page
│   │   │   ├── collections/
│   │   │   │   ├── page.tsx                   # Collections listing
│   │   │   │   └── [slug]/
│   │   │   │       ├── page.tsx               # Individual collection
│   │   │   │       └── layout.tsx
│   │   │   ├── gallery/
│   │   │   │   ├── page.tsx                   # Full gallery (all photos)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx               # Individual photo detail
│   │   │   │       └── layout.tsx
│   │   │   ├── shop/
│   │   │   │   ├── page.tsx                   # Shop listing (all photos for sale)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx               # Product detail page
│   │   │   │       └── layout.tsx
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx                   # Blog listing
│   │   │   │   └── [slug]/
│   │   │   │       ├── page.tsx               # Individual blog post
│   │   │   │       └── layout.tsx
│   │   │   ├── contact/page.tsx               # Contact form page
│   │   │   └── checkout-success/page.tsx      # Stripe checkout success page
│   │   ├── admin/                             # Admin dashboard (protected)
│   │   │   ├── layout.tsx                     # Admin layout (sidebar, header)
│   │   │   ├── page.tsx                       # Admin dashboard home
│   │   │   ├── photos/
│   │   │   │   ├── page.tsx                   # Photos listing & management
│   │   │   │   ├── [id]/page.tsx              # Edit photo
│   │   │   │   └── new/page.tsx               # Create new photo
│   │   │   ├── collections/
│   │   │   │   ├── page.tsx                   # Collections management
│   │   │   │   ├── [id]/page.tsx              # Edit collection
│   │   │   │   └── new/page.tsx               # Create new collection
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx                   # Blog posts management
│   │   │   │   ├── [id]/page.tsx              # Edit blog post
│   │   │   │   └── new/page.tsx               # Create new blog post
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx                   # Orders listing
│   │   │   │   └── [id]/page.tsx              # Order detail & management
│   │   │   ├── newsletter/page.tsx            # Newsletter subscribers management
│   │   │   └── settings/page.tsx              # Site settings (SEO, contact email, etc.)
│   │   ├── api/                               # Next.js API routes (backend)
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts             # Admin login endpoint
│   │   │   │   └── logout/route.ts            # Admin logout endpoint
│   │   │   ├── checkout/route.ts              # Stripe checkout session creation
│   │   │   ├── webhook/route.ts               # Stripe webhook handler
│   │   │   ├── newsletter/route.ts            # Newsletter signup
│   │   │   ├── contact/route.ts               # Contact form submission
│   │   │   └── orders/[id]/route.ts           # Order status update (for admin)
│   │   └── middleware.ts                      # Request interceptor for auth
│   ├── components/
│   │   ├── ui/                                # Shadcn/UI or custom UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Form.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Tooltip.tsx
│   │   │   └── ...
│   │   ├── home/                              # Homepage sections
│   │   │   ├── HeroSection.tsx
│   │   │   ├── FeaturedCollections.tsx
│   │   │   ├── NewsletterSignup.tsx
│   │   │   └── ...
│   │   ├── collections/
│   │   │   ├── CollectionCard.tsx
│   │   │   ├── CollectionGrid.tsx
│   │   │   └── ...
│   │   ├── gallery/
│   │   │   ├── PhotoCard.tsx
│   │   │   ├── PhotoGrid.tsx
│   │   │   └── ...
│   │   ├── shop/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductGrid.tsx
│   │   │   ├── SizeSelector.tsx
│   │   │   ├── EditionInfo.tsx
│   │   │   └── ...
│   │   ├── blog/
│   │   │   ├── BlogPostCard.tsx
│   │   │   ├── BlogPostList.tsx
│   │   │   └── ...
│   │   ├── shared/
│   │   │   ├── Header.tsx                     # Navigation header
│   │   │   ├── Footer.tsx                     # Footer with links
│   │   │   ├── AdminNav.tsx                   # Admin sidebar navigation
│   │   │   ├── AdminHeader.tsx                # Admin top header
│   │   │   └── ...
│   │   └── admin/
│   │       ├── PhotoForm.tsx
│   │       ├── CollectionForm.tsx
│   │       ├── BlogPostForm.tsx
│   │       ├── OrderDetail.tsx
│   │       └── ...
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                      # Supabase JS client initialization
│   │   │   ├── server.ts                      # Supabase server client (for API routes)
│   │   │   ├── auth.ts                        # Auth helper functions
│   │   │   ├── photos.ts                      # Photo CRUD queries
│   │   │   ├── collections.ts                 # Collection CRUD queries
│   │   │   ├── blog.ts                        # Blog post CRUD queries
│   │   │   ├── orders.ts                      # Order CRUD queries
│   │   │   ├── newsletter.ts                  # Newsletter subscriber queries
│   │   │   └── ...
│   │   ├── stripe.ts                          # Stripe SDK initialization & helpers
│   │   ├── email.ts                           # Resend SDK initialization & templates
│   │   ├── utils.ts                           # General utility functions
│   │   ├── constants.ts                       # App constants (URLs, timeouts, etc.)
│   │   ├── types.ts                           # TypeScript type definitions
│   │   └── validators.ts                      # Schema validation (Zod/Joi)
│   └── styles/
│       └── globals.css                        # Global CSS + Tailwind directives
├── public/
│   ├── images/
│   │   ├── logo.svg
│   │   └── ...
│   └── favicon.ico
├── supabase/
│   └── migrations/                            # (Optional) Database migrations
├── .env.local                                 # Environment variables (DO NOT COMMIT)
├── .env.example                               # Template for environment variables
├── .gitignore
├── next.config.js                             # Next.js configuration
├── tailwind.config.ts                         # Tailwind CSS configuration
├── tsconfig.json                              # TypeScript configuration
├── package.json
├── package-lock.json
└── README.md
```

### Security Considerations

**Row-Level Security (RLS):**
- All database tables have RLS enabled
- Public tables (`collections`, `photos`, `blog_posts`, `site_settings`) have public SELECT policies
- Admin-only tables (`orders`, `contact_submissions`, `newsletter_subscribers`) require authenticated admin role
- Admin role verified via `profiles.role = 'admin'` check

**Authentication:**
- Admin authentication via Supabase Auth (email + password)
- JWT token stored in HTTP-only cookie or localStorage
- Admin routes protected by middleware that validates JWT and admin role
- No public user accounts needed for MVP

**Payment Security:**
- All payment processing delegated to Stripe (PCI compliance handled by Stripe)
- No credit card data stored or transmitted via own servers
- Webhook signature verification to ensure Stripe authenticity

**Environment Variables:**
- Supabase URL and anon key are semi-public (safe for frontend)
- Supabase service_role key and Stripe secret key kept in environment variables only
- Never committed to git; loaded from `.env.local` in development and Vercel secrets in production

**CORS & API Security:**
- API routes only accept requests from own domain
- Rate limiting on critical endpoints (checkout, newsletter signup) to prevent abuse
- Input validation on all user-submitted forms

---

## Data Model

### Database Schema (PostgreSQL)

The complete schema is defined in Supabase with the following tables:

#### 1. profiles

Extends Supabase auth.users. Stores admin user metadata.

```sql
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**
- `id`: UUID (primary key, references auth.users)
- `email`: Email address (unique)
- `full_name`: Admin's full name
- `role`: Either 'user' or 'admin' (determines dashboard access)
- `created_at`: Timestamp
- `updated_at`: Auto-updated timestamp

**Access:** Admins only

#### 2. collections

Thematic groupings of photos (e.g., "Diplomatic Childhood", "Urban Narratives").

```sql
CREATE TABLE public.collections (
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
```

**Fields:**
- `id`: UUID (primary key)
- `slug`: URL-friendly identifier (e.g., "diplomatic-childhood")
- `title`: Display title
- `description`: Narrative introduction to the collection (supports markdown or rich text)
- `cover_image_url`: Featured image for collection card
- `seo_title`: SEO page title
- `seo_description`: SEO meta description
- `published`: Whether visible on public site
- `sort_order`: Display order on collections listing
- `created_at`, `updated_at`: Timestamps

**Access:** Public SELECT for published=true; admin full access

#### 3. photos

Individual photographs with e-commerce and metadata fields.

```sql
CREATE TABLE public.photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  story TEXT,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,

  -- Photo details
  location TEXT,
  year INTEGER,
  camera TEXT,
  film_type TEXT,

  -- E-commerce
  is_for_sale BOOLEAN DEFAULT false,
  edition_size INTEGER,
  edition_sold INTEGER DEFAULT 0,

  -- Pricing (in cents)
  price_small INTEGER,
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
```

**Fields:**
- `id`: UUID (primary key)
- `title`: Photo title
- `slug`: URL identifier (e.g., "accra-golden-hour")
- `description`: Short description
- `story`: Long-form narrative behind the photo (the "magic moment" story)
- `image_url`: Full-resolution image URL from Supabase Storage
- `thumbnail_url`: Optimized thumbnail for previews
- `location`: Where the photo was taken
- `year`: Year photographed
- `camera`: Equipment used
- `film_type`: Film stock or digital sensor info
- `is_for_sale`: Whether prints are available
- `edition_size`: Total number of prints in limited edition (e.g., 15)
- `edition_sold`: Number already sold
- `price_small/medium/large`: Prices in cents (e.g., 30000 = $300.00)
- `size_*_width/height`: Print dimensions in centimeters
- `seo_title`, `seo_description`, `alt_text`: SEO metadata
- `collection_id`: Foreign key to collections
- `featured`: Highlight on homepage
- `published`: Visible on public site
- `sort_order`: Display order within collection

**Access:** Public SELECT for published=true; admin full access

**Computed Fields (in application layer):**
- `edition_remaining`: `edition_size - edition_sold`
- `is_sold_out`: `edition_sold >= edition_size`
- `scarcity_label`: "Edition X of Y remaining"

#### 4. blog_posts

Blog articles for SEO and storytelling.

```sql
CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image_url TEXT,

  seo_title TEXT,
  seo_description TEXT,

  published BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  publish_date TIMESTAMP WITH TIME ZONE,

  author_id UUID REFERENCES public.profiles(id),

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**
- `id`: UUID (primary key)
- `slug`: URL identifier
- `title`: Blog title
- `excerpt`: Short summary (for listing)
- `content`: Full markdown/HTML body
- `cover_image_url`: Featured image for post
- `seo_title`, `seo_description`: SEO metadata
- `published`: Visible on public site
- `featured`: Pin to top of blog listing
- `publish_date`: Publication timestamp
- `author_id`: References admin user (Eugene)

**Access:** Public SELECT for published=true; admin full access

#### 5. newsletter_subscribers

Email list for marketing and engagement.

```sql
CREATE TABLE public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  subscribed BOOLEAN DEFAULT true,
  subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  unsubscribed_at TIMESTAMP WITH TIME ZONE,
  source TEXT,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**
- `id`: UUID (primary key)
- `email`: Subscriber email (unique)
- `name`: Optional name
- `subscribed`: Current subscription status
- `subscribed_at`: When they signed up
- `unsubscribed_at`: When they unsubscribed (if applicable)
- `source`: Where they signed up (e.g., "homepage", "blog", "checkout")
- `tags`: Array of tags for segmentation (e.g., ["collector", "buyer"])

**Access:** Anyone can INSERT (subscribe); admin can SELECT/UPDATE

#### 6. orders

Purchase records with payment and fulfillment tracking.

```sql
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
  stripe_session_id TEXT,
  payment_status TEXT DEFAULT 'pending',
  paid_at TIMESTAMP WITH TIME ZONE,

  fulfillment_status TEXT DEFAULT 'pending',
  tracking_number TEXT,
  shipped_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,

  customer_note TEXT,
  admin_note TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**
- `id`: UUID (primary key)
- `order_number`: Human-readable ID (e.g., "AKI-2026-001")
- `customer_email`, `customer_name`: Buyer info
- `shipping_address`: JSON object with address details
- `items`: JSON array of line items: `[{photo_id, size, price, edition_number}, ...]`
- `subtotal`: Price in cents
- `shipping`, `tax`: Additional costs in cents
- `total`: Final price in cents
- `stripe_payment_intent_id`: Stripe payment intent ID
- `stripe_session_id`: Stripe checkout session ID
- `payment_status`: 'pending', 'paid', 'failed', 'refunded'
- `paid_at`: When payment was confirmed
- `fulfillment_status`: 'pending', 'processing', 'shipped', 'delivered'
- `tracking_number`: Shipping carrier tracking ID
- `shipped_at`, `delivered_at`: Fulfillment timestamps
- `customer_note`: Buyer notes (e.g., gift message)
- `admin_note`: Internal notes for Eugene

**Access:** Admin only

**Trigger:** When payment_status changes to 'paid', decrement photo.edition_sold by number of items ordered

#### 7. contact_submissions

Contact form inquiries.

```sql
CREATE TABLE public.contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  inquiry_type TEXT,
  read BOOLEAN DEFAULT false,
  replied BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**
- `id`: UUID (primary key)
- `name`: Sender name
- `email`: Sender email
- `subject`: Email subject
- `message`: Email body
- `inquiry_type`: Category (e.g., "commission", "print_purchase", "exhibition", "general")
- `read`: Whether admin has viewed
- `replied`: Whether admin has responded
- `created_at`: Submission timestamp

**Access:** Anyone can INSERT; admin can SELECT/UPDATE

#### 8. site_settings

Configuration key-value store for site-wide settings.

```sql
CREATE TABLE public.site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value JSONB,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**
- `id`: UUID (primary key)
- `key`: Setting name (e.g., "seo_home_title", "contact_email")
- `value`: JSON value (supports any data type)
- `updated_at`: Last modified timestamp

**Default Settings:**
- `seo_home_title`: Homepage SEO title
- `seo_home_description`: Homepage SEO description
- `contact_email`: Email address for contact form notifications
- `instagram_url`: Instagram profile link
- `newsletter_enabled`: Whether newsletter signup is active

**Access:** Public SELECT; admin UPDATE

### Indexes

```sql
CREATE INDEX idx_photos_collection ON public.photos(collection_id);
CREATE INDEX idx_photos_published ON public.photos(published);
CREATE INDEX idx_photos_featured ON public.photos(featured);
CREATE INDEX idx_photos_slug ON public.photos(slug);
CREATE INDEX idx_collections_published ON public.collections(published);
CREATE INDEX idx_blog_published ON public.blog_posts(published);
CREATE INDEX idx_blog_slug ON public.blog_posts(slug);
CREATE INDEX idx_orders_customer_email ON public.orders(customer_email);
CREATE INDEX idx_orders_payment_status ON public.orders(payment_status);
```

### Relationships & Cascade Rules

- **photos → collections:** Foreign key with `ON DELETE SET NULL` (photo not deleted if collection removed)
- **blog_posts → profiles:** Foreign key (author reference; admin can be deleted)
- **orders:** Standalone; items stored as JSONB snapshot (no foreign key to photos, preserving historical pricing)

---

## API Specification

### Overview

All APIs follow REST conventions using Next.js App Router (`src/app/api/` routes). Authentication uses Supabase JWT tokens. Rate limiting applies to public endpoints.

### Authentication

**Admin JWT Token:**
- Obtained via Supabase Auth login
- Stored in HTTP-only cookie or localStorage
- Included in Authorization header: `Authorization: Bearer <JWT_TOKEN>`
- Validated on every admin request via middleware

**Public Endpoints:**
- No authentication required
- Supabase RLS policies enforce public access

### API Routes

#### Authentication Routes

**POST /api/auth/login**

Admin login.

**Request:**
```json
{
  "email": "admin@akiwumiphoto.com",
  "password": "secure_password_here"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "admin@akiwumiphoto.com",
    "role": "admin"
  },
  "token": "eyJhbGc..."
}
```

**Response (Failure - 401):**
```json
{
  "success": false,
  "error": "Invalid email or password"
}
```

**Implementation:**
- Call `supabase.auth.signInWithPassword(email, password)`
- Return JWT token and user info
- Set HTTP-only cookie with token

---

**POST /api/auth/logout**

Admin logout.

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Implementation:**
- Clear JWT token cookie
- Call `supabase.auth.signOut()`

---

#### Checkout Route

**POST /api/checkout**

Initiate Stripe checkout session.

**Request:**
```json
{
  "items": [
    {
      "photoId": "uuid",
      "size": "medium",
      "price": 50000
    }
  ],
  "successUrl": "https://akiwumiphoto.com/checkout-success",
  "cancelUrl": "https://akiwumiphoto.com/shop"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "sessionId": "cs_test_...",
  "clientSecret": "pi_test_...",
  "url": "https://checkout.stripe.com/..."
}
```

**Response (Failure - 400):**
```json
{
  "success": false,
  "error": "Item not found or out of stock"
}
```

**Implementation:**
- Validate items exist and are in stock (edition_remaining > 0)
- Create Stripe checkout session with line items
- Store session ID and photo IDs in memory for webhook correlation
- Return checkout URL for client-side redirect

**Rate Limit:** 10 requests per minute per IP

---

**POST /api/webhook**

Stripe webhook handler for payment confirmations.

**Signature:** Stripe sends signed webhook events; validate signature with `stripe.webhooks.constructEvent()`

**Events Handled:**
- `checkout.session.completed`: Order confirmed and paid
- `charge.refunded`: Process refunds (mark order as refunded)

**On checkout.session.completed:**
1. Verify session belongs to site (custom metadata)
2. Create order in database:
   - Generate order_number
   - Extract items from checkout session
   - Set payment_status = 'paid', paid_at = NOW()
   - Decrement photo.edition_sold for each item
3. Send order confirmation email to customer
4. Return 200 OK to Stripe

**Rate Limit:** None (Stripe will retry if not 200 OK)

---

#### Newsletter Route

**POST /api/newsletter**

Subscribe to newsletter.

**Request:**
```json
{
  "email": "collector@example.com",
  "name": "Alexandra",
  "source": "homepage"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Subscribed successfully"
}
```

**Response (Failure - 400):**
```json
{
  "success": false,
  "error": "Email already subscribed"
}
```

**Implementation:**
- Validate email format
- Check if email already exists (if subscribed=true, return success; if unsubscribed, reactivate)
- Insert or update newsletter_subscribers record
- Send welcome email

**Rate Limit:** 5 requests per minute per IP

---

#### Contact Route

**POST /api/contact**

Submit contact form.

**Request:**
```json
{
  "name": "Gallery Director",
  "email": "marcus@gallery.com",
  "subject": "Exhibition Opportunity",
  "message": "I'd love to feature your work...",
  "inquiryType": "exhibition"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Message sent successfully"
}
```

**Response (Failure - 400):**
```json
{
  "success": false,
  "error": "Missing required fields"
}
```

**Implementation:**
- Validate all required fields
- Insert contact_submissions record
- Send email notification to admin with submission details
- Return success message

**Rate Limit:** 3 requests per minute per IP

---

#### Admin Orders Route

**PATCH /api/orders/[id]**

Update order status (admin only).

**Request:**
```json
{
  "fulfillmentStatus": "shipped",
  "trackingNumber": "1Z999AA10123456784",
  "adminNote": "Shipped via FedEx"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "order": { /* updated order */ }
}
```

**Response (Failure - 401):**
```json
{
  "success": false,
  "error": "Unauthorized"
}
```

**Implementation:**
- Verify admin role (middleware)
- Update orders table
- Send email to customer with tracking info if fulfillmentStatus changed to 'shipped'

---

### Database Query Helpers (Supabase Client)

All queries go through `lib/supabase/` helper modules. Examples:

**lib/supabase/photos.ts**
```typescript
// Get single published photo by slug
export async function getPhotoBySlug(slug: string) {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .single();
  return { data, error };
}

// Get all photos in a collection (published)
export async function getPhotosByCollection(collectionId: string) {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('collection_id', collectionId)
    .eq('published', true)
    .order('sort_order', { ascending: true });
  return { data, error };
}

// Decrement edition_sold after purchase (admin only)
export async function decrementEditionSold(photoId: string, quantity: number) {
  const { data, error } = await supabase
    .from('photos')
    .update({ edition_sold: supabase.rpc('increment', { row_id: photoId, amount: quantity }) })
    .eq('id', photoId);
  return { data, error };
}
```

**lib/supabase/orders.ts**
```typescript
// Create order record
export async function createOrder(orderData: Order) {
  const { data, error } = await supabase
    .from('orders')
    .insert([orderData])
    .select()
    .single();
  return { data, error };
}

// Get order by ID (admin only)
export async function getOrderById(orderId: string) {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single();
  return { data, error };
}
```

---

## User Stories

### Epic 1: Public Portfolio & Discovery

**US-101: Browse Collections**

As a collector, I want to see a list of all published collections so I can discover Eugene's thematic bodies of work.

**Acceptance Criteria:**
- Collections page displays all published collections with title, cover image, and brief description
- Collections are sortable by featured/recent
- Clicking a collection takes me to the collection detail page
- Page loads in under 2 seconds
- Fully responsive on mobile

**Implementation:** Collections listing page at `/collections`, query `collections` table where `published=true`

---

**US-102: View Collection Details**

As a collector, I want to read the story behind a collection and see all photographs in it so I understand the narrative and can find specific images.

**Acceptance Criteria:**
- Collection page displays full narrative description at top
- Below description: grid of all photos in the collection
- Photos are ordered by sort_order
- Clicking a photo takes me to the individual photo detail page
- Cover image prominently displayed
- Edition count visible on each photo (if for sale)

**Implementation:** Dynamic route `/collections/[slug]`, query `photos` by `collection_id`

---

**US-103: View Photo Detail**

As a collector, I want to see a large, high-quality image with its story, technical details, and edition information so I feel connected to the work and can decide whether to purchase.

**Acceptance Criteria:**
- Full-resolution image displays prominently
- Title and story text are easily readable
- Technical details (location, year, camera, film) displayed
- Edition count (e.g., "7 of 15 remaining") is clearly visible and updated in real-time
- "Add to Cart" or "Purchase" button is visible (if for sale)
- Related/suggested photos from same collection displayed below
- SEO metadata present (title, description, canonical URL)

**Implementation:** Dynamic route `/gallery/[id]`, query `photos` by `slug`; decrement edition_sold on Stripe webhook

---

**US-104: Browse All Photos (Gallery)**

As a collector, I want to see a grid or list of all published photos (not just by collection) so I can discover images without collection context.

**Acceptance Criteria:**
- Gallery page shows all published photos
- Filterable by collection (dropdown or tags)
- Sortable by featured, recent, or alphabetical
- Pagination or infinite scroll
- Search functionality (optional, could be Phase 2)
- Responsive grid layout (3 columns on desktop, 2 on tablet, 1 on mobile)

**Implementation:** `/gallery` page, query `photos` where `published=true`

---

### Epic 2: E-Commerce & Purchasing

**US-201: View Product Details**

As a collector, I want to see pricing and size options for a print so I can decide which size and price point works for me.

**Acceptance Criteria:**
- Three size options (small, medium, large) with dimensions in cm
- Price clearly displayed for each size
- Format: "€300 for 30cm × 40cm print on Hahnemühle Photo Rag"
- Can toggle between size options
- Edition information for selected size updated dynamically
- "Buy Now" button becomes "Sold Out" if edition_remaining <= 0

**Implementation:** Photo detail page, display `price_small/medium/large` and `size_*_width/height` fields

---

**US-202: Purchase Print**

As a collector, I want to complete a purchase through a secure checkout process so I can own the print and receive confirmation.

**Acceptance Criteria:**
- Click "Purchase" button initiates Stripe Checkout
- Stripe Checkout loads with photo title, size, price, and edition info
- I can enter shipping address and payment method
- Order confirmation page shows order number, items, and shipping info
- Confirmation email sent to my email address with order details
- Collector can see which edition number they received

**Implementation:** POST to `/api/checkout` initiates session; Stripe Checkout handles payment; webhook creates order

---

**US-203: View Order Confirmation**

As a collector, I want to see confirmation that my order was placed successfully so I feel confident the purchase went through.

**Acceptance Criteria:**
- After successful payment, redirected to `/checkout-success`
- Page displays order number (e.g., "AKI-2026-001")
- Shows items purchased, sizes, edition numbers, total price
- Email confirmation sent immediately
- Option to return to shop or view gallery
- Can share order details or print

**Implementation:** `/checkout-success` page receives Stripe session_id via query param; query orders table for confirmation

---

### Epic 3: Blog & Content

**US-301: Read Blog Post**

As a collector/enthusiast, I want to read blog posts about photography, print collecting, and the stories behind collections so I can deepen my understanding and connection to the work.

**Acceptance Criteria:**
- Blog posts have rich formatting (headings, paragraphs, images, code blocks if needed)
- Author and publish date displayed
- Related posts suggested at bottom
- SEO metadata present (title, description, canonical URL)
- Responsive design (text readable on mobile)

**Implementation:** Dynamic route `/blog/[slug]`, query `blog_posts` table; render markdown/HTML content

---

**US-302: Browse Blog Posts**

As a visitor, I want to see a list of all published blog posts so I can find content relevant to my interests.

**Acceptance Criteria:**
- Blog listing shows all published posts in reverse chronological order (newest first)
- Each post displays title, excerpt, author, publish date, and cover image
- Clicking a post takes me to the full article
- Pagination or load more
- Optional: category/tag filtering (Phase 2)

**Implementation:** `/blog` page, query `blog_posts` where `published=true`, order by `publish_date DESC`

---

### Epic 4: Newsletter

**US-401: Subscribe to Newsletter**

As a collector/visitor, I want to subscribe to the newsletter so I can receive updates about new collections and blog content.

**Acceptance Criteria:**
- Newsletter signup form visible on homepage, blog posts, and footer
- Requires email address (name optional)
- Confirmation message after submission: "Check your email for confirmation"
- Confirmation email sent with unsubscribe link
- Subscriber added to database with source tracking

**Implementation:** POST to `/api/newsletter`, insert into `newsletter_subscribers` table, send email via Resend

---

**US-402: Manage Newsletter Subscriptions (Admin)**

As Eugene, I want to see all newsletter subscribers and manage the list so I can track engagement and segment subscribers.

**Acceptance Criteria:**
- Admin dashboard shows subscriber count and list
- Can view subscriber details (email, name, signup date, source, tags)
- Can manually add/remove subscribers
- Can export subscriber list to CSV (Phase 2)
- Can mark as unsubscribed

**Implementation:** Admin page `/admin/newsletter`, query `newsletter_subscribers`, CRUD operations protected by auth

---

### Epic 5: Admin Content Management

**US-501: Upload & Edit Photos**

As Eugene, I want to upload new photos and edit their metadata (title, story, pricing, edition size) so I can add work to the portfolio and manage availability.

**Acceptance Criteria:**
- Upload form accepts image files (JPG, PNG, WebP)
- Image stored in Supabase Storage (`photos` bucket)
- Can set all metadata: title, slug, description, story, location, year, camera, film, pricing, edition size
- Can assign to collection
- Can set as featured, published, or draft
- Can preview image before publishing
- Edit existing photo updates all fields
- Slug auto-generated from title but editable

**Implementation:** Admin pages `/admin/photos/new` and `/admin/photos/[id]`, form component uploads to Supabase Storage, inserts/updates `photos` table

---

**US-502: Manage Collections**

As Eugene, I want to create and edit collections so I can organize photos by theme.

**Acceptance Criteria:**
- Create new collection with title, slug, narrative description, cover image
- Edit collection details
- Reorder collections via drag-and-drop or sort order field
- Publish/unpublish collections
- View all photos assigned to collection

**Implementation:** Admin pages `/admin/collections`, `/admin/collections/new`, `/admin/collections/[id]`

---

**US-503: Write & Publish Blog Posts**

As Eugene, I want to write blog posts with rich formatting and publish them so I can drive organic traffic through content.

**Acceptance Criteria:**
- Rich text editor or markdown editor for writing
- Can upload cover image for post
- SEO fields: title, meta description, canonical URL
- Can set as published or draft
- Can feature post (pins to top of listing)
- Publish date can be scheduled in future (or always publish immediately)
- Preview blog post before publishing

**Implementation:** Admin pages `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]`, rich text editor component

---

**US-504: Manage Orders**

As Eugene, I want to see all orders, update fulfillment status, and add tracking information so I can keep customers informed.

**Acceptance Criteria:**
- Admin orders page lists all orders with customer name, email, order number, total, payment status
- Clicking order shows full details: items, quantities, sizes, edition numbers, shipping address
- Can update fulfillment status (pending, processing, shipped, delivered)
- Can add tracking number
- Can add admin notes
- Can mark as refunded or cancelled
- Customer automatically receives email when fulfillment status changes to "shipped"

**Implementation:** Admin pages `/admin/orders`, `/admin/orders/[id]`, updates to `orders` table

---

### Epic 6: Site Configuration

**US-601: Manage Site Settings**

As Eugene, I want to configure site-wide settings (SEO titles, contact email, social links) so I can manage branding and configuration without editing code.

**Acceptance Criteria:**
- Settings page displays editable fields for:
  - Homepage SEO title and description
  - Contact email address
  - Instagram URL
  - Newsletter enabled/disabled toggle
- Settings saved to database
- Changes reflected on public site immediately or after cache clear

**Implementation:** Admin page `/admin/settings`, read/write to `site_settings` table

---

## Functional Requirements

### FR-001: Homepage Display (P0)

The homepage must display a hero image, brief artist statement, and links to collections and shop.

**Details:**
- Hero section uses featured photo from featured collection or manually selected featured photo
- Hero image optimized for fast load (< 3s)
- Responsive (full-width on all screen sizes)
- Below hero: 2-3 featured collections displayed as cards
- Featured collections card shows title, cover image, brief description
- CTA button on each collection card links to collection page
- Footer includes newsletter signup, contact info, social links
- Mobile navigation is clear and accessible

**Implementation:** Homepage component with Next.js Image optimization; query `photos` where `featured=true` and `published=true`; query `collections` where `featured=true` and `published=true`

---

### FR-002: Collection Listing & Detail Pages (P0)

Collections must be browsable and displayable with full narrative context.

**Details:**
- Collections listing page (`/collections`) shows all published collections in grid or list
- Collection detail page (`/collections/[slug]`) shows:
  - Full collection title
  - Narrative description (supports markdown or rich HTML)
  - Cover image (prominent placement)
  - Grid of all photos in collection (ordered by sort_order)
  - Photo cards show thumbnail, title, edition remaining (if for sale)
  - SEO metadata (title, description, canonical URL, og:image)
- Breadcrumb navigation: Home > Collections > [Collection Name]
- "Back to Collections" link

**Implementation:** `/src/app/(public)/collections/page.tsx` and `/[slug]/page.tsx`; queries using Supabase client; Markdown rendering library (e.g., react-markdown)

---

### FR-003: Photo Detail Pages with Edition Tracking (P0)

Photo detail pages must display high-quality images with story, metadata, and real-time edition counts.

**Details:**
- Large, high-quality image (full-width, responsive, fast-loading)
- Photo title (H1)
- Story/narrative text
- Technical metadata: location, year, camera, film type
- Edition information: "Edition X of Y remaining" (updates in real-time)
- If for sale:
  - Size selector (small, medium, large)
  - Price display for selected size
  - "Purchase" button
- If sold out: "Sold Out" badge instead of purchase button
- SEO metadata: title, description, og:image, alt text on image
- Related photos from same collection (3-4 suggestions)
- Print details: material, quality, expected delivery time

**Implementation:** `/src/app/(public)/gallery/[id]/page.tsx`; real-time edition tracking via Supabase realtime subscription or simple refetch after purchase; photo detail component

---

### FR-004: Shop & Product Browsing (P0)

Shop page must display all photos for sale with filtering and purchasing ability.

**Details:**
- Shop page lists all published photos where `is_for_sale=true`
- Each product card shows:
  - Thumbnail image
  - Title
  - Edition remaining (e.g., "7 of 15")
  - Lowest price (e.g., "From $300")
  - "View Details" or "Buy Now" button
- Grid layout (3 columns on desktop, 2 on tablet, 1 on mobile)
- Optional filtering by collection (Phase 1 or later)
- Optional sorting by featured, newest, price (Phase 1 or later)
- Pagination (e.g., 12 items per page)

**Implementation:** `/src/app/(public)/shop/page.tsx`; query `photos` where `is_for_sale=true` and `published=true`; pagination with limit/offset

---

### FR-005: Stripe Checkout Integration (P0)

Checkout must integrate seamlessly with Stripe Checkout sessions.

**Details:**
- Click "Purchase" on photo detail page loads Stripe Checkout
- Checkout shows order summary: photo, size, price, edition number
- Stripe Checkout handles payment securely (no card data on server)
- On success: Stripe redirects to `/checkout-success` with session_id as query param
- Webhook confirms payment and creates order record
- Edition counts decrement immediately after payment confirmed
- Order number generated (format: AKI-YYYY-NNN)
- Confirmation email sent to customer

**Implementation:** `POST /api/checkout` initiates session; Stripe Checkout for payment; `POST /api/webhook` for confirmation; order creation in webhook handler

---

### FR-006: Order Confirmation & Notification (P0)

Customers must receive confirmation of successful purchases.

**Details:**
- Confirmation page shows:
  - Order number
  - Order date
  - Items (photo title, size, price, edition number)
  - Total price
  - Shipping address (if applicable)
  - Estimated delivery time
- Confirmation email contains same information plus:
  - Link to view order status (or instruction to contact for updates)
  - Print care instructions
  - Unsubscribe link (only if subscribed to newsletter)
  - Contact info for questions
- Email sent immediately after payment confirmed (via webhook)

**Implementation:** `/checkout-success` page; email template via Resend; order record created in webhook with `payment_status='paid'`

---

### FR-007: Newsletter Signup & Management (P0)

Visitors must be able to subscribe; Eugene must manage subscribers.

**Details:**
- Newsletter signup form on:
  - Homepage (sticky footer or inline section)
  - Blog posts (after article or in sidebar)
  - Contact page (optional)
- Form requires email; name optional
- Confirmation message after submission
- Confirmation email sent with welcome message
- Subscriber added to database with `source` and `subscribed=true`
- Admin can view all subscribers in dashboard
- Admin can manually add/remove subscribers
- Admin can view subscriber count by source
- Unsubscribe link in all emails (required by law)

**Implementation:** Form component posting to `POST /api/newsletter`; admin page `/admin/newsletter` queries `newsletter_subscribers` table; Resend for email delivery

---

### FR-008: Blog System with SEO (P0)

Blog must support publishing, SEO optimization, and content discovery.

**Details:**
- Admin can create, edit, publish blog posts
- Blog post fields: title, slug, excerpt, content, cover image, author, publish date, featured flag, SEO title, SEO description
- Content can be markdown or rich text
- Blog listing page (`/blog`) shows all published posts in reverse chronological order
- Each post card shows: title, excerpt, author, publish date, cover image
- Individual post page (`/blog/[slug]`) displays:
  - Full content with formatting
  - Author and publish date
  - Cover image
  - SEO metadata
  - Related posts (same author or similar tags, if implemented)
- Blog is indexed by search engines (sitemap, robots.txt)
- Performance: pages load in under 3 seconds

**Implementation:** Admin pages `/admin/blog/new`, `/admin/blog/[id]`; public pages `/blog`, `/blog/[slug]`; markdown rendering; Tailwind for styling

---

### FR-009: Contact Form (P1)

Visitors can submit inquiries that are stored and emailed to Eugene.

**Details:**
- Contact page (`/contact`) displays form with fields:
  - Name (required)
  - Email (required)
  - Subject (optional)
  - Message (required)
  - Inquiry type dropdown (optional): general, commission, exhibition, print_purchase
- Form validates required fields
- On submit: message saved to `contact_submissions` table
- Email notification sent to Eugene at configured contact email
- Visitor receives confirmation message
- Rate limited to 3 submissions per minute per IP

**Implementation:** Contact page component with form; `POST /api/contact` handler; Resend for email; `contact_submissions` table

---

### FR-010: Admin Authentication & Authorization (P0)

Admin dashboard must be protected and accessible only to authenticated admins.

**Details:**
- Login page at `/admin/login` (public)
- Login form: email and password
- Supabase Auth handles authentication
- JWT token stored in HTTP-only cookie or localStorage
- Middleware checks JWT validity on every admin request
- If token invalid or missing: redirect to login
- User role checked: must be 'admin' in profiles table
- Logout clears token and redirects to public site
- Admin user can only be created in database manually (no public signup)

**Implementation:** Supabase Auth; middleware in `src/app/middleware.ts`; login page component

---

### FR-011: Admin Dashboard Home (P1)

Admin home shows overview of site status and recent activity.

**Details:**
- Dashboard displays:
  - Order count (total and this month)
  - Revenue summary (this month and all-time)
  - Recent orders (last 5)
  - Subscriber count
  - Most viewed photos/collections
  - Quick links to add photo, write blog post, view orders
- Data presented clearly (cards, numbers, small charts)
- Performance: page loads in under 2 seconds

**Implementation:** `/admin` page component; queries to orders, photos, blog_posts, newsletter_subscribers tables; lightweight dashboard layout

---

### FR-012: Photo Management (P1)

Admin can upload, edit, and manage photo metadata.

**Details:**
- Photos listing page shows all photos (published and draft)
- Can filter by published status, collection, featured
- Each photo row shows: thumbnail, title, collection, sale status, edition remaining, published flag
- Can bulk actions: publish, unpublish, delete, assign to collection (Phase 2)
- Click photo to edit metadata:
  - Title, slug, description, story (narrative)
  - Technical details: location, year, camera, film
  - Sale settings: is_for_sale, edition_size, edition_sold
  - Pricing: price_small, price_medium, price_large
  - Dimensions: size_small_*, size_medium_*, size_large_*
  - SEO: seo_title, seo_description, alt_text
  - Organization: collection assignment, featured, published, sort_order
- Image upload/replace
- Preview image
- Save changes with success/error feedback

**Implementation:** `/admin/photos` page; `/admin/photos/new` for creation; `/admin/photos/[id]` for editing; PhotoForm component; Supabase Storage upload

---

### FR-013: Collection Management (P1)

Admin can create and manage collections.

**Details:**
- Collections listing shows all collections
- Each collection row shows: title, slug, published status, photo count, sort order
- Click to edit:
  - Title, slug, description (narrative)
  - Cover image upload
  - SEO: seo_title, seo_description
  - Published flag
  - Sort order
- Can add photos to collection via photo management page
- Drag-and-drop to reorder collections (or sort_order input)
- Delete collection (confirms before deletion)

**Implementation:** `/admin/collections` page; `/admin/collections/new`; `/admin/collections/[id]`; CollectionForm component

---

### FR-014: Order Management (P1)

Admin can view and manage orders.

**Details:**
- Orders listing shows all orders with:
  - Order number (sortable)
  - Customer name and email
  - Order date
  - Total price
  - Payment status (pending, paid, failed, refunded)
  - Fulfillment status (pending, processing, shipped, delivered)
  - Quick actions: view, edit, refund
- Click order to view full details:
  - Customer info (name, email, shipping address)
  - Line items (photo title, size, edition number, price)
  - Payment details (Stripe intent ID, payment status, paid date)
  - Fulfillment details (status, tracking number, dates)
  - Admin notes
- Can update fulfillment status
- Can add tracking number (auto-sends email to customer)
- Can add admin notes
- Can view Stripe charge details (link to Stripe dashboard)

**Implementation:** `/admin/orders` page; `/admin/orders/[id]` detail page; orders table queries; email notification on status change

---

### FR-015: Site Settings Management (P1)

Admin can configure site-wide settings.

**Details:**
- Settings page includes editable fields:
  - Homepage SEO title and description
  - Contact email address (for receiving contact form emails)
  - Instagram URL (for footer link)
  - Newsletter enabled toggle
  - Additional settings (Phase 2): site tagline, about section, opening hours (if physical gallery)
- Settings stored in `site_settings` table as key-value pairs
- Changes applied immediately (no cache invalidation needed for MVP)

**Implementation:** `/admin/settings` page; SettingsForm component; CRUD operations on `site_settings` table

---

### FR-016: Image Optimization & Storage (P0)

All images must be optimized for performance and stored reliably.

**Details:**
- Images stored in Supabase Storage (three buckets: photos, blog-images, site-assets)
- When photo uploaded:
  - Stored in `photos` bucket with UUID filename
  - Thumbnail generated (for listings)
  - Full-resolution accessible via signed/public URL
- Image URLs stored in database as relative paths or full URLs
- Frontend uses Next.js Image component:
  - Automatic format conversion (WebP on supported browsers)
  - Responsive srcset for multiple screen sizes
  - Lazy loading on scroll
  - Placeholder blur effect while loading
- Images compressed on upload (optional: via Supabase edge functions in Phase 2)
- Performance target: photo detail pages load in < 3 seconds

**Implementation:** Supabase Storage buckets; Next.js Image component; image upload in photo form component

---

### FR-017: SEO Optimization (P0)

Site must be SEO-optimized for organic search discovery.

**Details:**
- All public pages have:
  - Unique title (60 chars)
  - Meta description (160 chars)
  - Canonical URL
  - Open Graph tags (og:title, og:description, og:image, og:url)
  - Structured data (JSON-LD for Article, Product, etc.)
- Blog posts optimized for keyword targeting
- Sitemap generated (auto-updated with all published content)
- Robots.txt allows search engines (no noindex)
- Internal linking (related photos, related posts)
- Mobile-friendly (responsive design)
- Fast page speed (< 3s load time)
- Headings hierarchy correct (H1, H2, H3)
- Images have alt text

**Implementation:** Next.js Head/Metadata API; generateMetadata function for dynamic pages; XML sitemap generation; robots.txt static file

---

### FR-018: Responsive Design (P0)

All pages must be fully responsive across devices.

**Details:**
- Desktop (1024px+): multi-column layouts, full navigation visible
- Tablet (768px-1023px): adjusted layouts, readable text, touch-friendly buttons
- Mobile (< 768px): single column, hamburger menu, optimized image sizes
- Touch-friendly buttons (min 44x44px)
- Text readable without zoom (min 16px font)
- No horizontal scrolling
- Images scale appropriately

**Implementation:** Tailwind CSS responsive classes; mobile-first approach; testing on common devices (iPhone, iPad, Chrome DevTools)

---

### FR-019: Error Handling & User Feedback (P0)

Users must receive clear feedback for errors and successful actions.

**Details:**
- Form validation: inline error messages for invalid input
- Network errors: retry button with clear messaging
- 404 page: friendly message with link back to home
- 500 page: apology and contact email
- Newsletter signup: success message and confirmation email
- Order confirmation: clear success page with order details
- Failed checkout: error message explaining what went wrong (payment declined, etc.) with retry option
- Sold out item: clear indication, suggestion to browse other photos
- Admin actions: success/error toast notifications
- Rate limiting: clear message when rate limit exceeded

**Implementation:** Error boundary component; toast notification system (e.g., React Hot Toast); 404 and 500 pages; form validation library (e.g., Zod)

---

### FR-020: Real-Time Edition Counting (P1)

Edition counts must update in real-time as purchases are made.

**Details:**
- Photo detail page shows "Edition X of Y remaining"
- After successful purchase, count updates for all visitors viewing that photo (via Supabase realtime or refetch on page focus)
- If editions sold out during browsing, "Sold Out" badge appears
- "Purchase" button disabled if sold out

**Implementation:** Supabase realtime subscription on photos table, or simple refetch on page focus/visibility change; real-time UI updates

---

## Non-Functional Requirements

### NFR-001: Performance

**Page Load Times:**
- Homepage: < 2 seconds (First Contentful Paint)
- Collection pages: < 2.5 seconds
- Photo detail pages: < 3 seconds
- Blog posts: < 2.5 seconds
- Admin dashboard: < 2 seconds

**Optimization Techniques:**
- Next.js Image optimization (automatic WebP, responsive images)
- Code splitting (dynamic imports for heavy components)
- CDN caching (Vercel global CDN)
- Database query optimization (indexes, selective fields)
- Lazy loading (images, components)
- Minification of CSS/JS (automatic via Next.js)

**Monitoring:**
- Use Vercel Analytics to track real-world performance
- Monitor Lighthouse scores (target: 90+)
- Set up alerts for performance regressions

---

### NFR-002: Security

**Data Protection:**
- HTTPS enforced (automatic via Vercel)
- All sensitive data stored in environment variables (never in code)
- Stripe webhook signature verification
- Rate limiting on API endpoints
- Input validation and sanitization on all forms
- SQL injection prevention via Supabase prepared statements

**Authentication:**
- JWT tokens stored securely (HTTP-only cookie or localStorage with CSRF protection)
- Admin-only routes protected by middleware
- Session timeout after 24 hours of inactivity

**File Upload Security:**
- Only admins can upload images
- File type validation (JPG, PNG, WebP only)
- File size limits (10MB per image)
- Virus scanning optional (Phase 2, via Supabase edge functions)

---

### NFR-003: Accessibility

**WCAG 2.1 Level AA Compliance:**
- Semantic HTML (header, nav, main, section, article, footer)
- Proper heading hierarchy (H1, H2, H3)
- Image alt text (auto-generated or manually entered)
- Color contrast ratios ≥ 4.5:1 for body text
- Interactive elements keyboard-accessible (Tab key navigation)
- Focus indicators visible
- Form labels associated with inputs
- ARIA labels where needed
- Avoid relying on color alone (use icons + text)
- Skip navigation link

**Testing:**
- Use axe DevTools or WAVE browser extensions
- Test with screen reader (VoiceOver, NVDA)
- Keyboard-only navigation

---

### NFR-004: Scalability

**Database:**
- Supabase free tier supports up to 500MB (sufficient for 1,000+ high-res photos)
- Indexes optimized for common queries
- Row-level security enforced (no full-table scans needed)
- Backup policy: automatic daily (via Supabase)

**Storage:**
- Supabase free tier supports 1GB (sufficient for startup)
- Upgrade to paid tier if storage exceeds 1GB
- Consider CDN for image serving (already included with Vercel)

**API:**
- Vercel free tier handles thousands of requests per second
- Rate limiting prevents abuse
- Caching headers set on responses (static photos cached for 1 year)

**Monitoring & Scaling:**
- Monitor database query performance (Supabase dashboard)
- Monitor API response times (Vercel Analytics)
- Plan upgrade when metrics approach limits

---

### NFR-005: Reliability & Uptime

**Target Uptime:** 99.5% (acceptable downtime: ~3.6 hours per month)

**Infrastructure:**
- Vercel provides 99.99% uptime SLA
- Supabase provides 99.9% uptime SLA
- Automatic failover and backups via managed services

**Error Handling:**
- Graceful degradation (if image fails to load, show alt text)
- Fallback UI states (loading, empty, error)
- Retry logic on failed API requests
- Monitoring and alerting (Vercel, Supabase dashboards)

---

### NFR-006: Maintainability

**Code Quality:**
- TypeScript for type safety
- Consistent code style (Prettier, ESLint)
- Comprehensive comments on complex logic
- Modular component architecture
- Separation of concerns (API routes, database queries, UI components)

**Documentation:**
- README with setup instructions
- API documentation in code comments
- Database schema documented (in this PRD and in code)
- Environment variables documented (.env.example)
- Deployment steps documented

**Testing:**
- Unit tests for utility functions (optional for MVP)
- Manual testing checklists before release
- Browser/device testing (Chrome, Safari, Firefox; desktop, tablet, mobile)

---

### NFR-007: Compliance

**Legal:**
- Privacy Policy page (required by GDPR, CCPA)
- Terms of Service page (optional but recommended)
- Newsletter unsubscribe link (required by CAN-SPAM)
- Cookie policy (if analytics cookies used)

**Payment:**
- PCI compliance delegated to Stripe (not storing card data)
- Secure checkout (HTTPS, Stripe Checkout)
- Transaction records stored securely

**Email:**
- Unsubscribe links in all newsletters (CAN-SPAM)
- Double opt-in for newsletter (recommended)
- Bounce handling (Resend auto-manages)

---

## UI/UX Requirements

### Layout & Navigation

**Header/Navigation:**
- Logo (left side, links to home)
- Main navigation: Home, Collections, Shop, Blog, About, Contact
- Admin login link (top right, visible to public)
- Mobile: hamburger menu (three-line icon)
- Sticky header on scroll (optional enhancement)

**Footer:**
- Links: Home, Collections, Shop, Blog, About, Contact
- Newsletter signup form
- Social links (Instagram, etc.)
- Copyright notice
- Admin login link (small, bottom right)

**Admin Navigation:**
- Sidebar (left) with main menu items: Dashboard, Photos, Collections, Blog, Orders, Newsletter, Settings, Logout
- Sidebar collapsible on mobile
- Top bar with admin user name and logout button
- Breadcrumb navigation on detail pages

---

### Page States & Designs

#### Homepage

**Empty State (before any content published):**
- Hero section with placeholder image and "Coming Soon" message
- Brief artist statement
- Newsletter signup (prominent)
- Contact link

**Populated State:**
- Large hero image from featured photo
- Below: featured collections (3 cards in 3-column grid on desktop)
- Newsletter signup section (mid-page)
- Footer with links

**Loading State:**
- Skeleton loaders for featured collections cards
- Hero image placeholder blur effect

**Error State:**
- Hero section shows generic background with error message
- Featured collections show "Unable to load collections" with retry button

---

#### Collections Listing Page

**Empty State:**
- "No collections yet" message with explanation
- Link to admin to create collection
- Newsletter signup

**Populated State:**
- Grid of collection cards (3 columns on desktop, 2 on tablet, 1 on mobile)
- Each card shows: cover image, title, description excerpt, photo count, "View Collection" button
- Pagination if > 12 collections

**Loading State:**
- Skeleton cards (3-4 visible)

**Error State:**
- Error message with retry button

---

#### Collection Detail Page

**Empty State (no photos in collection):**
- Collection title and narrative
- "No photos in this collection yet" message
- "Browse other collections" link

**Populated State:**
- Collection title (H1)
- Narrative description (full text, supports line breaks/formatting)
- Cover image (optional, displayed prominently if present)
- Photo grid below (ordered by sort_order)
- Each photo shows: thumbnail, title, edition remaining (if for sale)
- Clicking photo navigates to detail page

**Loading State:**
- Skeleton grid (4-6 cards visible)

**Error State:**
- Error message with retry button

---

#### Photo Detail Page

**Default State:**
- Large photo (full-width or centered, responsive)
- Title (H1)
- Story/description text below image
- Technical metadata: location, year, camera, film
- If for sale:
  - Size selector (radio buttons or tabs)
  - Price display (updates on size change)
  - Edition remaining (e.g., "Edition 7 of 15 remaining")
  - "Purchase" button
  - Print details (material, quality, delivery time)
- Related photos (carousel or grid, 3-4 photos from same collection)

**Sold Out State:**
- "Sold Out" badge overlaid on image
- "This edition is sold out" message
- "Browse other photos" link
- Size selector and price still visible (for reference)
- Purchase button replaced with "Sold Out" button (disabled)

**Loading State:**
- Image skeleton
- Text skeleton blocks

**Error State:**
- Generic error message with link to collections
- "Unable to load photo"

---

#### Shop Page

**Empty State (no photos for sale):**
- "No photos available for sale yet" message
- Newsletter signup

**Populated State:**
- Product grid (3 columns on desktop, 2 on tablet, 1 on mobile)
- Each product card shows:
  - Thumbnail image
  - Title
  - "From $XXX" (lowest price)
  - Edition remaining
  - "View Details" button (links to photo detail) or "Buy Now" (initiates checkout)
- Filters/sorting (optional for MVP): by collection, by price range, by featured
- Pagination if > 12 products

**Loading State:**
- Skeleton grid (6-9 cards visible)

**Error State:**
- Error message with retry button

---

#### Blog Listing Page

**Empty State:**
- "No blog posts yet" message
- Newsletter signup

**Populated State:**
- Blog post cards in reverse chronological order (newest first)
- Each card shows:
  - Cover image (optional)
  - Title
  - Excerpt (2-3 lines)
  - Author and publish date
  - "Read More" button
- Pagination if > 12 posts

**Loading State:**
- Skeleton cards (3-4 visible)

**Error State:**
- Error message with retry button

---

#### Blog Post Detail Page

**Populated State:**
- Title (H1)
- Author and publish date
- Cover image (optional, full-width)
- Article content (formatted, readable typography)
- Related posts (3 posts, at bottom)
- Newsletter signup form (optional, in sidebar or bottom)

**Loading State:**
- Skeleton content blocks

**Error State:**
- Error message with link back to blog

---

#### Contact Form Page

**Default State:**
- Form fields: name, email, subject, message, inquiry type (dropdown)
- Submit button
- "Thank you" message section (hidden until form submitted)

**Filled State:**
- All fields populated with user input
- Submit button enabled

**Loading State (on submit):**
- Submit button shows spinner/loading state
- Form fields disabled

**Success State:**
- Form replaced with "Thank you" message
- Message thanks user and says confirmation email will arrive
- "Back to Gallery" or "Browse Blog" link

**Error State:**
- Error message above form explaining what went wrong
- Retry submit button

---

#### Checkout Success Page

**Populated State (successful order):**
- "Thank you for your order!" heading
- Order number (large, visible)
- Order summary:
  - Photo title and image thumbnail
  - Size and edition number
  - Price
  - Total
- Shipping address (masked for privacy)
- Estimated delivery date
- "You'll receive a confirmation email shortly"
- "View Gallery" and "Browse Blog" buttons

**Error State (order not found):**
- "Order not found" message
- Explanation that confirmation email will arrive
- "Return to Gallery" button

---

#### Admin Dashboard Home

**Populated State:**
- Welcome message: "Welcome, Eugene!"
- Recent orders card:
  - Total orders this month
  - Total revenue this month
  - Last 5 orders (order number, customer name, date, status)
  - Link to view all orders
- Subscriber count card:
  - Total subscribers
  - New subscribers this month
  - Link to view subscriber list
- Photo count card:
  - Total photos
  - Published count
  - Link to manage photos
- Quick action buttons:
  - "Upload New Photo"
  - "Write Blog Post"
  - "View New Orders"

**Loading State:**
- Skeleton cards with shimmer effect

**Error State:**
- Card shows "Unable to load data" with retry button

---

#### Admin Photos Management

**Populated State:**
- List/table of all photos:
  - Thumbnail, title, collection, status (draft/published), edition remaining, action buttons (edit, delete)
- Pagination or "Load More"
- "Upload New Photo" button (top right)
- Filters (optional): by collection, by publication status

**Empty State (no photos):**
- "No photos yet" message
- "Upload your first photo" button

**Loading State:**
- Skeleton table rows

**Error State:**
- Error message with retry button

---

#### Admin Orders Management

**Populated State:**
- Table of all orders:
  - Order number, customer name, email, date, total, payment status, fulfillment status
  - Action buttons: view, edit, refund
- Sorting by date, status, amount (optional)
- Pagination

**Empty State (no orders):**
- "No orders yet" message

**Loading State:**
- Skeleton rows

**Error State:**
- Error message with retry button

---

### Design Tokens (from product-vision.md)

**Color Palette:**
- Primary: Warm cream/off-white backgrounds (e.g., #FAF8F3)
- Accent: Deep earthy tones (e.g., charcoal #2C2C2C, dark brown #3E3630)
- Photography highlight: Subtle warm gold/ochre for accents (e.g., #D4A574)
- Success: Soft green (e.g., #6BA383)
- Error: Warm red (e.g., #C74E4E)
- Neutral: Grays (e.g., #808080, #CCCCCC)

**Typography:**
- Headings: Serif font (e.g., Georgia, Playfair Display) for artistic feel
- Body: Clean sans-serif (e.g., Segoe UI, -apple-system, sans-serif) for readability
- Font sizes:
  - H1 (page title): 48px (desktop), 32px (mobile)
  - H2 (section title): 36px (desktop), 24px (mobile)
  - H3: 24px (desktop), 18px (mobile)
  - Body: 16px (desktop), 16px (mobile)
  - Small: 14px
- Line height: 1.6 for body, 1.3 for headings

**Spacing:**
- Base unit: 4px
- Margins: 8px, 16px, 24px, 32px, 48px
- Padding: 8px, 16px, 24px, 32px, 48px
- Gap between grid items: 24px (desktop), 16px (mobile)

**Buttons:**
- Primary button: Filled with accent color, white text, rounded (4px)
- Secondary button: Outlined with accent color, white background
- Hover state: Darken or adjust opacity by 10%
- Active state: Scale down slightly (0.98)
- Disabled state: Reduce opacity to 50%
- Min size: 44x44px for touch targets

**Borders & Shadows:**
- Border radius: 4px for buttons/cards, 0px for images
- Box shadow: Subtle shadow on cards (0 2px 8px rgba(0,0,0,0.08))
- Border: Thin 1px light gray (#E8E8E8) for form inputs

**Spacing & Layout:**
- Container max-width: 1200px (desktop content width)
- Horizontal padding: 24px (desktop), 16px (mobile)
- Image aspect ratios: Preserve original (16:9, 3:2, 4:5 depending on photo)

---

## Design System

### Tailwind CSS Configuration

**tailwind.config.ts:**

```typescript
const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F3',
        charcoal: '#2C2C2C',
        'dark-brown': '#3E3630',
        gold: '#D4A574',
        success: '#6BA383',
        error: '#C74E4E',
        neutral: {
          400: '#808080',
          300: '#CCCCCC',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'serif'],
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        h1: ['48px', { lineHeight: '1.3' }],
        h2: ['36px', { lineHeight: '1.3' }],
        h3: ['24px', { lineHeight: '1.3' }],
        body: ['16px', { lineHeight: '1.6' }],
        sm: ['14px', { lineHeight: '1.6' }],
      },
      spacing: {
        xs: '8px',
        sm: '16px',
        md: '24px',
        lg: '32px',
        xl: '48px',
      },
      borderRadius: {
        button: '4px',
        card: '4px',
      },
      maxWidth: {
        container: '1200px',
      },
    },
  },
  plugins: [],
};

export default config;
```

### Component Library

All components use Tailwind CSS for styling. Shadcn/UI components may be used for complex UI elements (modals, dropdowns) if needed, but keep styling consistent with design tokens above.

**Common Components:**
- `Button.tsx`: Primary, secondary, disabled, loading states
- `Card.tsx`: Container with padding and subtle shadow
- `Input.tsx`: Text input with label, error state
- `TextArea.tsx`: Multi-line text input
- `Select.tsx`: Dropdown selector
- `Modal.tsx`: Centered dialog with overlay (if needed)
- `Spinner.tsx`: Loading indicator
- `Toast.tsx`: Toast notification (for success/error feedback)

---

## Auth Implementation

### Supabase Auth Setup

**Admin Users Only:**
- No public user registration
- Admin user created manually in Supabase dashboard
- Email-password authentication via Supabase Auth

**Admin User Creation (Manual):**
1. Go to Supabase dashboard → Authentication → Users
2. Click "Add User"
3. Enter admin email and password
4. Check "Auto Confirm User"
5. Note the user UUID
6. Insert into profiles table:
   ```sql
   INSERT INTO public.profiles (id, email, full_name, role)
   VALUES ('<USER_UUID>', 'admin@example.com', 'Eugene Akiwumi', 'admin');
   ```

### Frontend Auth Flow

**Login Page (`/admin/login`):**
```typescript
// src/app/admin/login/page.tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      // Redirect to admin dashboard
      router.push('/admin');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-cream">
      <form onSubmit={handleLogin} className="w-full max-w-md p-8 bg-white rounded shadow">
        <h1 className="text-h2 font-serif mb-6">Admin Login</h1>
        {error && <div className="text-error mb-4">{error}</div>}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2 mb-4 border rounded"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-2 mb-6 border rounded"
          required
        />
        <button type="submit" className="w-full px-4 py-2 bg-charcoal text-white rounded hover:opacity-90">
          Sign In
        </button>
      </form>
    </div>
  );
}
```

**Middleware Protection (`src/app/middleware.ts`):**
```typescript
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const supabase = createMiddlewareClient({ req: request, res: response });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Protect admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!session) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    // Check admin role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single();

    if (profile?.role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};
```

**Session Hook for Components:**
```typescript
// src/lib/useAuth.ts
import { useEffect, useState } from 'react';
import { User } from '@supabase/auth-helpers-nextjs';
import { supabase } from '@/lib/supabase/client';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  return { user, loading };
}
```

---

## Payment Integration

### Stripe Setup

**Keys:**
- Publishable key: Used in frontend (safe to expose)
- Secret key: Used in backend API routes (kept in environment variables)
- Webhook signing secret: Used to verify webhook authenticity

**Environment Variables:**
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Checkout Flow

**1. Photo Detail Page:**
```typescript
// src/components/shop/PurchaseButton.tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface PurchaseButtonProps {
  photoId: string;
  size: 'small' | 'medium' | 'large';
  price: number; // in cents
  editionNumber: number;
}

export function PurchaseButton({
  photoId,
  size,
  price,
  editionNumber,
}: PurchaseButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCheckout = async () => {
    setLoading(true);
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{ photoId, size, price, editionNumber }],
        successUrl: `${window.location.origin}/checkout-success`,
        cancelUrl: window.location.href,
      }),
    });

    const data = await response.json();
    if (data.success) {
      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } else {
      alert(`Error: ${data.error}`);
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleCheckout}
      disabled={loading}
      className="px-6 py-3 bg-charcoal text-white rounded hover:opacity-90 disabled:opacity-50"
    >
      {loading ? 'Loading...' : 'Purchase Print'}
    </button>
  );
}
```

**2. Checkout API Route:**
```typescript
// src/app/api/checkout/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabase } from '@/lib/supabase/server';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { items, successUrl, cancelUrl } = body;

  try {
    // Validate items exist and are in stock
    const photoIds = items.map((item: any) => item.photoId);
    const { data: photos } = await supabase
      .from('photos')
      .select('id, title, price_small, price_medium, price_large, edition_size, edition_sold')
      .in('id', photoIds);

    const lineItems = items.map((item: any) => {
      const photo = photos?.find((p) => p.id === item.photoId);
      if (!photo) throw new Error('Photo not found');

      const editionRemaining = photo.edition_size - photo.edition_sold;
      if (editionRemaining <= 0) throw new Error('Edition sold out');

      return {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${photo.title} - ${item.size} print`,
            images: [`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/photos/${item.photoId}`],
          },
          unit_amount: item.price,
        },
        quantity: 1,
      };
    });

    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        items: JSON.stringify(items),
      },
    });

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 400 }
    );
  }
}
```

**3. Webhook Handler:**
```typescript
// src/app/api/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabase } from '@/lib/supabase/server';
import { sendOrderConfirmationEmail } from '@/lib/email';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const items = JSON.parse(session.metadata?.items || '[]');

    // Create order record
    const orderNumber = await generateOrderNumber();
    const { data: order } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_email: session.customer_email,
        customer_name: session.customer_details?.name,
        shipping_address: session.shipping_details?.address,
        items,
        subtotal: session.amount_subtotal!,
        shipping: 0,
        tax: 0,
        total: session.amount_total!,
        stripe_payment_intent_id: session.payment_intent,
        stripe_session_id: session.id,
        payment_status: 'paid',
        paid_at: new Date().toISOString(),
      })
      .select()
      .single();

    // Decrement edition counts
    for (const item of items) {
      await supabase
        .from('photos')
        .update({ edition_sold: supabase.sql`edition_sold + 1` })
        .eq('id', item.photoId);
    }

    // Send confirmation email
    await sendOrderConfirmationEmail(order);
  }

  return NextResponse.json({ received: true });
}

async function generateOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const { data } = await supabase
    .from('orders')
    .select('order_number', { count: 'exact' })
    .gte('created_at', `${year}-01-01`);

  const count = (data?.length ?? 0) + 1;
  return `AKI-${year}-${count.toString().padStart(3, '0')}`;
}
```

**4. Checkout Success Page:**
```typescript
// src/app/(public)/checkout-success/page.tsx
'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

interface Order {
  order_number: string;
  total: number;
  items: any[];
  customer_name: string;
  customer_email: string;
}

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!sessionId) return;

    // Fetch order from database using Stripe session ID
    const fetchOrder = async () => {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .eq('stripe_session_id', sessionId)
        .single();

      if (data) {
        setOrder(data);
      }
      setLoading(false);
    };

    fetchOrder();
  }, [sessionId]);

  if (loading) return <div>Loading...</div>;
  if (!order) return <div>Order not found</div>;

  return (
    <div className="container mx-auto py-12 px-6">
      <h1 className="text-h1 font-serif mb-6">Thank You for Your Order!</h1>
      <p className="text-body mb-6">Order #<strong>{order.order_number}</strong></p>
      <div className="bg-cream p-8 rounded mb-6">
        <h2 className="text-h3 font-serif mb-4">Order Details</h2>
        <p><strong>Total:</strong> ${(order.total / 100).toFixed(2)}</p>
        <p><strong>Delivery to:</strong> {order.customer_name}, {order.customer_email}</p>
      </div>
      <p className="text-body mb-6">A confirmation email has been sent to {order.customer_email}</p>
      <div className="flex gap-4">
        <button onClick={() => router.push('/gallery')} className="px-6 py-2 bg-charcoal text-white rounded">
          Browse Gallery
        </button>
        <button onClick={() => router.push('/blog')} className="px-6 py-2 bg-gold text-charcoal rounded">
          Read Blog
        </button>
      </div>
    </div>
  );
}
```

---

## Email Integration

### Resend Setup

**Environment Variables:**
```
RESEND_API_KEY=re_...
```

**Email Helpers:**
```typescript
// src/lib/email.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOrderConfirmationEmail(order: Order) {
  const itemsList = order.items
    .map(
      (item) =>
        `${item.photoTitle} - ${item.size} print (Edition ${item.editionNumber}): $${(
          item.price / 100
        ).toFixed(2)}`
    )
    .join('\n');

  const html = `
    <h2>Your Order Confirmation</h2>
    <p>Thank you for your purchase!</p>
    <p><strong>Order Number:</strong> ${order.order_number}</p>
    <h3>Items</h3>
    <pre>${itemsList}</pre>
    <p><strong>Total:</strong> $${(order.total / 100).toFixed(2)}</p>
    <p>We'll send a shipping update within 2-3 business days.</p>
    <p>Questions? Reply to this email or contact hello@akiwumiphoto.com</p>
  `;

  return await resend.emails.send({
    from: 'orders@akiwumiphoto.com',
    to: order.customer_email,
    subject: `Order Confirmation: ${order.order_number}`,
    html,
  });
}

export async function sendNewsletterWelcomeEmail(email: string, name?: string) {
  const html = `
    <h2>Welcome to Akiwumi Photography</h2>
    <p>Hi ${name || 'there'},</p>
    <p>Thanks for subscribing! I share new collections, behind-the-scenes stories, and occasional prints straight to your inbox.</p>
    <p>First up: <a href="https://akiwumiphoto.com/collections/diplomatic-childhood">Diplomatic Childhood</a> — a series exploring identity and home.</p>
    <p>Best,<br/>Eugene</p>
  `;

  return await resend.emails.send({
    from: 'hello@akiwumiphoto.com',
    to: email,
    subject: 'Welcome to Akiwumi Photography',
    html,
  });
}

export async function sendContactFormNotification(
  name: string,
  email: string,
  subject: string,
  message: string,
  inquiryType: string
) {
  const html = `
    <h2>New Contact Form Submission</h2>
    <p><strong>Name:</strong> ${name}</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Type:</strong> ${inquiryType}</p>
    <p><strong>Subject:</strong> ${subject}</p>
    <p><strong>Message:</strong></p>
    <p>${message.replace(/\n/g, '<br>')}</p>
  `;

  return await resend.emails.send({
    from: 'no-reply@akiwumiphoto.com',
    to: process.env.ADMIN_EMAIL || 'hello@akiwumiphoto.com',
    subject: `New Inquiry: ${subject}`,
    html,
  });
}
```

---

## Edge Cases & Error Handling

### Edge Case 1: Photo Sells Out During Browsing

**Scenario:** Collector viewing photo detail page; while they're deciding, the last edition sells out.

**Handling:**
- Photo detail page subscribes to photo record via Supabase realtime
- When `edition_sold` reaches `edition_size`, "Sold Out" badge appears
- Purchase button becomes disabled
- Toast notification: "This edition just sold out. Try browsing related work."

---

### Edge Case 2: Stripe Webhook Fails

**Scenario:** Payment succeeds but webhook doesn't confirm (network issue, Stripe service down).

**Handling:**
- Stripe retries webhook for 24 hours
- Order not created until webhook confirms
- Customer sees generic "Payment processing" message, not immediate confirmation
- Admin manually checks Stripe dashboard and creates order if needed
- Email sent when order eventually confirmed

---

### Edge Case 3: User Closes Browser During Checkout

**Scenario:** Collector abandons Stripe Checkout mid-payment.

**Handling:**
- Stripe session expires after 24 hours
- Collector can restart checkout from photo detail page (new session created)
- No duplicate orders (payment intents are unique)

---

### Edge Case 4: Newsletter Unsubscribe

**Scenario:** Collector clicks unsubscribe link in email.

**Handling:**
- Resend handles unsubscribe link automatically
- Marks subscriber as unsubscribed (we track this with `subscribed=false`)
- Admin dashboard shows unsubscribed status
- Re-subscription possible from website form (resets `subscribed=true`)

---

### Edge Case 5: Invalid/Corrupted Image Upload

**Scenario:** Admin tries to upload corrupted JPG file.

**Handling:**
- File type validation on frontend (accepts JPG, PNG, WebP only)
- File size limit enforced (10MB max)
- If upload fails, error toast: "Upload failed. Ensure image is valid JPG/PNG under 10MB."
- Admin can retry or try different file

---

### Edge Case 6: Database Connection Failure

**Scenario:** Supabase temporarily unavailable.

**Handling:**
- Public pages still load (cached images, static content)
- Collection/photo listings show cached data or empty state
- Admin dashboard shows error: "Unable to load data. Check connection and refresh."
- API endpoints return 500 with generic message

---

### Error State UX Standards

**Form Validation Errors:**
- Display inline below field: "Email must be valid"
- Red text, red border on input
- Button remains enabled (user can correct and retry)

**API Errors:**
- Generic message for security: "Something went wrong. Please try again."
- Log detailed error to console (dev only) or error tracking service
- Never expose stack traces or sensitive info

**Network Errors:**
- Retry button visible
- Exponential backoff on auto-retry (optional)
- Offline indicator if no internet

**404 Pages:**
- Friendly message: "This page doesn't exist, but these photos might interest you"
- Link to homepage, collections, gallery

**500 Pages:**
- "Something went wrong. We've been notified. Try refreshing or contacting hello@akiwumiphoto.com"

---

## Dependencies & Integrations

### Frontend Dependencies

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@supabase/auth-helpers-nextjs": "^0.10.0",
    "@supabase/supabase-js": "^2.39.0",
    "@stripe/react-stripe-js": "^2.0.0",
    "@stripe/stripe-js": "^2.0.0",
    "zustand": "^4.4.0", // Optional: state management
    "react-markdown": "^9.0.0", // For blog rendering
    "zod": "^3.22.0" // Form validation
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "tailwindcss": "^4.0.0",
    "@types/react": "^18.2.0",
    "@types/node": "^20.0.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0"
  }
}
```

### Backend Dependencies (API Routes)

```json
{
  "dependencies": {
    "stripe": "^14.0.0",
    "resend": "^2.0.0"
  }
}
```

### External Services

| Service | Purpose | Free Tier | Cost |
|---------|---------|-----------|------|
| Supabase | Database, Auth, Storage | 500MB DB, 1GB storage | $10+/month if exceeded |
| Stripe | Payment processing | Test mode unlimited | 2.9% + $0.30 per transaction |
| Resend | Email delivery | 3,000 emails/month | $20/month if exceeded |
| Vercel | Hosting | Unlimited functions, bandwidth | $20+/month if needed |
| GitHub | Version control | Unlimited public/private repos | Free |

### Third-Party Integrations (Phase 2+)

- **Google Analytics:** SEO and traffic insights
- **Stripe Radar:** Fraud detection
- **Sentry:** Error tracking
- **Cloudinary or Imgix:** Advanced image optimization

---

## Out of Scope

### MVP Exclusions

**User Accounts:**
- No public user sign-up
- No order history visible to customers (only via confirmation email)
- Admin-only authentication

**Shopping Cart:**
- Single-item checkout only
- Cannot add multiple items in one session
- Future phase: implement cart with Stripe product IDs

**Automation:**
- No automated print fulfillment (manual process)
- No auto-generated delivery labels
- Admin manually ships and updates tracking

**Advanced Features:**
- Search functionality (not needed with small catalog)
- Product recommendations engine
- Abandoned cart recovery
- Multi-language support
- User reviews/ratings
- Referral program
- Discount codes/coupons
- Subscription/recurring billing
- Client proofing (password-protected galleries)
- Social media embeds (Instagram feed)
- Analytics dashboard (use Google Analytics instead)

**Mobile App:**
- Web-only for MVP

**Localization:**
- USD currency only
- English only

---

## Open Questions

1. **Print Partner:** Which print vendor will Eugene use? (Mpix, Artifact Uprising, Bay Photo Lab, etc.) This affects delivery time messaging and fulfillment workflow.

2. **Newsletter Email Provider:** Resend or SendGrid? If SendGrid, some email templates may need adjustment. Resend is simpler for transactional emails.

3. **Blog Content Schedule:** How frequently will Eugene publish blog posts (weekly, bi-weekly, monthly)? This affects organic search compounding timeline.

4. **Multiple Photos Per Order:** Should Phase 2 include shopping cart, or stick with single-item checkout? (Current PRD assumes single-item.)

5. **Abandoned Cart Emails:** Should Phase 2 include abandoned checkout recovery emails? (Requires Stripe webhooks and email sequences.)

6. **Refund Policy:** What is Eugene's policy on print refunds/returns? Should be documented on site and in order confirmation.

7. **Shipping Costs:** Will Eugene offer flat-rate shipping, calculate by size/weight, or offer free shipping? (Currently not implemented in order model, but can be added.)

8. **Edition Variants:** Can same image have multiple edition sizes (e.g., "Edition of 15 for small, Edition of 10 for large")? Current schema allows only one `edition_size` per photo.

9. **Tax Handling:** Should site collect sales tax? (Supabase → Stripe integration or manual calculation?) Currently not implemented.

10. **International Orders:** What countries will Eugene ship to? Should be communicated clearly and enforced via address validation.

---

## Summary

This PRD provides complete specifications for implementing Akiwumi Photography as a production-ready fine art photography and e-commerce platform. The design prioritizes the collector experience (discovery, storytelling, purchasing) while providing Eugene with straightforward content management tools.

The MVP scope is defined by:
- Essential e-commerce: browse, purchase, confirm
- Narrative content: collections, photos with stories, blog
- Admin management: photos, collections, blog posts, orders, settings
- Premium UX: optimized images, responsive design, clear error handling
- Technical simplicity: managed services (Supabase, Stripe, Resend, Vercel) to minimize operational burden

All functional and non-functional requirements support the core product principle: **the work comes first**, and every decision should serve the photography and the collector's experience.

Implementation should begin with Phase 1 (core features) and defer Phase 2 (enhancement features) until usage data validates demand.
