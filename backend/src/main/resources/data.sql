-- =====================================================
-- TEST DATA SETUP
-- =====================================================
BEGIN;

-- =====================================================
-- 1. Clients
-- =====================================================
INSERT INTO client (client_id, client_name)
VALUES 
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'McDonalds'),
('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Tesco'),
('c3d4e5f6-a7b8-9012-cdef-123456789012', 'Hilton')
ON CONFLICT (client_id) DO NOTHING;

-- =====================================================
-- 2. Client ↔ Supplier Relationships
-- =====================================================
INSERT INTO client_supplier (supplier_status, supplier_id, supplier_name, client_id)
VALUES
('INVITED', 'Pacnet', 'Pacnet', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'),
('INVITED', 'Pacnet', 'Pacnet', 'b2c3d4e5-f6a7-8901-bcde-f12345678901'),
('INVITED', 'Pacnet', 'Pacnet', 'c3d4e5f6-a7b8-9012-cdef-123456789012')
ON CONFLICT (supplier_id, client_id) DO NOTHING;

-- =====================================================
-- 3. Create Main + Alias User Accounts
-- =====================================================
INSERT INTO user_account (user_email, first_name, last_name, date_created)
VALUES
('wgraham1@terpmail.umd.edu',            'Will',   'Graham',   NOW()),
('home-depot+wgraham1@terpmail.umd.edu', 'Daniel', 'Reynolds', NOW()),
('marriot+wgraham1@terpmail.umd.edu',    'Sophia', 'Bennett',  NOW()),
('mcdonalds+wgraham1@terpmail.umd.edu',  'Ryan',   'Mitchell', NOW())
ON CONFLICT (user_email) DO NOTHING;

-- =====================================================
-- 4. Grant Access — all 4 Pacnet users:
--    BASE  → McDonalds
--    BASE  → Tesco
--    ADMIN → Hilton
-- =====================================================
INSERT INTO user_access (user_role, client_supplier_id, user_email, date_created, date_updated)
SELECT
    CASE cs.client_id
        WHEN 'c3d4e5f6-a7b8-9012-cdef-123456789012' THEN 'ADMIN'
        ELSE 'BASE'
    END,
    cs.id,
    ua.user_email,
    NOW(),
    NOW()
FROM (
    VALUES
        ('wgraham1@terpmail.umd.edu'),
        ('home-depot+wgraham1@terpmail.umd.edu'),
        ('marriot+wgraham1@terpmail.umd.edu'),
        ('mcdonalds+wgraham1@terpmail.umd.edu')
) AS users(user_email)
JOIN user_account ua ON ua.user_email = users.user_email
CROSS JOIN client_supplier cs
WHERE cs.supplier_id = 'Pacnet'
  AND cs.client_id IN (
      'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      'b2c3d4e5-f6a7-8901-bcde-f12345678901',
      'c3d4e5f6-a7b8-9012-cdef-123456789012'
  )
ON CONFLICT (client_supplier_id, user_email) DO NOTHING;

-- =====================================================
-- 5. Additional Pacnet Internal Users
-- =====================================================
INSERT INTO user_account (user_email, first_name, last_name, date_created)
SELECT lower(first_name || '.' || last_name) || '@pacnet.com', first_name, last_name, NOW()
FROM (
    VALUES
        ('Jane',      'Doe'),
        ('John',      'Smith'),
        ('Emily',     'Clark'),
        ('Michael',   'Adams'),
        ('Sophie',    'Turner'),
        ('Liam',      'Johnson'),
        ('Olivia',    'Brown'),
        ('Ethan',     'Davis'),
        ('Ava',       'Wilson'),
        ('Noah',      'Martinez'),
        ('Mia',       'Anderson'),
        ('Lucas',     'Thomas'),
        ('Grace',     'Lee'),
        ('Henry',     'Walker'),
        ('Chloe',     'Harris'),
        ('Samuel',    'Roberts'),
        ('Ella',      'Young'),
        ('James',     'King'),
        ('Isabella',  'Wright'),
        ('Benjamin',  'Scott')
) AS names(first_name, last_name)
ON CONFLICT (user_email) DO NOTHING;

-- Give all @pacnet.com users BASE access to Hilton / Pacnet
INSERT INTO user_access (user_role, client_supplier_id, user_email, date_created, date_updated)
SELECT 'BASE', cs.id, ua.user_email, NOW(), NOW()
FROM user_account ua
JOIN client_supplier cs
  ON cs.client_id = 'c3d4e5f6-a7b8-9012-cdef-123456789012'
 AND cs.supplier_id = 'Pacnet'
WHERE ua.user_email LIKE '%@pacnet.com'
ON CONFLICT (client_supplier_id, user_email) DO NOTHING;

COMMIT;

-- =====================================================
-- ER SUPPLIER MATCH TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS er_supplier_match (
    id           BIGSERIAL PRIMARY KEY,
    supplier_id  VARCHAR(255)   NOT NULL,
    match_type   VARCHAR(10)    NOT NULL,
    ref_id       VARCHAR(255)   NOT NULL,
    name         VARCHAR(500),
    match_score  NUMERIC(5, 4),
    country      VARCHAR(255),
    entity_count INT,
    created_at   TIMESTAMPTZ    NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ    NOT NULL DEFAULT now(),
    CONSTRAINT uq_er_supplier_match UNIQUE (supplier_id, match_type, ref_id)
);

CREATE INDEX IF NOT EXISTS idx_er_supplier_match_supplier_id ON er_supplier_match (supplier_id);