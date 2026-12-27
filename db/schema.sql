-- PostgreSQL schema for the warehouse inventory & fulfilment platform.
-- The runnable demo uses an in-memory store with the same shapes; this schema
-- is the production persistence design (see docs/architecture.md).
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TYPE user_role AS ENUM ('admin','warehouse','picker','viewer');
CREATE TYPE order_status AS ENUM ('draft','allocated','picking','packed','shipped','cancelled');
CREATE TYPE po_status AS ENUM ('draft','sent','partially-received','received','cancelled');
CREATE TABLE users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  role user_role NOT NULL, password_hash TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE suppliers (id TEXT PRIMARY KEY, name TEXT NOT NULL, contact_email TEXT, lead_time_days INT NOT NULL DEFAULT 5);
CREATE TABLE products (id TEXT PRIMARY KEY, sku TEXT NOT NULL UNIQUE, barcode TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'General',
  unit_cost NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  unit_price NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  reorder_point INT NOT NULL DEFAULT 10 CHECK (reorder_point >= 0),
  reorder_qty INT NOT NULL DEFAULT 50 CHECK (reorder_qty > 0),
  supplier_id TEXT REFERENCES suppliers(id), active BOOLEAN NOT NULL DEFAULT TRUE);
CREATE TABLE locations (id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, zone TEXT NOT NULL,
  aisle TEXT NOT NULL, level INT NOT NULL DEFAULT 1,
  capacity INT NOT NULL CHECK (capacity > 0),
  type TEXT NOT NULL CHECK (type IN ('pick-face','bulk','quarantine','dispatch')));
CREATE TABLE stock (id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES products(id),
  location_id TEXT NOT NULL REFERENCES locations(id), lot TEXT NOT NULL DEFAULT 'DEFAULT',
  expiry DATE, on_hand INT NOT NULL DEFAULT 0 CHECK (on_hand >= 0),
  reserved INT NOT NULL DEFAULT 0 CHECK (reserved >= 0 AND reserved <= on_hand),
  UNIQUE (product_id, location_id, lot));
CREATE INDEX stock_product_idx ON stock(product_id);
CREATE INDEX stock_fefo_idx ON stock(product_id, expiry NULLS LAST);
CREATE TABLE orders (id TEXT PRIMARY KEY, customer_name TEXT NOT NULL, customer_ref TEXT,
  channel TEXT NOT NULL DEFAULT 'web', status order_status NOT NULL DEFAULT 'draft',
  total NUMERIC(12,2) NOT NULL DEFAULT 0, promised_ship_by TIMESTAMPTZ,
  pick_errors INT NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  allocated_at TIMESTAMPTZ, packed_at TIMESTAMPTZ, shipped_at TIMESTAMPTZ);
CREATE TABLE order_lines (id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id), sku TEXT NOT NULL, qty INT NOT NULL CHECK (qty > 0),
  unit_price NUMERIC(12,2) NOT NULL);
CREATE TABLE allocations (id TEXT PRIMARY KEY, order_line_id TEXT NOT NULL REFERENCES order_lines(id) ON DELETE CASCADE,
  stock_id TEXT NOT NULL REFERENCES stock(id), qty INT NOT NULL CHECK (qty > 0),
  picked_qty INT NOT NULL DEFAULT 0 CHECK (picked_qty >= 0 AND picked_qty <= qty));
CREATE TABLE inbound_receipts (id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES products(id),
  location_id TEXT NOT NULL REFERENCES locations(id), qty INT NOT NULL, good_qty INT NOT NULL,
  damaged_qty INT NOT NULL DEFAULT 0, lot TEXT, expiry DATE,
  supplier_id TEXT REFERENCES suppliers(id), purchase_order_id TEXT,
  received_by TEXT REFERENCES users(id), received_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE purchase_orders (id TEXT PRIMARY KEY, supplier_id TEXT NOT NULL REFERENCES suppliers(id),
  status po_status NOT NULL DEFAULT 'draft', total NUMERIC(12,2) NOT NULL DEFAULT 0,
  expected_at DATE, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE purchase_order_lines (id TEXT PRIMARY KEY, purchase_order_id TEXT NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id), qty INT NOT NULL CHECK (qty > 0),
  received_qty INT NOT NULL DEFAULT 0 CHECK (received_qty <= qty), unit_cost NUMERIC(12,2) NOT NULL);
CREATE TABLE cycle_counts (id TEXT PRIMARY KEY, location_id TEXT NOT NULL REFERENCES locations(id),
  status TEXT NOT NULL DEFAULT 'open', created_at TIMESTAMPTZ NOT NULL DEFAULT now(), completed_at TIMESTAMPTZ);
CREATE TABLE cycle_count_lines (id TEXT PRIMARY KEY, cycle_count_id TEXT NOT NULL REFERENCES cycle_counts(id) ON DELETE CASCADE,
  stock_id TEXT NOT NULL REFERENCES stock(id), system_qty INT NOT NULL, counted_qty INT, variance INT);
CREATE TABLE adjustments (id TEXT PRIMARY KEY, stock_id TEXT NOT NULL REFERENCES stock(id),
  product_id TEXT NOT NULL REFERENCES products(id), delta INT NOT NULL CHECK (delta <> 0),
  reason TEXT NOT NULL CHECK (reason IN ('damage','shrinkage','count-correction','expiry','supplier-error','other')),
  note TEXT, actor_id TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE audit_log (id TEXT PRIMARY KEY, at TIMESTAMPTZ NOT NULL DEFAULT now(),
  actor_id TEXT, actor_role TEXT, action TEXT NOT NULL, entity TEXT NOT NULL, entity_id TEXT, detail JSONB);
CREATE TABLE import_quarantine (id BIGSERIAL PRIMARY KEY, line INT, row_data JSONB, reason TEXT, at TIMESTAMPTZ NOT NULL DEFAULT now());
