-- clients
INSERT INTO client (client_id, client_name, client_email) VALUES
('CLIENT001', 'Acme Corporation', 'procurement@acme.com'),
('CLIENT002', 'Global Tech Industries', 'suppliers@globaltech.com'),
('CLIENT003', 'Manufacturing Solutions Ltd', 'vendor@mfgsolutions.com'),
('CLIENT004', 'Enterprise Systems Inc', 'purchasing@entsystems.com');

-- users
INSERT INTO user_account (user_email, first_name, last_name) VALUES
('john.smith@supplier1.com', 'John', 'Smith'),
('jane.doe@supplier2.com', 'Jane', 'Doe'),
('mike.wilson@supplier3.com', 'Mike', 'Wilson'),
('sarah.johnson@supplier1.com', 'Sarah', 'Johnson'),
('david.brown@supplier4.com', 'David', 'Brown'),
('emily.davis@supplier2.com', 'Emily', 'Davis'),
('robert.garcia@supplier5.com', 'Robert', 'Garcia');

-- client-supplier
INSERT INTO client_supplier (client_id, supplier_id, supplier_status, supplier_name) VALUES
('CLIENT001', 'SUPP001', 'ACTIVE', 'Premier Supplies Co'),
('CLIENT001', 'SUPP002', 'PENDING', 'Quality Materials Inc'),
('CLIENT001', 'SUPP003', 'INVITED', 'Global Parts Distributor'),
('CLIENT002', 'SUPP001', 'ACTIVE', 'Premier Supplies Co'),
('CLIENT002', 'SUPP004', 'ACTIVE', 'Tech Components Ltd'),
('CLIENT003', 'SUPP002', 'ACTIVE', 'Quality Materials Inc'),
('CLIENT003', 'SUPP005', 'PENDING', 'Industrial Goods Co'),
('CLIENT004', 'SUPP003', 'ACTIVE', 'Global Parts Distributor'),
('CLIENT004', 'SUPP004', 'INVITED', 'Tech Components Ltd');

-- user access
INSERT INTO user_access (client_supplier_id, user_email) VALUES
(1, 'john.smith@supplier1.com'),
(1, 'sarah.johnson@supplier1.com'),
(2, 'jane.doe@supplier2.com'),
(3, 'mike.wilson@supplier3.com'),
(4, 'john.smith@supplier1.com'),
(5, 'david.brown@supplier4.com'),
(6, 'jane.doe@supplier2.com'),
(6, 'emily.davis@supplier2.com'),
(7, 'robert.garcia@supplier5.com'),
(8, 'mike.wilson@supplier3.com'),
(9, 'david.brown@supplier4.com');

-- registration
INSERT INTO registration (client_id, supplier_id, invite_email, token, expiration) VALUES
('CLIENT001', 'SUPP006', 'new.supplier@example.com', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() + INTERVAL '7 days'),
('CLIENT002', 'SUPP007', 'another.supplier@example.com', 'b1ffcd00-ad1c-5fg9-cc7e-7cc0ce491b22', NOW() + INTERVAL '5 days'),
('CLIENT003', 'SUPP008', 'third.supplier@example.com', 'c2ggde11-be2d-6gh0-dd8f-8dd1df502c33', NOW() + INTERVAL '3 days'),
('CLIENT004', 'SUPP009', 'expired.supplier@example.com', 'd3hhef22-cf3e-7hi1-ee9g-9ee2eg613d44', NOW() - INTERVAL '1 day');