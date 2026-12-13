-- ==========================
-- ADMINS
-- ==========================
ALTER TABLE admins
    ALTER COLUMN id TYPE INT,
    ALTER COLUMN restaurant_id TYPE INT,
    ALTER COLUMN name TYPE VARCHAR,
    ALTER COLUMN phone TYPE VARCHAR,
    ALTER COLUMN created_at TYPE TIMESTAMPTZ(6);

-- ==========================
-- CUSTOMERS
-- ==========================
ALTER TABLE customers
    ALTER COLUMN id TYPE INT,
    ALTER COLUMN restaurant_id TYPE INT,
    ALTER COLUMN name TYPE VARCHAR,
    ALTER COLUMN phone TYPE VARCHAR,
    ALTER COLUMN created_at TYPE TIMESTAMPTZ(6);

-- ==========================
-- MOTOBOYS
-- ==========================
ALTER TABLE motoboys
    ALTER COLUMN id TYPE INT,
    ALTER COLUMN restaurant_id TYPE INT,
    ALTER COLUMN name TYPE VARCHAR,
    ALTER COLUMN phone TYPE VARCHAR,
    ALTER COLUMN created_at TYPE TIMESTAMPTZ(6);

-- ==========================
-- ORDERS
-- ==========================
ALTER TABLE orders
    ALTER COLUMN id TYPE INT,
    ALTER COLUMN restaurant_id TYPE INT,
    ALTER COLUMN customer_id TYPE INT,
    ALTER COLUMN status TYPE VARCHAR,
    ALTER COLUMN payment_method TYPE VARCHAR,
    ALTER COLUMN delivery_type TYPE VARCHAR,
    ALTER COLUMN delivery_address TYPE TEXT,
    ALTER COLUMN motoboy_id TYPE INT,
    ALTER COLUMN created_at TYPE TIMESTAMPTZ(6);

-- ==========================
-- PRODUCTS
-- ==========================
ALTER TABLE products
    ALTER COLUMN id TYPE INT,
    ALTER COLUMN restaurant_id TYPE INT,
    ALTER COLUMN name TYPE VARCHAR,
    ALTER COLUMN description TYPE TEXT,
    ALTER COLUMN price TYPE DECIMAL,
    ALTER COLUMN image_url TYPE TEXT,
    ALTER COLUMN available_days TYPE VARCHAR[],
    ALTER COLUMN created_at TYPE TIMESTAMPTZ(6);

-- ==========================
-- RESTAURANTS
-- ==========================
ALTER TABLE restaurants
    ALTER COLUMN id TYPE INT,
    ALTER COLUMN name TYPE VARCHAR,
    ALTER COLUMN phone TYPE VARCHAR,
    ALTER COLUMN address TYPE TEXT,
    ALTER COLUMN created_at TYPE TIMESTAMPTZ(6),
    ALTER COLUMN host_name TYPE VARCHAR;
