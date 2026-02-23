-- =====================================================
-- TEST DATA SETUP
-- =====================================================

BEGIN;

-- =====================================================
-- 1. Clients
-- =====================================================

INSERT INTO client (client_id, client_name)
VALUES 
('Mcdonalds', 'McDonalds'),
('Tesco', 'Tesco'),
('Hilton', 'Hilton')
ON CONFLICT (client_id) DO NOTHING;


-- =====================================================
-- 2. Client ↔ Supplier Relationships
-- =====================================================

INSERT INTO client_supplier (supplier_status, supplier_id, supplier_name, client_id)
VALUES
('INVITED', 'Pacnet', 'Pacnet', 'Mcdonalds'),
('INVITED', 'Pacnet', 'Pacnet', 'Tesco'),
('INVITED', 'Pacnet', 'Pacnet', 'Hilton')
ON CONFLICT (supplier_id, client_id) DO NOTHING;


-- =====================================================
-- 3. Create Main + Alias User Accounts (IN ORDER)
-- =====================================================

INSERT INTO user_account (user_email, first_name, last_name, date_created)
VALUES
('wgraham1@terpmail.umd.edu', 'Will', 'Graham', NOW()),
('home-depot+wgraham1@terpmail.umd.edu', 'Daniel', 'Reynolds', NOW()),
('marriot+wgraham1@terpmail.umd.edu', 'Sophia', 'Bennett', NOW()),
('mcdonalds+wgraham1@terpmail.umd.edu', 'Ryan', 'Mitchell', NOW())
ON CONFLICT (user_email) DO NOTHING;


-- =====================================================
-- 4. Grant Access (IN THE SAME ORDER)
-- =====================================================

-- 1️⃣ Will → Mcdonalds / Pacnet (BASE)
INSERT INTO user_access (user_role, client_supplier_id, user_email, date_created, date_updated)
SELECT
    'BASE',
    cs.id,
    'wgraham1@terpmail.umd.edu',
    NOW(),
    NOW()
FROM client_supplier cs
WHERE cs.client_id = 'Mcdonalds'
  AND cs.supplier_id = 'Pacnet'
ON CONFLICT (client_supplier_id, user_email) DO NOTHING;


-- 2️⃣ Will → Tesco / Pacnet (BASE)
INSERT INTO user_access (user_role, client_supplier_id, user_email, date_created, date_updated)
SELECT
    'BASE',
    cs.id,
    'wgraham1@terpmail.umd.edu',
    NOW(),
    NOW()
FROM client_supplier cs
WHERE cs.client_id = 'Tesco'
  AND cs.supplier_id = 'Pacnet'
ON CONFLICT (client_supplier_id, user_email) DO NOTHING;


-- 3️⃣ Will → Hilton / Pacnet (ADMIN)
INSERT INTO user_access (user_role, client_supplier_id, user_email, date_created, date_updated)
SELECT
    'ADMIN',
    cs.id,
    'wgraham1@terpmail.umd.edu',
    NOW(),
    NOW()
FROM client_supplier cs
WHERE cs.client_id = 'Hilton'
  AND cs.supplier_id = 'Pacnet'
ON CONFLICT (client_supplier_id, user_email) DO NOTHING;


-- 4️⃣ Home Depot Alias → Tesco / Pacnet (BASE)
INSERT INTO user_access (user_role, client_supplier_id, user_email, date_created, date_updated)
SELECT
    'BASE',
    cs.id,
    'home-depot+wgraham1@terpmail.umd.edu',
    NOW(),
    NOW()
FROM client_supplier cs
WHERE cs.client_id = 'Tesco'
  AND cs.supplier_id = 'Pacnet'
ON CONFLICT (client_supplier_id, user_email) DO NOTHING;


-- 5️⃣ Marriott Alias → Hilton / Pacnet (ADMIN)
INSERT INTO user_access (user_role, client_supplier_id, user_email, date_created, date_updated)
SELECT
    'ADMIN',
    cs.id,
    'marriot+wgraham1@terpmail.umd.edu',
    NOW(),
    NOW()
FROM client_supplier cs
WHERE cs.client_id = 'Hilton'
  AND cs.supplier_id = 'Pacnet'
ON CONFLICT (client_supplier_id, user_email) DO NOTHING;


-- 6️⃣ McDonalds Alias → Mcdonalds / Pacnet (ADMIN)
INSERT INTO user_access (user_role, client_supplier_id, user_email, date_created, date_updated)
SELECT
    'ADMIN',
    cs.id,
    'mcdonalds+wgraham1@terpmail.umd.edu',
    NOW(),
    NOW()
FROM client_supplier cs
WHERE cs.client_id = 'Mcdonalds'
  AND cs.supplier_id = 'Pacnet'
ON CONFLICT (client_supplier_id, user_email) DO NOTHING;


-- =====================================================
-- 5. Additional Pacnet Internal Users
-- =====================================================

INSERT INTO user_account (user_email, first_name, last_name, date_created)
SELECT 
    lower(first_name || '.' || last_name) || '@pacnet.com' AS user_email,
    first_name,
    last_name,
    NOW()
FROM (
    VALUES
        ('Jane', 'Doe'),
        ('John', 'Smith'),
        ('Emily', 'Clark'),
        ('Michael', 'Adams'),
        ('Sophie', 'Turner'),
        ('Liam', 'Johnson'),
        ('Olivia', 'Brown'),
        ('Ethan', 'Davis'),
        ('Ava', 'Wilson'),
        ('Noah', 'Martinez'),
        ('Mia', 'Anderson'),
        ('Lucas', 'Thomas'),
        ('Grace', 'Lee'),
        ('Henry', 'Walker'),
        ('Chloe', 'Harris'),
        ('Samuel', 'Roberts'),
        ('Ella', 'Young'),
        ('James', 'King'),
        ('Isabella', 'Wright'),
        ('Benjamin', 'Scott')
) AS names(first_name, last_name)
ON CONFLICT (user_email) DO NOTHING;


-- Give all pacnet.com users BASE access to Hilton / Pacnet
INSERT INTO user_access (user_role, client_supplier_id, user_email, date_created, date_updated)
SELECT
    'BASE',
    cs.id,
    ua.user_email,
    NOW(),
    NOW()
FROM user_account ua
JOIN client_supplier cs
    ON cs.client_id = 'Hilton'
   AND cs.supplier_id = 'Pacnet'
WHERE ua.user_email LIKE '%@pacnet.com'
ON CONFLICT (client_supplier_id, user_email) DO NOTHING;


COMMIT;