-- Consolidated PostgreSQL Database Schema for KeruBelle Handbag E-commerce
-- Single source of truth — UUID-based with users authentication

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables in correct order to avoid foreign key conflicts
DROP TABLE IF EXISTS inventory_logs CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS expenses CASCADE;
DROP TABLE IF EXISTS promotions CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users Table (for authentication)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash TEXT NOT NULL,
    role VARCHAR(20) CHECK (role IN ('admin', 'staff', 'customer')) NOT NULL DEFAULT 'customer',
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    email_verification_token VARCHAR(255),
    email_verification_token_expires TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Addresses Table (for user address management)
CREATE TABLE addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    label VARCHAR(100) NOT NULL,
    area VARCHAR(100) NOT NULL DEFAULT 'Select Area',
    street_address TEXT NOT NULL,
    landmark VARCHAR(200),
    phone VARCHAR(20),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for area-based queries
CREATE INDEX idx_addresses_area ON addresses(area);

-- Products Table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    type VARCHAR(50) NOT NULL,
    material VARCHAR(50) NOT NULL,
    sizes TEXT[] NOT NULL,
    colors TEXT[] NOT NULL,
    cost_price NUMERIC(10,2) NOT NULL,
    selling_price NUMERIC(10,2) NOT NULL,
    discount_price NUMERIC(10,2),
    stock_quantity INT DEFAULT 0,
    image TEXT NOT NULL,
    images TEXT[] DEFAULT '{}',
    description TEXT,
    featured BOOLEAN DEFAULT FALSE,
    new_arrival BOOLEAN DEFAULT FALSE,
    best_seller BOOLEAN DEFAULT FALSE,
    limited_edition BOOLEAN DEFAULT FALSE,
    sales_count INT DEFAULT 0,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders Table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES users(id),
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20),
    address TEXT NOT NULL,
    subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
    discount NUMERIC(12,2) DEFAULT 0,
    delivery NUMERIC(10,2) DEFAULT 0,
    total NUMERIC(12,2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Processing',
    payment_status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    payment_method VARCHAR(50),
    transaction_code VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order Items Table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    product_name VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    unit_price NUMERIC(10,2) NOT NULL,
    cost_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    color VARCHAR(50),
    size VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payments Table
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES users(id),
    customer_name VARCHAR(255),
    method VARCHAR(50) NOT NULL,
    transaction_code VARCHAR(50),
    amount NUMERIC(12,2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Expenses Table
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Promotions Table
CREATE TABLE promotions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    discount_percent NUMERIC(5,2) NOT NULL,
    usage_count INT DEFAULT 0,
    max_usage INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inventory Logs Table
CREATE TABLE inventory_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL,
    quantity INT NOT NULL,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_verification_token ON users(email_verification_token);
CREATE INDEX idx_products_type ON products(type);
CREATE INDEX idx_products_featured ON products(featured);
CREATE INDEX idx_products_new_arrival ON products(new_arrival);
CREATE INDEX idx_products_best_seller ON products(best_seller);
CREATE INDEX idx_products_limited_edition ON products(limited_edition);
CREATE INDEX idx_products_created_by ON products(created_by);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_customer_email ON orders(customer_email);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_expenses_category ON expenses(category);
CREATE INDEX idx_expenses_created_by ON expenses(created_by);
CREATE INDEX idx_promotions_code ON promotions(code);
CREATE INDEX idx_promotions_active ON promotions(active);
CREATE INDEX idx_inventory_logs_product_id ON inventory_logs(product_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_promotions_updated_at BEFORE UPDATE ON promotions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default test users
-- Admin User: handbag@kerubelle.com / admin123
-- Staff User: staff@kerubelle.com / staff123
-- Customer User: customer@email.com / customer123
INSERT INTO users (full_name, email, phone, password_hash, role) VALUES
('Admin User', 'handbag@kerubelle.com', '+254700000000', '$2b$10$YEWogbMbUe9phCUPyZ2UnufBPPyiT9pnEpsHVBVFRe5oY3JYEEev2', 'admin'),
('Staff User', 'staff@kerubelle.com', '+254711111111', '$2b$10$ToYF5rVon.qD3JpnLWBJIeK9R98yakdWSA3tzsGwPD3NkAx7lBefG', 'staff'),
('Customer User', 'customer@email.com', '+254722222222', '$2b$10$1y.YnD3z3lJzAUeWfbasOO.LQCHv6Nv17ECW5m/Zj5tTa5.3miNMC', 'customer');

-- Insert sample products
INSERT INTO products (name, type, material, sizes, colors, cost_price, selling_price, discount_price, stock_quantity, image, description, featured, best_seller, sales_count, created_by)
SELECT
    'Blush Elegance Tote', 'Tote', 'Leather',
    ARRAY['Medium', 'Large'], ARRAY['Baby Pink', 'Rose Gold', 'White'],
    2500.00, 4500.00, 3900.00, 24,
    'https://images.unsplash.com/photo-1760624294582-5341f33f9fa4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaW5rJTIwbGVhdGhlciUyMHRvdGUlMjBiYWd8ZW58MXx8fHwxNzcxNDA5OTQzfDA&ixlib=rb-4.1.0&q=80&w=1080',
    'Classic leather tote with spacious interior, perfect for work and everyday elegance.',
    true, true, 45, id
FROM users WHERE email = 'handbag@kerubelle.com';

INSERT INTO products (name, type, material, sizes, colors, cost_price, selling_price, discount_price, stock_quantity, image, description, featured, limited_edition, sales_count, created_by)
SELECT
    'Rose Crystal Clutch', 'Clutch', 'Beaded',
    ARRAY['Mini'], ARRAY['Baby Pink', 'Silver', 'Gold'],
    1800.00, 3500.00, 3200.00, 15,
    'https://images.unsplash.com/photo-1701252003555-6a6cd8062367?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaW5rJTIwYmVhZGVkJTIwY2x1dGNoJTIwcHVyc2V8ZW58MXx8fHwxNzcxNDA5OTQ0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    'Stunning beaded clutch with crystal embellishments, perfect for special occasions.',
    true, true, 28, id
FROM users WHERE email = 'handbag@kerubelle.com';

INSERT INTO products (name, type, material, sizes, colors, cost_price, selling_price, discount_price, stock_quantity, image, description, new_arrival, best_seller, sales_count, created_by)
SELECT
    'Soft Pink Crossbody', 'Crossbody', 'Faux Leather',
    ARRAY['Mini', 'Medium'], ARRAY['Baby Pink', 'Nude', 'Peach'],
    1200.00, 2800.00, 2400.00, 38,
    'https://images.unsplash.com/photo-1758499537503-315ca95c010b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaW5rJTIwY3Jvc3Nib2R5JTIwYmFnfGVufDF8fHx8MTc3MTQwOTk0NHww&ixlib=rb-4.1.0&q=80&w=1080',
    'Versatile crossbody bag with adjustable strap, ideal for hands-free convenience.',
    true, true, 38, id
FROM users WHERE email = 'staff@kerubelle.com';

-- Insert sample order
INSERT INTO orders (customer_id, customer_name, customer_email, customer_phone, address, subtotal, discount, delivery, total, status, payment_status, payment_method, transaction_code)
SELECT
    u.id, u.full_name, u.email, u.phone,
    '123 Rose Avenue, Nairobi',
    4500.00, 0, 250.00, 4750.00,
    'Delivered', 'Paid', 'M-Pesa', 'SHK7X2N9LP'
FROM users u WHERE u.email = 'customer@email.com';

-- Insert order items
INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, cost_price, color, size)
SELECT
    o.id, p.id, p.name, 1, p.selling_price, p.cost_price, 'Baby Pink', 'Large'
FROM orders o, products p
WHERE o.customer_email = 'customer@email.com'
AND p.name = 'Blush Elegance Tote';

-- Insert payment record
INSERT INTO payments (order_id, customer_id, customer_name, method, transaction_code, amount, status, date)
SELECT
    o.id,
    (SELECT id FROM users WHERE email = 'customer@email.com'),
    'Customer User', 'M-Pesa', 'SHK7X2N9LP', 4750.00, 'Paid', CURRENT_DATE
FROM orders o WHERE o.customer_email = 'customer@email.com';

-- Insert sample expenses
INSERT INTO expenses (name, category, amount, date, created_by)
SELECT 'Instagram Ads Campaign', 'Marketing', 5000.00, CURRENT_DATE, id
FROM users WHERE email = 'admin@kerubelle.com';

INSERT INTO expenses (name, category, amount, date, created_by)
SELECT 'Courier Delivery Service', 'Delivery', 3200.00, CURRENT_DATE, id
FROM users WHERE email = 'admin@kerubelle.com';

-- Insert sample promotion
INSERT INTO promotions (code, description, discount_percent, max_usage, start_date, end_date, active, created_by)
SELECT
    'WELCOME10', '10% off first purchase', 10.00, 100,
    CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days', true, id
FROM users WHERE email = 'admin@kerubelle.com';