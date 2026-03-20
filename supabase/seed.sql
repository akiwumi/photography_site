-- Seed dev content (run after migration)
INSERT INTO public.collections (slug, title, description, cover_image_url, published, sort_order, seo_title, seo_description)
VALUES
  (
    'diplomatic-childhood',
    'Diplomatic Childhood',
    'This series began during a summer spent in my parents'' homeland. The light was different there, and so was I. These photographs trace memory, movement, and the quiet weight of belonging across borders.',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    true,
    1,
    'Diplomatic Childhood | Akiwumi Photography',
    'Fine art photography exploring identity and return — limited edition prints.'
  ),
  (
    'urban-narratives',
    'Urban Narratives',
    'Cities tell stories in layers — glass, grit, rhythm, and pause. Urban Narratives is my long-running conversation with streets that never sleep and corners that still hold breath.',
    'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&q=80',
    true,
    2,
    'Urban Narratives | Akiwumi Photography',
    'Contemporary urban fine art photography — limited editions.'
  )
ON CONFLICT DO NOTHING;

INSERT INTO public.photos (
  title, slug, description, story, image_url, thumbnail_url,
  location, year, camera, film_type,
  is_for_sale, edition_size, edition_sold,
  price_small, price_medium, price_large,
  size_small_width, size_small_height,
  size_medium_width, size_medium_height,
  size_large_width, size_large_height,
  collection_id, featured, published, sort_order,
  alt_text, seo_title, seo_description
)
SELECT
  'Golden Hour, Accra',
  'golden-hour-accra',
  'Warm light on a quiet street.',
  'I waited three evenings for the haze to lift just enough for this frame. The color you see is exactly what the air felt like — heavy, kind, and temporary.',
  'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=1600&q=80',
  'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=600&q=80',
  'Accra', 2024, 'Leica M10', 'Digital',
  true, 15, 2,
  35000, 55000, 85000,
  30, 40, 50, 70, 70, 100,
  c.id, true, true, 1,
  'Golden hour street photograph in Accra',
  'Golden Hour, Accra | Print',
  'Limited edition fine art print — Accra series.'
FROM public.collections c WHERE c.slug = 'diplomatic-childhood' LIMIT 1;

INSERT INTO public.photos (
  title, slug, description, story, image_url, thumbnail_url,
  location, year, camera,
  is_for_sale, edition_size, edition_sold,
  price_small, price_medium, price_large,
  size_small_width, size_small_height,
  size_medium_width, size_medium_height,
  size_large_width, size_large_height,
  collection_id, published, sort_order,
  alt_text
)
SELECT
  'Corridor of Echoes',
  'corridor-of-echoes',
  'Interior light, exterior noise.',
  'A hallway that felt like a transition between two versions of the same memory.',
  'https://images.unsplash.com/photo-1518005020951-eccb49477700?w=1600&q=80',
  'https://images.unsplash.com/photo-1518005020951-eccb49477700?w=600&q=80',
  'London', 2023, 'Hasselblad 907X',
  true, 15, 0,
  40000, 60000, 95000,
  30, 40, 50, 70, 70, 100,
  c.id, true, 2,
  'Architectural interior photograph'
FROM public.collections c WHERE c.slug = 'diplomatic-childhood' LIMIT 1;

INSERT INTO public.photos (
  title, slug, description, story, image_url, thumbnail_url,
  location, year, camera,
  is_for_sale, edition_size, edition_sold,
  price_small, price_medium, price_large,
  size_small_width, size_small_height,
  size_medium_width, size_medium_height,
  size_large_width, size_large_height,
  collection_id, published, sort_order,
  alt_text
)
SELECT
  'Midnight Crossing',
  'midnight-crossing',
  'Traffic as ribbon.',
  'I wanted the city to feel like a single exhale — motion without hurry.',
  'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1600&q=80',
  'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=600&q=80',
  'New York', 2024, 'Sony A7RV',
  true, 20, 5,
  30000, 50000, 80000,
  30, 45, 60, 90, 90, 120,
  c.id, true, 1,
  'Long exposure urban street at night'
FROM public.collections c WHERE c.slug = 'urban-narratives' LIMIT 1;

INSERT INTO public.blog_posts (slug, title, excerpt, content, cover_image_url, published, featured, publish_date, tags)
VALUES (
  'what-makes-a-limited-edition-valuable',
  'What Makes a Limited Edition Print Valuable',
  'Numbers, paper, and the promise that scarcity is real — not marketing.',
  E'# The edition is a promise\n\nWhen I number a print, I''m making a commitment: this run is finite. Collectors aren''t buying "a print" — they''re buying **a specific relationship** to a moment I witnessed.\n\n## Paper and permanence\n\nI print on archival papers like Hahnemühle Photo Rag because museums do. The object should age with dignity.\n\n## Why I sell direct\n\nYou deserve clarity on price, edition count, and provenance — without a marketplace taking a third of the story.\n\n[Explore Diplomatic Childhood](/collections/diplomatic-childhood)',
  'https://images.unsplash.com/photo-1452587925148-ce544e77f70e?w=1200&q=80',
  true,
  true,
  NOW(),
  ARRAY['collecting', 'editions']
);
