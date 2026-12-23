-- TSR Oil Rotary — Supabase Quick SQL Reference
-- Recommended: run `npm run db:seed` inside /server after running 001_initial_schema.sql
-- so bcrypt password hashes for admin & sample customer accounts are generated securely.
--
-- This standalone SQL snippet seeds coupons and categories safely via Supabase SQL Editor
-- if you want to verify connectivity immediately:

INSERT INTO categories (name, slug, description, image_url, display_order) VALUES
  ('Wood-Pressed Oils', 'wood-pressed-oils', 'Slow-extracted below 45°C in traditional Vagai wood rotaries.', '/images/oil-groundnut.svg', 1),
  ('Traditional Oils', 'traditional-oils', 'Single-origin heritage oils crafted for wellness rituals and cooking.', '/images/oil-castor.svg', 2),
  ('Artisan Pickles', 'artisan-pickles', 'Small-batch sun-cured pickles preserved in wood-pressed sesame oil.', '/images/pickle-mango.svg', 3),
  ('Kitchen Combos', 'kitchen-combos', 'Curated pantry boxes and tasting trios for gifting or daily use.', '/images/combo-pantry.svg', 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, is_active) VALUES
  ('PURE10', '10% off your first TSR Oil Rotary order', 'percent', 10, 499, 250, 500, TRUE),
  ('PANTRY150', 'Flat ₹150 off orders above ₹1,299', 'fixed', 150, 1299, 150, 250, TRUE),
  ('ROTARY15', '15% festive savings on combos & pickles', 'percent', 15, 799, 350, 100, TRUE)
ON CONFLICT (code) DO NOTHING;
