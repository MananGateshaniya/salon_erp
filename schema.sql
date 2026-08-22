


DROP TABLE IF EXISTS invoice_items CASCADE;
DROP TABLE IF EXISTS invoices CASCADE;
DROP TABLE IF EXISTS stock_adjustments CASCADE;
DROP TABLE IF EXISTS purchase_orders CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS vendors CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS staff CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================
-- CREATE TABLES
-- ============================================

-- Customers table
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(255),
    preferences TEXT,
    allergies TEXT,
    joined_date DATE DEFAULT CURRENT_DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Staff table
CREATE TABLE staff (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(255),
    skills TEXT,
    active BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Services table
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    duration_min INTEGER,
    price DECIMAL(10, 2),
    active BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vendors table
CREATE TABLE vendors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    stock_qty DECIMAL(10, 2) DEFAULT 0,
    stock_size VARCHAR(50),
    reorder_level DECIMAL(10, 2) DEFAULT 0,
    unit_cost DECIMAL(10, 2),
    retail_price DECIMAL(10, 2),
    vendor_id INTEGER REFERENCES vendors(id),
    product_type VARCHAR(50) DEFAULT 'consumable',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Appointments table
CREATE TABLE appointments (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id),
    service_id INTEGER REFERENCES services(id),
    staff_id INTEGER REFERENCES staff(id),
    appt_datetime TIMESTAMP NOT NULL,
    status VARCHAR(50) DEFAULT 'booked',
    notes TEXT,
    checked_in_time TIMESTAMP,
    auto_cancelled_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Purchase orders table
CREATE TABLE purchase_orders (
    id SERIAL PRIMARY KEY,
    vendor_id INTEGER REFERENCES vendors(id),
    product_id INTEGER REFERENCES products(id),
    quantity DECIMAL(10, 2),
    unit_cost DECIMAL(10, 2),
    total_cost DECIMAL(10, 2),
    order_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(50) DEFAULT 'pending',
    received_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stock adjustments table
CREATE TABLE stock_adjustments (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products(id),
    adjustment_qty DECIMAL(10, 2),
    reason TEXT,
    adjustment_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Invoices table
CREATE TABLE invoices (
    id SERIAL PRIMARY KEY,
    invoice_number VARCHAR(50) UNIQUE,
    customer_id INTEGER REFERENCES customers(id),
    staff_id INTEGER REFERENCES staff(id),
    appointment_id INTEGER REFERENCES appointments(id),
    subtotal DECIMAL(10, 2),
    discount DECIMAL(10, 2) DEFAULT 0,
    tax DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(10, 2),
    payment_mode VARCHAR(50),
    payment_mode_2 VARCHAR(50),
    amount_mode_1 DECIMAL(10, 2),
    amount_mode_2 DECIMAL(10, 2),
    invoice_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Invoice items table
CREATE TABLE invoice_items (
    id SERIAL PRIMARY KEY,
    invoice_id INTEGER REFERENCES invoices(id) ON DELETE CASCADE,
    item_type VARCHAR(50),
    item_id INTEGER,
    quantity INTEGER,
    unit_price DECIMAL(10, 2),
    line_total DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table (for authentication)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_is_active ON customers(is_active);
CREATE INDEX idx_staff_phone ON staff(phone);
CREATE INDEX idx_staff_is_active ON staff(is_active);
CREATE INDEX idx_services_is_active ON services(is_active);
CREATE INDEX idx_appointments_datetime ON appointments(appt_datetime);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_invoices_date ON invoices(invoice_date);
CREATE INDEX idx_invoices_number ON invoices(invoice_number);
CREATE INDEX idx_products_vendor ON products(vendor_id);
CREATE INDEX idx_vendors_is_active ON vendors(is_active);

-- ============================================
-- INSERT DEFAULT DATA
-- ============================================

-- Insert demo admin user
-- Username: admin
-- Password: admin123
INSERT INTO users (username, password, name, role) VALUES 
('admin', '$2a$10$rN8eH5VYW5DvJxR5qWqPLeLW8YZ7ZJqC/QN5fWq7YvJr8XdJ5xM7G', 'Administrator', 'admin');

-- Insert sample staff (optional)
INSERT INTO staff (name, phone, email, skills, active, is_active) VALUES
('Sarah Johnson', '9876543210', 'sarah@salon.com', 'Haircut, Coloring, Styling', true, true),
('Mike Wilson', '9876543211', 'mike@salon.com', 'Beard Trim, Massage', true, true),
('Emma Davis', '9876543212', 'emma@salon.com', 'Manicure, Pedicure, Spa', true, true);

-- Insert sample services (optional)
INSERT INTO services (name, category, duration_min, price, active, is_active) VALUES
('Haircut - Men', 'Hair', 30, 500.00, true, true),
('Haircut - Women', 'Hair', 45, 800.00, true, true),
('Hair Coloring', 'Hair', 120, 2500.00, true, true),
('Beard Trim', 'Grooming', 20, 300.00, true, true),
('Facial', 'Spa', 60, 1500.00, true, true),
('Manicure', 'Nails', 45, 600.00, true, true),
('Pedicure', 'Nails', 60, 800.00, true, true),
('Body Massage', 'Spa', 90, 2000.00, true, true);

-- Insert sample vendors (optional)
INSERT INTO vendors (name, contact_person, phone, email, is_active) VALUES
('Beauty Supplies Co.', 'John Doe', '9123456789', 'john@beautysupplies.com', true),
('Professional Hair Products', 'Jane Smith', '9123456790', 'jane@hairproducts.com', true),
('Spa Essentials Ltd.', 'Robert Brown', '9123456791', 'robert@spaessentials.com', true);

-- Insert sample products (optional)
INSERT INTO products (name, category, stock_qty, stock_size, reorder_level, unit_cost, retail_price, vendor_id, product_type) VALUES
('Shampoo Professional', 'Hair Care', 50, '500ml', 10, 150.00, 250.00, 1, 'consumable'),
('Hair Color Cream', 'Hair Care', 30, '100ml', 5, 200.00, 350.00, 2, 'consumable'),
('Face Mask Premium', 'Skin Care', 20, '50g', 5, 100.00, 180.00, 3, 'consumable'),
('Hair Serum', 'Hair Care', 15, '100ml', 3, 180.00, 320.00, 2, 'retail'),
('Body Lotion', 'Skin Care', 25, '200ml', 5, 120.00, 220.00, 3, 'retail');

-- Insert sample customers (optional)
INSERT INTO customers (name, phone, email, preferences, allergies, is_active) VALUES
('Rajesh Kumar', '9001234567', 'rajesh@email.com', 'Prefers evening appointments', 'None', true),
('Priya Sharma', '9001234568', 'priya@email.com', 'Likes herbal products', 'Sensitive to chemicals', true),
('Amit Patel', '9001234569', 'amit@email.com', 'Regular customer, monthly appointments', 'None', true);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Count records in each table
SELECT 'users' AS table_name, COUNT(*) AS record_count FROM users
UNION ALL
SELECT 'customers', COUNT(*) FROM customers
UNION ALL
SELECT 'staff', COUNT(*) FROM staff
UNION ALL
SELECT 'services', COUNT(*) FROM services
UNION ALL
SELECT 'vendors', COUNT(*) FROM vendors
UNION ALL
SELECT 'products', COUNT(*) FROM products;

