BEGIN;

-- Minimal schema so seed data can load before Hibernate runs
CREATE TABLE IF NOT EXISTS client (
	client_id VARCHAR(64) PRIMARY KEY,
	client_name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS user_account (
    user_email VARCHAR(255) PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_created TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS client_supplier (
	id BIGSERIAL PRIMARY KEY,
	client_id VARCHAR(64) NOT NULL REFERENCES client(client_id) ON DELETE CASCADE,
	supplier_id VARCHAR(64) NOT NULL,
	supplier_status VARCHAR(32) NOT NULL,
	supplier_name VARCHAR(255),
	CONSTRAINT uq_client_supplier UNIQUE (client_id, supplier_id)
);

CREATE TABLE IF NOT EXISTS user_access (
    id BIGSERIAL PRIMARY KEY,
    client_supplier_id BIGINT NOT NULL REFERENCES client_supplier(id) ON DELETE CASCADE,
    user_email VARCHAR(255) NOT NULL REFERENCES user_account(user_email) ON DELETE CASCADE,
    user_role VARCHAR(32) NOT NULL,
    date_created TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    date_updated TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_access UNIQUE (client_supplier_id, user_email)
);

CREATE TABLE IF NOT EXISTS registration (
	id BIGSERIAL PRIMARY KEY,
	client_id VARCHAR(64) NOT NULL REFERENCES client(client_id) ON DELETE CASCADE,
	supplier_id VARCHAR(64) NOT NULL,
	invite_email VARCHAR(255) NOT NULL,
	token UUID NOT NULL UNIQUE,
	expiration TIMESTAMPTZ NOT NULL,
	user_role VARCHAR(32) NOT NULL
);

-- Seed clients (table only stores ID and name)
INSERT INTO client (client_id, client_name) VALUES
('CLIENT001', 'Acme Corporation'),
('CLIENT002', 'Global Tech Industries'),
('CLIENT003', 'Manufacturing Solutions Ltd'),
('CLIENT004', 'Enterprise Systems Inc')
ON CONFLICT (client_id) DO NOTHING;

-- Seed supplier user accounts
INSERT INTO user_account (user_email, first_name, last_name) VALUES
('john.smith@supplier1.com', 'John', 'Smith'),
('jane.doe@supplier2.com', 'Jane', 'Doe'),
('mike.wilson@supplier3.com', 'Mike', 'Wilson'),
('sarah.johnson@supplier1.com', 'Sarah', 'Johnson'),
('david.brown@supplier4.com', 'David', 'Brown'),
('emily.davis@supplier2.com', 'Emily', 'Davis'),
('robert.garcia@supplier5.com', 'Robert', 'Garcia')
ON CONFLICT (user_email) DO NOTHING;

-- Link clients to the suppliers they work with
INSERT INTO client_supplier (client_id, supplier_id, supplier_status, supplier_name) VALUES
('CLIENT001', 'SUPP001', 'APPROVED', 'Premier Supplies Co'),
('CLIENT001', 'SUPP002', 'INVITED', 'Quality Materials Inc'),
('CLIENT001', 'SUPP003', 'INVITED', 'Global Parts Distributor'),
('CLIENT002', 'SUPP001', 'APPROVED', 'Premier Supplies Co'),
('CLIENT002', 'SUPP004', 'ONBOARDING', 'Tech Components Ltd'),
('CLIENT003', 'SUPP002', 'ONBOARDING', 'Quality Materials Inc'),
('CLIENT003', 'SUPP005', 'INVITED', 'Industrial Goods Co'),
('CLIENT004', 'SUPP003', 'APPROVED', 'Global Parts Distributor'),
('CLIENT004', 'SUPP004', 'INVITED', 'Tech Components Ltd')
ON CONFLICT (client_id, supplier_id) DO NOTHING;

-- Grant user access to specific client-supplier records (role is required)
INSERT INTO user_access (client_supplier_id, user_email, user_role) VALUES
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT001' AND supplier_id = 'SUPP001'), 'john.smith@supplier1.com', 'ADMIN'),
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT001' AND supplier_id = 'SUPP001'), 'sarah.johnson@supplier1.com', 'BASE'),
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT001' AND supplier_id = 'SUPP002'), 'jane.doe@supplier2.com', 'ADMIN'),
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT001' AND supplier_id = 'SUPP003'), 'mike.wilson@supplier3.com', 'BASE'),
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT002' AND supplier_id = 'SUPP001'), 'john.smith@supplier1.com', 'BASE'),
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT002' AND supplier_id = 'SUPP004'), 'david.brown@supplier4.com', 'ADMIN'),
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT003' AND supplier_id = 'SUPP002'), 'jane.doe@supplier2.com', 'BASE'),
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT003' AND supplier_id = 'SUPP002'), 'emily.davis@supplier2.com', 'BASE'),
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT003' AND supplier_id = 'SUPP005'), 'robert.garcia@supplier5.com', 'BASE'),
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT004' AND supplier_id = 'SUPP003'), 'mike.wilson@supplier3.com', 'ADMIN'),
((SELECT id FROM client_supplier WHERE client_id = 'CLIENT004' AND supplier_id = 'SUPP004'), 'david.brown@supplier4.com', 'BASE')
ON CONFLICT (client_supplier_id, user_email) DO NOTHING;

-- Pending invitations for suppliers that have not onboarded yet
INSERT INTO registration (client_id, supplier_id, invite_email, token, expiration, user_role) VALUES
('CLIENT001', 'SUPP006', 'new.supplier@example.com', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() + INTERVAL '7 days', 'BASE'),
('CLIENT002', 'SUPP007', 'another.supplier@example.com', 'b1ffcd00-ad1c-4ef9-cc7e-7cc0ce491b22', NOW() + INTERVAL '5 days', 'ADMIN'),
('CLIENT003', 'SUPP008', 'third.supplier@example.com', 'c2ffde11-be2d-46f0-dd8f-8dd1df502c33', NOW() + INTERVAL '3 days', 'BASE'),
('CLIENT004', 'SUPP009', 'expired.supplier@example.com', 'd3aaef22-cf3e-4711-ee9a-9ee2ef613d44', NOW() - INTERVAL '1 day', 'BASE')
ON CONFLICT (token) DO NOTHING;

COMMIT;