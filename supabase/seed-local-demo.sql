-- =============================================================================
-- Local demo seed — uses images from public/demo/
-- =============================================================================
-- Run this in the Supabase SQL Editor:
-- https://supabase.com/dashboard/project/ngyyukhkdykjjpagbrch/sql/new
--
-- Re-runnable: deletes LOCAL-* variants then reinserts cleanly.
-- =============================================================================

begin;

-- Categories
insert into public.categories (slug, name, name_fr, sort_order, is_active) values
  ('tshirts',   'تيشيرتات',      'T-Shirts',  1, true),
  ('chemises',  'قمصان',         'Chemises',  2, true),
  ('pantalons', 'بناطيل',        'Pantalons', 3, true),
  ('hoodies',   'سويت شيرت',     'Hoodies',   4, true),
  ('vestes',    'جاكيتات',       'Vestes',    5, true),
  ('sport',     'ملابس رياضية',  'Sport',     6, true),
  ('shorts',    'شورتات',        'Shorts',    7, true),
  ('polos',     'بولو',          'Polos',     8, true)
on conflict (slug) do nothing;

-- Products
insert into public.products (slug, name, name_fr, description, description_fr, kind, status, published_at, category_id)
select v.slug, v.name, v.name_fr, v.desc_ar, v.desc_fr, 'single', 'published', now(), c.id
from (values
  ('acid-oversized-tshirt',  'تيشيرت أوفرسايز أسيد',      'T-Shirt Oversize Acid Wash',    'تيشيرت بقصة واسعة بتأثير الغسيل الحمضي.', 'T-shirt oversize effet acid wash.',     'tshirts'),
  ('tshirt-oversize-basic',  'تيشيرت أوفرسايز بيسيك',     'T-Shirt Oversize Basic',        'تيشيرت بقصة واسعة للاستخدام اليومي.',    'T-shirt oversize basique.',             'tshirts'),
  ('tshirt-regular',         'تيشيرت عادي',                'T-Shirt Regular',               'تيشيرت بقصة كلاسيكية مريحة.',            'T-shirt coupe classique.',              'tshirts'),
  ('tshirt-manches-longues', 'تيشيرت أكمام طويلة',         'T-Shirt Manches Longues',       'تيشيرت بأكمام طويلة للطقس البارد.',       'T-shirt manches longues.',              'tshirts'),
  ('chemise-casual',         'قميص كاجوال',                'Chemise Casual',                'قميص عصري مريح للاستخدام اليومي.',        'Chemise décontractée moderne.',         'chemises'),
  ('pantalon-cargo',         'بنطال كارقو',                'Pantalon Cargo',                'بنطال كارقو عملي بجيوب متعددة.',           'Pantalon cargo avec nombreuses poches.','pantalons'),
  ('jean-slim',              'جينز ضيق',                   'Jean Slim',                     'جينز ضيق بقماش مرن ومريح.',               'Jean slim en tissu stretch.',           'pantalons'),
  ('hoodie-classique',       'هودي كلاسيكي',               'Hoodie Classique',              'هودي بقماش ثقيل دافئ.',                   'Hoodie en tissu épais et chaud.',       'hoodies'),
  ('hoodie-zip',             'هودي بسحاب',                 'Hoodie Zip',                    'هودي بسحاب كامل وجيبين.',                  'Hoodie avec fermeture éclair.',         'hoodies'),
  ('sweatshirt-col-rond',    'سويت شيرت رقبة دائرية',      'Sweatshirt Col Rond',           'سويت شيرت بسيط برقبة دائرية.',            'Sweatshirt simple col rond.',           'hoodies'),
  ('pull-maille',            'بولوفر محبوك',               'Pull en Maille',                'بولوفر محبوك دافئ.',                       'Pull tricoté chaud.',                   'hoodies'),
  ('veste-coupe-vent',       'جاكيت مقاوم للريح',          'Veste Coupe-Vent',              'جاكيت خفيف مقاوم للريح.',                  'Veste légère coupe-vent.',              'vestes'),
  ('debardeur-sport',        'قميص رياضي',                 'Débardeur Sport',               'قميص رياضي خفيف للتمارين.',               'Débardeur léger pour le sport.',        'sport'),
  ('short-classique',        'شورت كلاسيكي',               'Short Classique',               'شورت كلاسيكي مريح للصيف.',                'Short classique pour l''été.',          'shorts'),
  ('wide-short',             'شورت واسع',                  'Short Wide Leg',                'شورت بقصة واسعة عصرية.',                   'Short coupe large moderne.',            'shorts'),
  ('polo-demi-manches',      'بولو نصف كم',                'Polo Demi-Manches',             'بولو بياقة أنيقة للعمل والخروج.',          'Polo col élégant.',                     'polos')
) as v(slug, name, name_fr, desc_ar, desc_fr, cat_slug)
join public.categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;

-- Clean up any previous LOCAL variants to allow re-running
delete from public.product_variants
where sku like 'LOCAL-%'
  and product_id in (select id from public.products where slug in (
    'acid-oversized-tshirt','tshirt-oversize-basic','tshirt-regular','tshirt-manches-longues',
    'chemise-casual','pantalon-cargo','jean-slim','hoodie-classique','hoodie-zip',
    'sweatshirt-col-rond','pull-maille','veste-coupe-vent','debardeur-sport',
    'short-classique','wide-short','polo-demi-manches'
  ));

-- =============================================================================
-- acid-oversized-tshirt
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 2500, 20, v.so
from public.products p,
(values ('Noir Acid','#1a1a1a','LOCAL-AOT-BLK',0),('Bleu Acid','#4169a1','LOCAL-AOT-BLU',1),('Marron Acid','#8b4513','LOCAL-AOT-BRN',2),('Gris Acid','#808080','LOCAL-AOT-GRY',3)) as v(cn,cx,sku,so)
where p.slug = 'acid-oversized-tshirt';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/acid-oversized-tshirt/' || case pv.sku
    when 'LOCAL-AOT-BLK' then 'acid-washed-black'
    when 'LOCAL-AOT-BLU' then 'acid-washed-blue'
    when 'LOCAL-AOT-BRN' then 'acid-washed-brown'
    when 'LOCAL-AOT-GRY' then 'acid-washed-grey'
  end || '.webp',
  'Acid Oversized T-Shirt', 0
from public.product_variants pv where pv.sku in ('LOCAL-AOT-BLK','LOCAL-AOT-BLU','LOCAL-AOT-BRN','LOCAL-AOT-GRY');

-- =============================================================================
-- tshirt-oversize-basic
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 2200, 20, v.so
from public.products p,
(values ('Noir','#111114','LOCAL-TOB-BLK',0),('Bleu Nuit','#1c2a4a','LOCAL-TOB-NVY',1),('Blanc Cassé','#faf9f6','LOCAL-TOB-OFW',2),('Vert Olive','#6b6b3a','LOCAL-TOB-OLV',3)) as v(cn,cx,sku,so)
where p.slug = 'tshirt-oversize-basic';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/tshirt-oversize-basic/' || case pv.sku
    when 'LOCAL-TOB-BLK' then 'black'
    when 'LOCAL-TOB-NVY' then 'navy-blue'
    when 'LOCAL-TOB-OFW' then 'off-white'
    when 'LOCAL-TOB-OLV' then 'olive-green'
  end || '.webp',
  'T-Shirt Oversize Basic', 0
from public.product_variants pv where pv.sku in ('LOCAL-TOB-BLK','LOCAL-TOB-NVY','LOCAL-TOB-OFW','LOCAL-TOB-OLV');

-- =============================================================================
-- tshirt-regular
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 1900, 20, v.so
from public.products p,
(values ('Noir','#111114','LOCAL-TRG-BLK',0),('Bleu Nuit','#1c2a4a','LOCAL-TRG-NVY',1),('Beige Sable','#d2b48c','LOCAL-TRG-SND',2),('Blanc','#ffffff','LOCAL-TRG-WHT',3)) as v(cn,cx,sku,so)
where p.slug = 'tshirt-regular';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/tshirt-regular/' || case pv.sku
    when 'LOCAL-TRG-BLK' then 'black'
    when 'LOCAL-TRG-NVY' then 'navy-blue'
    when 'LOCAL-TRG-SND' then 'sand-beige'
    when 'LOCAL-TRG-WHT' then 'white'
  end || '.webp',
  'T-Shirt Regular', 0
from public.product_variants pv where pv.sku in ('LOCAL-TRG-BLK','LOCAL-TRG-NVY','LOCAL-TRG-SND','LOCAL-TRG-WHT');

-- =============================================================================
-- tshirt-manches-longues
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 2300, 20, v.so
from public.products p,
(values ('Noir','#111114','LOCAL-TML-BLK',0),('Bordeaux','#722f37','LOCAL-TML-BRD',1),('Bleu Nuit','#1c2a4a','LOCAL-TML-NVY',2),('Blanc','#ffffff','LOCAL-TML-WHT',3)) as v(cn,cx,sku,so)
where p.slug = 'tshirt-manches-longues';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/tshirt-manches-longues/' || case pv.sku
    when 'LOCAL-TML-BLK' then 'black'
    when 'LOCAL-TML-BRD' then 'burgundy'
    when 'LOCAL-TML-NVY' then 'navy-blue'
    when 'LOCAL-TML-WHT' then 'white'
  end || '.webp',
  'T-Shirt Manches Longues', 0
from public.product_variants pv where pv.sku in ('LOCAL-TML-BLK','LOCAL-TML-BRD','LOCAL-TML-NVY','LOCAL-TML-WHT');

-- =============================================================================
-- chemise-casual
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 3200, 20, v.so
from public.products p,
(values ('Noir','#111114','LOCAL-CHC-BLK',0),('Vert Olive','#6b6b3a','LOCAL-CHC-OLV',1),('Bleu Ciel','#87ceeb','LOCAL-CHC-SKY',2),('Blanc','#ffffff','LOCAL-CHC-WHT',3)) as v(cn,cx,sku,so)
where p.slug = 'chemise-casual';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/chemise-casual/' || case pv.sku
    when 'LOCAL-CHC-BLK' then 'black'
    when 'LOCAL-CHC-OLV' then 'olive-green'
    when 'LOCAL-CHC-SKY' then 'sky-blue'
    when 'LOCAL-CHC-WHT' then 'white'
  end || '.webp',
  'Chemise Casual', 0
from public.product_variants pv where pv.sku in ('LOCAL-CHC-BLK','LOCAL-CHC-OLV','LOCAL-CHC-SKY','LOCAL-CHC-WHT');

-- =============================================================================
-- pantalon-cargo
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 3800, 20, v.so
from public.products p,
(values ('Beige','#d8c7a8','LOCAL-PCG-BGE',0),('Noir','#111114','LOCAL-PCG-BLK',1),('Vert Olive','#6b6b3a','LOCAL-PCG-OLV',2),('Gris Pierre','#808080','LOCAL-PCG-STG',3)) as v(cn,cx,sku,so)
where p.slug = 'pantalon-cargo';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/pantalon-cargo/' || case pv.sku
    when 'LOCAL-PCG-BGE' then 'beige'
    when 'LOCAL-PCG-BLK' then 'black'
    when 'LOCAL-PCG-OLV' then 'olive-green'
    when 'LOCAL-PCG-STG' then 'stone-grey'
  end || '.webp',
  'Pantalon Cargo', 0
from public.product_variants pv where pv.sku in ('LOCAL-PCG-BGE','LOCAL-PCG-BLK','LOCAL-PCG-OLV','LOCAL-PCG-STG');

-- =============================================================================
-- jean-slim
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 4200, 20, v.so
from public.products p,
(values ('Noir','#111114','LOCAL-JSL-BLK',0),('Indigo Foncé','#2d2f6d','LOCAL-JSL-DKI',1),('Gris Wash','#808080','LOCAL-JSL-GRW',2),('Bleu Clair','#87ceeb','LOCAL-JSL-LWB',3)) as v(cn,cx,sku,so)
where p.slug = 'jean-slim';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/jean-slim/' || case pv.sku
    when 'LOCAL-JSL-BLK' then 'black'
    when 'LOCAL-JSL-DKI' then 'dark-indigo'
    when 'LOCAL-JSL-GRW' then 'grey-wash'
    when 'LOCAL-JSL-LWB' then 'light-wash-blue'
  end || '.webp',
  'Jean Slim', 0
from public.product_variants pv where pv.sku in ('LOCAL-JSL-BLK','LOCAL-JSL-DKI','LOCAL-JSL-GRW','LOCAL-JSL-LWB');

-- =============================================================================
-- hoodie-classique
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 4500, 20, v.so
from public.products p,
(values ('Noir','#111114','LOCAL-HCL-BLK',0),('Bordeaux','#722f37','LOCAL-HCL-BRD',1),('Gris Chiné','#9b9b9b','LOCAL-HCL-HGR',2),('Bleu Nuit','#1c2a4a','LOCAL-HCL-NVY',3)) as v(cn,cx,sku,so)
where p.slug = 'hoodie-classique';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/hoodie-classique/' || case pv.sku
    when 'LOCAL-HCL-BLK' then 'black'
    when 'LOCAL-HCL-BRD' then 'bordeaux-red'
    when 'LOCAL-HCL-HGR' then 'heather-grey'
    when 'LOCAL-HCL-NVY' then 'navy-blue'
  end || '.webp',
  'Hoodie Classique', 0
from public.product_variants pv where pv.sku in ('LOCAL-HCL-BLK','LOCAL-HCL-BRD','LOCAL-HCL-HGR','LOCAL-HCL-NVY');

-- =============================================================================
-- hoodie-zip
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 4800, 20, v.so
from public.products p,
(values ('Noir','#111114','LOCAL-HZP-BLK',0),('Crème','#fffdd0','LOCAL-HZP-CRM',1),('Bleu Nuit','#1c2a4a','LOCAL-HZP-NVY',2),('Vert Olive','#6b6b3a','LOCAL-HZP-OLV',3)) as v(cn,cx,sku,so)
where p.slug = 'hoodie-zip';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/hoodie-zip/' || case pv.sku
    when 'LOCAL-HZP-BLK' then 'black'
    when 'LOCAL-HZP-CRM' then 'cream'
    when 'LOCAL-HZP-NVY' then 'navy-blue'
    when 'LOCAL-HZP-OLV' then 'olive-green'
  end || '.webp',
  'Hoodie Zip', 0
from public.product_variants pv where pv.sku in ('LOCAL-HZP-BLK','LOCAL-HZP-CRM','LOCAL-HZP-NVY','LOCAL-HZP-OLV');

-- =============================================================================
-- sweatshirt-col-rond
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 3600, 20, v.so
from public.products p,
(values ('Bordeaux','#722f37','LOCAL-SCR-BRG',0),('Vert Forêt','#228b22','LOCAL-SCR-FGR',1),('Gris Clair','#d3d3d3','LOCAL-SCR-LGR',2),('Bleu Nuit','#1c2a4a','LOCAL-SCR-NVY',3)) as v(cn,cx,sku,so)
where p.slug = 'sweatshirt-col-rond';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/sweatshirt-col-rond/' || case pv.sku
    when 'LOCAL-SCR-BRG' then 'burgundy'
    when 'LOCAL-SCR-FGR' then 'forest-green'
    when 'LOCAL-SCR-LGR' then 'light-grey'
    when 'LOCAL-SCR-NVY' then 'navy-blue'
  end || '.webp',
  'Sweatshirt Col Rond', 0
from public.product_variants pv where pv.sku in ('LOCAL-SCR-BRG','LOCAL-SCR-FGR','LOCAL-SCR-LGR','LOCAL-SCR-NVY');

-- =============================================================================
-- pull-maille
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 3900, 20, v.so
from public.products p,
(values ('Camel','#c19a6b','LOCAL-PML-CML',0),('Anthracite','#36454f','LOCAL-PML-CHR',1),('Crème','#fffdd0','LOCAL-PML-CRM',2),('Bleu Nuit','#1c2a4a','LOCAL-PML-NVY',3)) as v(cn,cx,sku,so)
where p.slug = 'pull-maille';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/pull-maille/' || case pv.sku
    when 'LOCAL-PML-CML' then 'camel'
    when 'LOCAL-PML-CHR' then 'charcoal'
    when 'LOCAL-PML-CRM' then 'cream'
    when 'LOCAL-PML-NVY' then 'navy-blue'
  end || '.webp',
  'Pull en Maille', 0
from public.product_variants pv where pv.sku in ('LOCAL-PML-CML','LOCAL-PML-CHR','LOCAL-PML-CRM','LOCAL-PML-NVY');

-- =============================================================================
-- veste-coupe-vent
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 5500, 20, v.so
from public.products p,
(values ('Noir','#111114','LOCAL-VCV-BLK',0),('Gris','#808080','LOCAL-VCV-GRY',1),('Kaki','#c3b091','LOCAL-VCV-KHK',2),('Bleu Nuit','#1c2a4a','LOCAL-VCV-NVY',3)) as v(cn,cx,sku,so)
where p.slug = 'veste-coupe-vent';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/veste-coupe-vent/' || case pv.sku
    when 'LOCAL-VCV-BLK' then 'black'
    when 'LOCAL-VCV-GRY' then 'grey'
    when 'LOCAL-VCV-KHK' then 'khaki'
    when 'LOCAL-VCV-NVY' then 'navy-blue'
  end || '.webp',
  'Veste Coupe-Vent', 0
from public.product_variants pv where pv.sku in ('LOCAL-VCV-BLK','LOCAL-VCV-GRY','LOCAL-VCV-KHK','LOCAL-VCV-NVY');

-- =============================================================================
-- debardeur-sport
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 1800, 20, v.so
from public.products p,
(values ('Noir','#111114','LOCAL-DBS-BLK',0),('Rouge','#dc2626','LOCAL-DBS-RED',1),('Bleu Roi','#4169e1','LOCAL-DBS-RBL',2),('Blanc','#ffffff','LOCAL-DBS-WHT',3)) as v(cn,cx,sku,so)
where p.slug = 'debardeur-sport';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/debardeur-sport/' || case pv.sku
    when 'LOCAL-DBS-BLK' then 'black'
    when 'LOCAL-DBS-RED' then 'red'
    when 'LOCAL-DBS-RBL' then 'royal-blue'
    when 'LOCAL-DBS-WHT' then 'white'
  end || '.webp',
  'Débardeur Sport', 0
from public.product_variants pv where pv.sku in ('LOCAL-DBS-BLK','LOCAL-DBS-RED','LOCAL-DBS-RBL','LOCAL-DBS-WHT');

-- =============================================================================
-- short-classique
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 2100, 20, v.so
from public.products p,
(values ('Noir','#111114','LOCAL-SHC-BLK',0),('Gris Chiné','#9b9b9b','LOCAL-SHC-HGR',1),('Bleu Nuit','#1c2a4a','LOCAL-SHC-NVY',2),('Vert Olive','#6b6b3a','LOCAL-SHC-OLV',3)) as v(cn,cx,sku,so)
where p.slug = 'short-classique';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/short-classique/' || case pv.sku
    when 'LOCAL-SHC-BLK' then 'black'
    when 'LOCAL-SHC-HGR' then 'heather-grey'
    when 'LOCAL-SHC-NVY' then 'navy-blue'
    when 'LOCAL-SHC-OLV' then 'olive-green'
  end || '.webp',
  'Short Classique', 0
from public.product_variants pv where pv.sku in ('LOCAL-SHC-BLK','LOCAL-SHC-HGR','LOCAL-SHC-NVY','LOCAL-SHC-OLV');

-- =============================================================================
-- wide-short
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 2400, 20, v.so
from public.products p,
(values ('Beige','#d8c7a8','LOCAL-WSH-BGE',0),('Noir','#111114','LOCAL-WSH-BLK',1),('Vert Olive','#6b6b3a','LOCAL-WSH-OLV',2),('Gris Pierre','#808080','LOCAL-WSH-STG',3)) as v(cn,cx,sku,so)
where p.slug = 'wide-short';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/wide-short/' || case pv.sku
    when 'LOCAL-WSH-BGE' then 'beige'
    when 'LOCAL-WSH-BLK' then 'black'
    when 'LOCAL-WSH-OLV' then 'olive-green'
    when 'LOCAL-WSH-STG' then 'stone-grey'
  end || '.webp',
  'Wide Short', 0
from public.product_variants pv where pv.sku in ('LOCAL-WSH-BGE','LOCAL-WSH-BLK','LOCAL-WSH-OLV','LOCAL-WSH-STG');

-- =============================================================================
-- polo-demi-manches
-- =============================================================================
insert into public.product_variants (product_id, color_name, color_hex, sku, price, stock, sort_order)
select p.id, v.cn, v.cx, v.sku, 2800, 20, v.so
from public.products p,
(values ('Bordeaux','#722f37','LOCAL-PDM-BRD',0),('Vert Forêt','#228b22','LOCAL-PDM-FGR',1),('Bleu Nuit','#1c2a4a','LOCAL-PDM-NVY',2),('Blanc','#ffffff','LOCAL-PDM-WHT',3)) as v(cn,cx,sku,so)
where p.slug = 'polo-demi-manches';

insert into public.variant_images (variant_id, url, alt, sort_order)
select pv.id,
  '/demo/polo-demi-manches/' || case pv.sku
    when 'LOCAL-PDM-BRD' then 'bordeaux-red'
    when 'LOCAL-PDM-FGR' then 'forest-green'
    when 'LOCAL-PDM-NVY' then 'navy-blue'
    when 'LOCAL-PDM-WHT' then 'white'
  end || '.webp',
  'Polo Demi-Manches', 0
from public.product_variants pv where pv.sku in ('LOCAL-PDM-BRD','LOCAL-PDM-FGR','LOCAL-PDM-NVY','LOCAL-PDM-WHT');

commit;
