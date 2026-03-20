# Akiwumi Photography — Web

Next.js (App Router) site: portfolio, limited-edition shop (Stripe Checkout), blog, newsletter, and admin.

## How to implement the site (checklist)

Follow these in order. Skipping database or auth steps will leave the public site empty or the admin unusable.

### 1. Create a Supabase project

- In [Supabase](https://supabase.com), create a project and note **Project URL** and **anon** + **service_role** keys (Settings → API).

### 2. Apply the database schema

From the monorepo root (`photography_site/`), either:

- **SQL editor:** paste and run `supabase/migrations/001_initial_schema.sql`, or  
- **CLI:** `supabase link` then `supabase db push` if you mirror migrations locally.

This creates tables, RLS policies, and the `is_admin()` helper.

### 3. (Optional) Seed demo content

In the SQL editor, run `supabase/seed.sql` to insert sample collections, photos, and a blog post (uses remote image URLs).

### 4. Storage (when you use Supabase for images)

Create public buckets (e.g. `photos`, `blog-images`) in Storage, set policies so **authenticated** admins can upload and **public** can read. Add your Supabase storage host to `next.config.ts` under `images.remotePatterns` if you use `next/image` on those URLs.

### 5. Configure environment variables

In `web/`:

```bash
cp .env.example .env.local
```

Fill in at minimum:

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | Site base URL (local: `http://localhost:3000`; production: `https://yourdomain.com`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (public) key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role — **server only**; used for checkout webhook, APIs that bypass RLS |
| `STRIPE_SECRET_KEY` | Stripe secret |
| `STRIPE_WEBHOOK_SECRET` | From Stripe webhook endpoint |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable (if you add client-side Stripe later) |
| `RESEND_API_KEY` | Transactional / newsletter email |
| `EMAIL_FROM_ORDERS`, `EMAIL_FROM_HELLO` | Verified sender addresses in Resend |
| `ADMIN_NOTIFY_EMAIL` | Where contact-form notifications go |

### 6. Create an admin user (required for `/admin`)

1. Supabase **Authentication → Users → Add user** (email + password).  
2. Copy the user’s **UUID**.  
3. **SQL editor:**

```sql
INSERT INTO public.profiles (id, email, full_name, role)
VALUES ('<auth_user_uuid>', 'same-email-as-auth@example.com', 'Your Name', 'admin');
```

3. Sign in at **`/admin/login`** with that email and password. **`/admin`** is protected until you do this.

### 7. Stripe

- Enable **Checkout**; use **test keys** locally.  
- Create a webhook endpoint pointing to **`https://<your-domain>/api/webhook`** (use a tunnel like Stripe CLI or ngrok for local testing).  
- Subscribe to **`checkout.session.completed`** (and optionally refund events per your PRD).  
- Put the webhook signing secret in **`STRIPE_WEBHOOK_SECRET`**.

### 8. Resend

- Add and verify your sending domain (or use Resend’s test domain for development).  
- Match **`EMAIL_FROM_*`** to verified senders.

### 9. Run locally

```bash
cd web
npm install
npm run dev
```

Open `http://localhost:3000`. Test checkout with [Stripe test cards](https://docs.stripe.com/testing).

### 10. Deploy (e.g. Vercel)

- Import the **`web`** directory (or repo with root set to `web`).  
- Set **all** environment variables in the hosting dashboard (production values).  
- **`NEXT_PUBLIC_SITE_URL`** must be your production URL (used in Checkout `success_url`).  
- Redeploy after changing env vars.

### 11. Go live checks

- [ ] Production Stripe keys + live webhook URL  
- [ ] DNS / custom domain on Vercel  
- [ ] Supabase **Auth redirect URLs** include your production site if you use additional auth flows  
- [ ] Replace seed/demo content with real collections, photos, and copy in Supabase (or add admin CMS per roadmap)

---

## Project layout

- `src/app/(site)/` — public pages (home, collections, shop, blog, contact, etc.)
- `src/app/admin/` — dashboard (orders, newsletter list, contact inbox) and login
- `src/app/api/` — checkout, Stripe webhook, newsletter, contact
- `../supabase/migrations/` — PostgreSQL schema + RLS

## Content management

Collections, photos, and blog posts can be edited in the **Supabase Table Editor** until dedicated admin CMS screens are added (see `docs/product-roadmap.md`). For `next/image`, allow your image hosts in `next.config.ts`.
