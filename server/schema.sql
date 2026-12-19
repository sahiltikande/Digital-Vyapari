-- Digital Vyapari — PostgreSQL Schema
-- Open this database in DBeaver / pgAdmin to inspect and manage records.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  uid VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('Vyapari', 'Shopkeeper')),
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farmer_data (
  id SERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(255),
  address TEXT,
  material_type VARCHAR(80) NOT NULL,
  material VARCHAR(160) NOT NULL,
  quantity NUMERIC(12, 2) NOT NULL CHECK (quantity > 0),
  rate NUMERIC(12, 2) NOT NULL CHECK (rate > 0),
  final_price NUMERIC(14, 2) GENERATED ALWAYS AS (quantity * rate) STORED,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  customer_name VARCHAR(160) NOT NULL,
  address TEXT NOT NULL,
  material VARCHAR(160) NOT NULL,
  type VARCHAR(80) NOT NULL,
  listing_id INTEGER REFERENCES farmer_data(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  rate NUMERIC(12, 2) NOT NULL CHECK (rate > 0),
  total NUMERIC(14, 2) GENERATED ALWAYS AS (quantity * rate) STORED,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  placed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  placed_by INTEGER REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_farmer_data_type ON farmer_data (material_type);
CREATE INDEX IF NOT EXISTS idx_farmer_data_created_at ON farmer_data (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_placed_at ON orders (placed_at DESC);
