-- Fix a mismatched product photo (was reusing the round marble side table shot)
update public.products
set image_url = 'https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?w=800&q=80'
where slug = 'modular-sectional-sofa';

-- Give categories their own cover photos instead of relying on client-side fallbacks
update public.categories set image_url = 'https://images.unsplash.com/photo-1604578762246-41134e37f9cc?w=600&q=80' where slug = 'tables';
update public.categories set image_url = 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=600&q=80' where slug = 'sofas';
update public.categories set image_url = 'https://images.unsplash.com/photo-1519947486511-46149fa0a254?w=600&q=80' where slug = 'chairs';
update public.categories set image_url = 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=600&q=80' where slug = 'lighting';
update public.categories set image_url = 'https://images.unsplash.com/photo-1524634126442-357e0eac3c14?w=600&q=80' where slug = 'decor';
update public.categories set image_url = 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=600&q=80' where slug = 'storage';

-- More products, verified distinct photos, spread across every category
insert into public.products (
  name, slug, description, price_kobo, compare_at_price_kobo,
  category_id, stock, is_featured, is_new, is_sale, image_url
) values
(
  'Walnut Dining Table',
  'walnut-dining-table',
  'Live-edge walnut dining table for six, paired beautifully with layered pendant light.',
  32000000, 36000000,
  (select id from public.categories where slug = 'tables'),
  7, true, true, true,
  'https://images.unsplash.com/photo-1604578762246-41134e37f9cc?w=800&q=80'
),
(
  'Nordic Side Table',
  'nordic-side-table',
  'Pale ash side table with tapered legs — a quiet corner piece for reading nooks.',
  15500000, null,
  (select id from public.categories where slug = 'tables'),
  14, false, true, false,
  'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800&q=80'
),
(
  'Tan Leather Sofa',
  'tan-leather-sofa',
  'Full-grain tan leather three-seater on a solid oak frame. Ages beautifully with use.',
  52500000, 58000000,
  (select id from public.categories where slug = 'sofas'),
  5, true, false, true,
  'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=800&q=80'
),
(
  'Boucle Cream Sofa',
  'boucle-cream-sofa',
  'Curved boucle sofa in warm cream with a soft, oversized silhouette.',
  58500000, null,
  (select id from public.categories where slug = 'sofas'),
  4, true, true, false,
  'https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=800&q=80'
),
(
  'Shell Lounge Chair',
  'shell-lounge-chair',
  'Sculptural shell-seat lounge chair in ivory leather on a natural oak base.',
  19500000, null,
  (select id from public.categories where slug = 'chairs'),
  11, true, false, false,
  'https://images.unsplash.com/photo-1519947486511-46149fa0a254?w=800&q=80'
),
(
  'Brass Cluster Pendant',
  'brass-cluster-pendant',
  'Five-piece brushed brass pendant cluster. A warm, sculptural centrepiece over dining tables.',
  16500000, 19000000,
  (select id from public.categories where slug = 'lighting'),
  9, true, true, true,
  'https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=800&q=80'
),
(
  'Tripod Table Lamp',
  'tripod-table-lamp',
  'Oak tripod table lamp with a linen drum shade. Soft, warm light for bedside or console.',
  7500000, null,
  (select id from public.categories where slug = 'lighting'),
  22, false, false, false,
  'https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?w=800&q=80'
),
(
  'Brass Wall Sconce',
  'brass-wall-sconce',
  'Adjustable brass wall sconce with a swing arm. Directional light with a soft glow.',
  5800000, null,
  (select id from public.categories where slug = 'lighting'),
  18, false, true, false,
  'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=800&q=80'
),
(
  'Console Styling Edit',
  'console-styling-edit',
  'A curated set of vases, trays and objets for styling consoles and open shelving.',
  3200000, null,
  (select id from public.categories where slug = 'decor'),
  25, false, false, true,
  'https://images.unsplash.com/photo-1524634126442-357e0eac3c14?w=800&q=80'
),
(
  'Floating Wall Shelf Set',
  'floating-wall-shelf-set',
  'Set of oak floating shelves in graduated sizes. Wall-mounted, hardware included.',
  8500000, 9800000,
  (select id from public.categories where slug = 'storage'),
  16, true, false, true,
  'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?w=800&q=80'
),
(
  'Modular Bookshelf Unit',
  'modular-bookshelf-unit',
  'Floor-to-ceiling oak shelving, built in modular sections to fit any wall.',
  42500000, null,
  (select id from public.categories where slug = 'storage'),
  3, true, true, false,
  'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=800&q=80'
)
on conflict (slug) do nothing;
