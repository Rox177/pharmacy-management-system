-- ==============================================================================
-- PHARMACY MANAGEMENT SYSTEM (PMS) - PRODUCTION POSTGRESQL & SUPABASE SCHEMA
-- Multi-Tenant, Normalized Architecture with RLS and Stock Movement Ledger
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. PHARMACIES (Multi-Tenant Isolation)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pharmacies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    license_number VARCHAR(100) NOT NULL UNIQUE,
    tax_number VARCHAR(100),
    phone VARCHAR(50),
    email VARCHAR(255),
    address TEXT,
    currency VARCHAR(10) DEFAULT 'USD',
    tax_rate NUMERIC(5,2) DEFAULT 15.00,
    language VARCHAR(10) DEFAULT 'en',
    theme VARCHAR(10) DEFAULT 'light',
    receipt_header TEXT,
    receipt_footer TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. USER PROFILES & ROLES
-- Role: Owner, Manager, Pharmacist, Cashier, Inventory Staff
-- ------------------------------------------------------------------------------
CREATE TYPE user_role AS ENUM ('Owner', 'Manager', 'Pharmacist', 'Cashier', 'Inventory Staff');

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    role user_role NOT NULL DEFAULT 'Pharmacist',
    is_active BOOLEAN DEFAULT TRUE,
    avatar_url TEXT,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_pharmacy ON profiles(pharmacy_id);

-- ------------------------------------------------------------------------------
-- 3. CATEGORIES & SUPPLIERS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color_code VARCHAR(30) DEFAULT 'emerald',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_categories_pharmacy ON categories(pharmacy_id);

CREATE TABLE IF NOT EXISTS suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    address TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_suppliers_pharmacy ON suppliers(pharmacy_id);

-- ------------------------------------------------------------------------------
-- 4. MEDICINES & MULTI-PACKAGING PRICE ARCHITECTURE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS medicines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    generic_name VARCHAR(255) NOT NULL,
    brand_name VARCHAR(255) NOT NULL,
    scientific_name VARCHAR(255),
    manufacturer VARCHAR(255) NOT NULL,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
    barcode VARCHAR(100) NOT NULL,
    storage_location VARCHAR(100) NOT NULL, -- e.g. Shelf A-3, Refrigerator 2
    description TEXT,
    notes TEXT,
    image_url TEXT,
    min_stock_level INTEGER DEFAULT 10,
    max_stock_level INTEGER DEFAULT 500,
    is_archived BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_barcode_per_pharmacy UNIQUE (pharmacy_id, barcode)
);

CREATE INDEX idx_medicines_pharmacy ON medicines(pharmacy_id);
CREATE INDEX idx_medicines_barcode ON medicines(pharmacy_id, barcode);
CREATE INDEX idx_medicines_names ON medicines(generic_name, brand_name);

-- Multi-Packaging Level Ratios & Multi-Unit Selling Prices
-- Levels: Carton -> Box -> Strip -> Tablet
CREATE TABLE IF NOT EXISTS medicine_packaging (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medicine_id UUID NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
    boxes_per_carton INTEGER DEFAULT 1,
    strips_per_box INTEGER DEFAULT 1,
    tablets_per_strip INTEGER DEFAULT 1,
    price_carton NUMERIC(10,2),
    price_box NUMERIC(10,2),
    price_strip NUMERIC(10,2),
    price_tablet NUMERIC(10,2),
    cost_carton NUMERIC(10,2),
    cost_box NUMERIC(10,2),
    cost_strip NUMERIC(10,2),
    cost_tablet NUMERIC(10,2),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. MEDICINE BATCHES (Expiry & Manufacturing Date Tracking)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS medicine_batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medicine_id UUID NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
    batch_number VARCHAR(100) NOT NULL,
    manufacturing_date DATE,
    expiry_date DATE NOT NULL,
    purchase_price NUMERIC(10,2) NOT NULL,
    selling_price NUMERIC(10,2) NOT NULL,
    quantity_tablets INTEGER NOT NULL DEFAULT 0, -- Base unit is always stored as total base tablets/units
    storage_location VARCHAR(100),
    supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_batch_per_medicine UNIQUE (medicine_id, batch_number)
);

CREATE INDEX idx_batches_expiry ON medicine_batches(expiry_date);

-- ------------------------------------------------------------------------------
-- 6. STOCK MOVEMENT LEDGER (Immutable Inventory Movement History)
-- ------------------------------------------------------------------------------
CREATE TYPE movement_type AS ENUM (
    'Initial Stock',
    'Purchase',
    'Sale',
    'Manual Adjustment',
    'Return from Customer',
    'Return to Supplier',
    'Damaged',
    'Expired',
    'Lost',
    'Inventory Count Correction',
    'Transfer Between Storage Locations'
);

CREATE TYPE packaging_unit AS ENUM ('Carton', 'Box', 'Strip', 'Tablet');

CREATE TABLE IF NOT EXISTS stock_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    medicine_id UUID NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
    batch_id UUID REFERENCES medicine_batches(id) ON DELETE SET NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    user_name VARCHAR(255),
    movement_type movement_type NOT NULL,
    quantity_before INTEGER NOT NULL,
    quantity_changed INTEGER NOT NULL, -- Positive for additions, negative for deductions
    quantity_after INTEGER NOT NULL,
    unit packaging_unit DEFAULT 'Tablet',
    reason TEXT NOT NULL,
    notes TEXT,
    related_purchase_id UUID,
    related_sale_id UUID,
    is_reversal BOOLEAN DEFAULT FALSE,
    reversal_of_id UUID REFERENCES stock_movements(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_stock_movements_medicine ON stock_movements(medicine_id, created_at DESC);
CREATE INDEX idx_stock_movements_pharmacy ON stock_movements(pharmacy_id, created_at DESC);

-- ------------------------------------------------------------------------------
-- 7. AUDIT LOG (User Actions & System Log)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    user_name VARCHAR(255) NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    action VARCHAR(255) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45) DEFAULT '127.0.0.1',
    device_info VARCHAR(255) DEFAULT 'Chrome / Web Client',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_pharmacy ON audit_logs(pharmacy_id, created_at DESC);

-- ------------------------------------------------------------------------------
-- 8. FUTURE ERP ARCHITECTURE (Customers, Prescriptions, POS Sales, Purchases)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255),
    allergies TEXT,
    medical_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    doctor_name VARCHAR(255) NOT NULL,
    clinic_name VARCHAR(255),
    prescription_number VARCHAR(100),
    issued_date DATE NOT NULL,
    notes TEXT,
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sales_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    cashier_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    subtotal NUMERIC(10,2) NOT NULL,
    tax_amount NUMERIC(10,2) NOT NULL,
    discount_amount NUMERIC(10,2) DEFAULT 0.00,
    total_amount NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'Cash', -- Cash, Card, Insurance
    status VARCHAR(50) DEFAULT 'Completed',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sale_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sale_id UUID NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
    medicine_id UUID NOT NULL REFERENCES medicines(id) ON DELETE RESTRICT,
    batch_id UUID REFERENCES medicine_batches(id),
    unit packaging_unit NOT NULL DEFAULT 'Tablet',
    quantity INTEGER NOT NULL,
    unit_price NUMERIC(10,2) NOT NULL,
    total_price NUMERIC(10,2) NOT NULL
);

-- ------------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE pharmacies ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicine_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Helper function to get auth pharmacy
CREATE OR REPLACE FUNCTION get_auth_pharmacy_id()
RETURNS UUID AS $$
  SELECT pharmacy_id FROM profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- RLS Policy: Users can only see data belonging to their pharmacy
CREATE POLICY "Pharmacy Isolation - Medicines" ON medicines
  FOR ALL USING (pharmacy_id = get_auth_pharmacy_id());

CREATE POLICY "Pharmacy Isolation - Stock Movements" ON stock_movements
  FOR ALL USING (pharmacy_id = get_auth_pharmacy_id());

CREATE POLICY "Pharmacy Isolation - Audit Logs" ON audit_logs
  FOR ALL USING (pharmacy_id = get_auth_pharmacy_id());

CREATE POLICY "Pharmacy Isolation - Suppliers" ON suppliers
  FOR ALL USING (pharmacy_id = get_auth_pharmacy_id());
