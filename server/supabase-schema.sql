-- =============================================
-- QuickMart POS - Supabase Database Schema
-- Run this in your Supabase SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- USERS TABLE
-- =============================================
CREATE TABLE users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'staff' CHECK (role IN ('admin', 'staff')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- PRODUCTS TABLE
-- =============================================
CREATE TABLE products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  stock INTEGER DEFAULT 0 CHECK (stock >= 0),
  product_code VARCHAR(50) UNIQUE,
  barcode VARCHAR(50) UNIQUE,
  gst_percent DECIMAL(5,2) DEFAULT 18 CHECK (gst_percent >= 0 AND gst_percent <= 100),
  image TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Text search index
CREATE INDEX idx_products_search ON products USING gin(to_tsvector('english', name || ' ' || category || ' ' || COALESCE(product_code, '')));
CREATE INDEX idx_products_category ON products (category);
CREATE INDEX idx_products_active ON products (is_active);

-- =============================================
-- BILLS TABLE
-- =============================================
CREATE TABLE bills (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  bill_number VARCHAR(50) UNIQUE NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  total_tax DECIMAL(12,2) NOT NULL,
  discount DECIMAL(12,2) DEFAULT 0,
  discount_coupon VARCHAR(100) DEFAULT '',
  grand_total DECIMAL(12,2) NOT NULL,
  customer_name VARCHAR(255) DEFAULT 'Walk-in Customer',
  customer_phone VARCHAR(20) DEFAULT '',
  payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  payment_method VARCHAR(20) DEFAULT 'cash' CHECK (payment_method IN ('cash', 'upi', 'card', 'other')),
  upi_transaction_id VARCHAR(255) DEFAULT '',
  cashier_name VARCHAR(255) NOT NULL,
  cashier_id UUID REFERENCES users(id),
  shop_name VARCHAR(255) DEFAULT '',
  shop_address TEXT DEFAULT '',
  shop_phone VARCHAR(20) DEFAULT '',
  shop_gstin VARCHAR(20) DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_bills_created ON bills (created_at DESC);
CREATE INDEX idx_bills_status ON bills (payment_status);
CREATE INDEX idx_bills_cashier ON bills (cashier_id);

-- =============================================
-- BILL ITEMS TABLE
-- =============================================
CREATE TABLE bill_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  bill_id UUID REFERENCES bills(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  name VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10,2) NOT NULL,
  gst_percent DECIMAL(5,2) DEFAULT 18,
  item_total DECIMAL(12,2) NOT NULL,
  item_tax DECIMAL(12,2) NOT NULL
);

CREATE INDEX idx_bill_items_bill ON bill_items (bill_id);

-- =============================================
-- AUTO-UPDATE updated_at TRIGGER
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER bills_updated_at BEFORE UPDATE ON bills FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =============================================
-- ROW LEVEL SECURITY (optional, enable if needed)
-- =============================================
-- For now, we use service_role key from the backend
-- so RLS is not strictly needed. You can enable later.

-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE products ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE bill_items ENABLE ROW LEVEL SECURITY;
