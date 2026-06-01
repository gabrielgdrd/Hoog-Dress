-- ================================================================
-- Hoog Dress — Complete Database Schema
-- Run this in your Supabase SQL Editor
-- ================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ── USERS ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  firstname    TEXT NOT NULL,
  lastname     TEXT NOT NULL,
  phone        TEXT,
  avatar_url   TEXT,
  loyalty_points INTEGER NOT NULL DEFAULT 0,
  total_orders   INTEGER NOT NULL DEFAULT 0,
  role         TEXT NOT NULL DEFAULT 'customer'
                 CHECK (role IN ('customer', 'vendor', 'driver', 'admin')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own profile"  ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- ── ADDRESSES ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS addresses (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label        TEXT NOT NULL DEFAULT 'Domicile',
  type         TEXT NOT NULL DEFAULT 'home' CHECK (type IN ('home', 'work', 'other')),
  street       TEXT NOT NULL,
  complement   TEXT,
  city         TEXT NOT NULL,
  postal_code  TEXT NOT NULL,
  country      TEXT NOT NULL DEFAULT 'France',
  is_default   BOOLEAN NOT NULL DEFAULT FALSE,
  district     TEXT,
  lat          DOUBLE PRECISION,
  lng          DOUBLE PRECISION,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own addresses" ON addresses
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ── SHOPS ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS shops (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT NOT NULL UNIQUE,
  name         TEXT NOT NULL,
  description  TEXT,
  logo_url     TEXT,
  banner_url   TEXT,
  cover_color  TEXT NOT NULL DEFAULT '#1A1A1A',
  address      TEXT,
  city         TEXT NOT NULL DEFAULT 'Toulouse',
  postal_code  TEXT,
  lat          DOUBLE PRECISION,
  lng          DOUBLE PRECISION,
  district     TEXT,
  rating       DOUBLE PRECISION NOT NULL DEFAULT 4.5,
  review_count INTEGER NOT NULL DEFAULT 0,
  delivery_min INTEGER NOT NULL DEFAULT 25,
  delivery_max INTEGER NOT NULL DEFAULT 45,
  min_order    DOUBLE PRECISION NOT NULL DEFAULT 0,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  is_verified  BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured  BOOLEAN NOT NULL DEFAULT FALSE,
  owner_id     UUID REFERENCES users(id),
  categories   TEXT[] NOT NULL DEFAULT '{}',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read active shops" ON shops FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Vendors can update own shop"  ON shops FOR UPDATE USING (auth.uid() = owner_id);

-- ── PRODUCTS ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id         UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  description     TEXT,
  category        TEXT NOT NULL,
  price           DOUBLE PRECISION NOT NULL,
  original_price  DOUBLE PRECISION,
  stock           INTEGER NOT NULL DEFAULT 0,
  image_url       TEXT NOT NULL,
  sizes           TEXT[] NOT NULL DEFAULT '{}',
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured     BOOLEAN NOT NULL DEFAULT FALSE,
  is_trending     BOOLEAN NOT NULL DEFAULT FALSE,
  is_top_seller   BOOLEAN NOT NULL DEFAULT FALSE,
  is_new_arrival  BOOLEAN NOT NULL DEFAULT FALSE,
  views_today     INTEGER NOT NULL DEFAULT 0,
  purchases_today INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_shop_id   ON products(shop_id);
CREATE INDEX idx_products_category  ON products(category);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_name_trgm ON products USING gin(name gin_trgm_ops);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read active products" ON products FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Vendors can manage shop products" ON products
  USING (EXISTS (SELECT 1 FROM shops WHERE shops.id = products.shop_id AND shops.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM shops WHERE shops.id = products.shop_id AND shops.owner_id = auth.uid()));

-- ── CART ITEMS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cart_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  shop_id     UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  quantity    INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  size        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, product_id, size)
);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own cart" ON cart_items
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ── DRIVERS ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS drivers (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firstname         TEXT NOT NULL,
  lastname          TEXT NOT NULL,
  phone             TEXT,
  avatar_url        TEXT,
  is_online         BOOLEAN NOT NULL DEFAULT FALSE,
  vehicle_type      TEXT NOT NULL DEFAULT 'vélo',
  rating            DOUBLE PRECISION NOT NULL DEFAULT 5.0,
  total_deliveries  INTEGER NOT NULL DEFAULT 0,
  current_lat       DOUBLE PRECISION,
  current_lng       DOUBLE PRECISION,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read online drivers" ON drivers FOR SELECT USING (TRUE);

-- ── ORDERS ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id),
  shop_id           UUID NOT NULL REFERENCES shops(id),
  total             DOUBLE PRECISION NOT NULL,
  subtotal          DOUBLE PRECISION NOT NULL,
  delivery_fee      DOUBLE PRECISION NOT NULL,
  status            TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending','confirmed','preparing','ready','picked_up','delivered','cancelled')),
  delivery_address  JSONB NOT NULL,
  validation_code   TEXT NOT NULL,
  driver_id         UUID REFERENCES drivers(id),
  estimated_delivery TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user_id  ON orders(user_id);
CREATE INDEX idx_orders_shop_id  ON orders(shop_id);
CREATE INDEX idx_orders_status   ON orders(status);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own orders"    ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Vendors can view shop orders" ON orders FOR SELECT
  USING (EXISTS (SELECT 1 FROM shops WHERE shops.id = orders.shop_id AND shops.owner_id = auth.uid()));
CREATE POLICY "Users can create orders"      ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Vendors can update order status" ON orders FOR UPDATE
  USING (EXISTS (SELECT 1 FROM shops WHERE shops.id = orders.shop_id AND shops.owner_id = auth.uid()));

-- ── ORDER ITEMS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id    UUID NOT NULL REFERENCES products(id),
  product_name  TEXT NOT NULL,
  product_image TEXT,
  quantity      INTEGER NOT NULL,
  size          TEXT NOT NULL,
  price         DOUBLE PRECISION NOT NULL
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own order items" ON order_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));
CREATE POLICY "Vendors can view shop order items" ON order_items FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM orders
    JOIN shops ON shops.id = orders.shop_id
    WHERE orders.id = order_items.order_id AND shops.owner_id = auth.uid()
  ));
CREATE POLICY "Users can insert order items" ON order_items FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));

-- ── REALTIME ─────────────────────────────────────────────────────
-- Enable realtime on orders table for live tracking
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
ALTER PUBLICATION supabase_realtime ADD TABLE cart_items;

-- ── FUNCTIONS ────────────────────────────────────────────────────
-- Increment product views (fire-and-forget, no auth required)
CREATE OR REPLACE FUNCTION increment_product_views(product_id UUID)
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER
AS $$
BEGIN
  UPDATE products SET views_today = views_today + 1 WHERE id = product_id;
END;
$$;

-- Auto-update orders.updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO users (id, firstname, lastname, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'firstname', ''),
    COALESCE(NEW.raw_user_meta_data->>'lastname', ''),
    NEW.raw_user_meta_data->>'phone',
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
