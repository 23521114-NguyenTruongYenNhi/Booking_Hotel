-- ================================================================
-- Hotel Booking System - Sample Seed Data
-- ================================================================
-- Description: Sample data for testing and development
-- ================================================================

-- Insert Manager (default password: Manager@123)
INSERT INTO users (email, password_hash, full_name, phone, role, is_active) VALUES
('manager@hotel.com', '$2b$10$YourHashedPasswordHere', 'Nguyễn Văn Manager', '+84901234567', 'manager', true);

-- Insert Staff members (default password: Staff@123)
INSERT INTO users (email, password_hash, full_name, phone, role, is_active) VALUES
('staff1@hotel.com', '$2b$10$YourHashedPasswordHere', 'Trần Thị Thu', '+84902345678', 'staff', true),
('staff2@hotel.com', '$2b$10$YourHashedPasswordHere', 'Lê Văn Hùng', '+84903456789', 'staff', true),
('staff3@hotel.com', '$2b$10$YourHashedPasswordHere', 'Phạm Thị Lan', '+84904567890', 'staff', true);

-- Insert Room Types
INSERT INTO room_types (name, description, base_price, capacity, size_sqm, amenities, images) VALUES
('Standard Room', 'Phòng tiêu chuẩn với đầy đủ tiện nghi cơ bản, phù hợp cho 1-2 người', 800000, 2, 25.00, 
 '["Wi-Fi miễn phí", "Điều hòa", "TV màn hình phẳng", "Minibar", "Phòng tắm riêng"]'::jsonb,
 '["https://images.unsplash.com/photo-1611892440504-42a792e24d32", "https://images.unsplash.com/photo-1590490360182-c33d57733427"]'::jsonb),

('Deluxe Room', 'Phòng sang trọng với view đẹp, diện tích rộng rãi cho 2 người', 1200000, 2, 35.00,
 '["Wi-Fi miễn phí", "Điều hòa", "Smart TV", "Minibar", "Két an toàn", "Phòng tắm cao cấp", "Ban công"]'::jsonb,
 '["https://images.unsplash.com/photo-1582719478250-c89cae4dc85b", "https://images.unsplash.com/photo-1566665797739-1674de7a421a"]'::jsonb),

('Suite Room', 'Phòng suite cao cấp với phòng khách riêng biệt, thích hợp cho gia đình', 2000000, 4, 50.00,
 '["Wi-Fi miễn phí", "Điều hòa", "Smart TV", "Minibar", "Két an toàn", "Bồn tắm jacuzzi", "Ban công lớn", "Phòng khách", "Bếp nhỏ"]'::jsonb,
 '["https://images.unsplash.com/photo-1591088398332-8a7791972843", "https://images.unsplash.com/photo-1595576508898-0ad5c879a061"]'::jsonb),

('Family Room', 'Phòng gia đình rộng rãi với 2 giường lớn, phù hợp cho 4-5 người', 1800000, 5, 45.00,
 '["Wi-Fi miễn phí", "Điều hòa", "TV màn hình phẳng", "Minibar", "Két an toàn", "2 phòng tắm", "Khu vực sinh hoạt chung"]'::jsonb,
 '["https://images.unsplash.com/photo-1584132967334-10e028bd69f7", "https://images.unsplash.com/photo-1598928506311-c55ded91a20c"]'::jsonb);

-- Insert Rooms (20 rooms total)
-- Standard Rooms (10 rooms, Floor 2-3)
INSERT INTO rooms (room_number, room_type_id, floor, status) 
SELECT 
    '2' || LPAD(n::TEXT, 2, '0'),
    (SELECT id FROM room_types WHERE name = 'Standard Room'),
    2,
    'available'
FROM generate_series(1, 5) n;

INSERT INTO rooms (room_number, room_type_id, floor, status) 
SELECT 
    '3' || LPAD(n::TEXT, 2, '0'),
    (SELECT id FROM room_types WHERE name = 'Standard Room'),
    3,
    'available'
FROM generate_series(1, 5) n;

-- Deluxe Rooms (5 rooms, Floor 4)
INSERT INTO rooms (room_number, room_type_id, floor, status) 
SELECT 
    '4' || LPAD(n::TEXT, 2, '0'),
    (SELECT id FROM room_types WHERE name = 'Deluxe Room'),
    4,
    'available'
FROM generate_series(1, 5) n;

-- Suite Rooms (3 rooms, Floor 5)
INSERT INTO rooms (room_number, room_type_id, floor, status) 
SELECT 
    '5' || LPAD(n::TEXT, 2, '0'),
    (SELECT id FROM room_types WHERE name = 'Suite Room'),
    5,
    'available'
FROM generate_series(1, 3) n;

-- Family Rooms (2 rooms, Floor 5)
INSERT INTO rooms (room_number, room_type_id, floor, status) 
SELECT 
    '5' || LPAD((n + 3)::TEXT, 2, '0'),
    (SELECT id FROM room_types WHERE name = 'Family Room'),
    5,
    'available'
FROM generate_series(1, 2) n;

-- Insert Sample Customers
INSERT INTO customers (full_name, phone, email) VALUES
('Nguyễn Văn An', '+84912345678', 'nguyenvanan@example.com'),
('Trần Thị Bình', '+84923456789', 'tranthibinh@example.com'),
('Lê Minh Cường', '+84934567890', 'leminhcuong@example.com'),
('Phạm Thị Dung', '+84945678901', 'phamthidung@example.com'),
('Hoàng Văn Em', '+84956789012', 'hoangvanem@example.com');

-- Insert Sample Services
INSERT INTO services (name, description, price, is_active) VALUES
('Room Service - Breakfast', 'Bữa sáng tại phòng', 150000, true),
('Room Service - Lunch', 'Bữa trưa tại phòng', 200000, true),
('Room Service - Dinner', 'Bữa tối tại phòng', 250000, true),
('Laundry Service', 'Dịch vụ giặt ủi', 100000, true),
('Airport Pickup', 'Đưa đón sân bay', 300000, true),
('Spa & Massage', 'Dịch vụ spa và massage', 500000, true),
('Extra Bed', 'Giường phụ', 200000, true),
('Baby Cot', 'Nôi cho bé', 100000, true);

-- Insert Promotions
INSERT INTO promotions (code, name, description, discount_type, discount_value, start_date, end_date, is_active, min_nights, max_uses, applicable_room_types) VALUES
('SUMMER2025', 'Khuyến mãi hè 2025', 'Giảm 20% cho đặt phòng từ 3 đêm trở lên', 'percentage', 20, '2025-06-01', '2025-08-31', true, 3, 100, 
 (SELECT jsonb_agg(id) FROM room_types)),

('NEWUSER', 'Khách hàng mới', 'Giảm 500.000đ cho lần đặt phòng đầu tiên', 'fixed', 500000, '2025-01-01', '2025-12-31', true, 1, 500,
 (SELECT jsonb_agg(id) FROM room_types)),

('WEEKEND', 'Ưu đãi cuối tuần', 'Giảm 15% cho đặt phòng cuối tuần', 'percentage', 15, '2025-01-01', '2025-12-31', true, 2, NULL,
 (SELECT jsonb_agg(id) FROM room_types WHERE name IN ('Standard Room', 'Deluxe Room')));

-- Insert Sample Room Prices (Seasonal pricing)
-- High season: December - February
INSERT INTO room_prices (room_type_id, start_date, end_date, price, description)
SELECT 
    id,
    '2025-12-01'::date,
    '2026-02-28'::date,
    base_price * 1.3,
    'Giá mùa cao điểm (Tết và lễ)'
FROM room_types;

-- Low season: March - May
INSERT INTO room_prices (room_type_id, start_date, end_date, price, description)
SELECT 
    id,
    '2025-03-01'::date,
    '2025-05-31'::date,
    base_price * 0.85,
    'Giá mùa thấp điểm (Giảm giá 15%)'
FROM room_types;

-- Insert Sample Bookings
-- Booking 1: Confirmed and Paid
INSERT INTO bookings (customer_id, room_id, check_in_date, check_out_date, num_guests, status, total_price, special_requests)
VALUES
((SELECT id FROM customers WHERE email = 'nguyenvanan@example.com'),
 (SELECT id FROM rooms WHERE room_number = '201'),
 CURRENT_DATE + INTERVAL '3 days',
 CURRENT_DATE + INTERVAL '5 days',
 2,
 'confirmed',
 1600000,
 'Phòng tầng cao, view đẹp');

-- Booking 2: Checked In
INSERT INTO bookings (customer_id, room_id, check_in_date, check_out_date, num_guests, status, total_price, checked_in_at)
VALUES
((SELECT id FROM customers WHERE email = 'tranthibinh@example.com'),
 (SELECT id FROM rooms WHERE room_number = '401'),
 CURRENT_DATE,
 CURRENT_DATE + INTERVAL '3 days',
 2,
 'checked_in',
 3600000,
 CURRENT_TIMESTAMP);

-- Booking 3: Checked Out (Historical)
INSERT INTO bookings (customer_id, room_id, check_in_date, check_out_date, num_guests, status, total_price, checked_in_at, checked_out_at)
VALUES
((SELECT id FROM customers WHERE email = 'leminhcuong@example.com'),
 (SELECT id FROM rooms WHERE room_number = '501'),
 CURRENT_DATE - INTERVAL '7 days',
 CURRENT_DATE - INTERVAL '4 days',
 4,
 'checked_out',
 6000000,
 CURRENT_TIMESTAMP - INTERVAL '7 days',
 CURRENT_TIMESTAMP - INTERVAL '4 days');

-- Insert Payments for the bookings
INSERT INTO payments (booking_id, amount, payment_method, status, transaction_id, payment_gateway, payment_date)
VALUES
((SELECT id FROM bookings WHERE customer_id = (SELECT id FROM customers WHERE email = 'nguyenvanan@example.com')),
 1600000,
 'online',
 'completed',
 'TXN202512160001',
 'Stripe',
 CURRENT_TIMESTAMP - INTERVAL '2 hours'),

((SELECT id FROM bookings WHERE customer_id = (SELECT id FROM customers WHERE email = 'tranthibinh@example.com')),
 3600000,
 'online',
 'completed',
 'TXN202512160002',
 'Stripe',
 CURRENT_TIMESTAMP - INTERVAL '3 hours'),

((SELECT id FROM bookings WHERE customer_id = (SELECT id FROM customers WHERE email = 'leminhcuong@example.com')),
 6000000,
 'cash',
 'completed',
 NULL,
 NULL,
 CURRENT_TIMESTAMP - INTERVAL '7 days');

-- Insert Sample Service Requests
INSERT INTO service_requests (booking_id, service_id, quantity, status, total_price, request_notes)
VALUES
((SELECT id FROM bookings WHERE customer_id = (SELECT id FROM customers WHERE email = 'tranthibinh@example.com')),
 (SELECT id FROM services WHERE name = 'Room Service - Breakfast'),
 2,
 'completed',
 300000,
 'Giao lúc 7:30 sáng'),

((SELECT id FROM bookings WHERE customer_id = (SELECT id FROM customers WHERE email = 'tranthibinh@example.com')),
 (SELECT id FROM services WHERE name = 'Laundry Service'),
 1,
 'in_progress',
 100000,
 'Giặt khô');

-- Insert Sample Maintenance Reports
INSERT INTO maintenance_reports (room_id, reported_by, issue_description, priority, status)
VALUES
((SELECT id FROM rooms WHERE room_number = '305'),
 (SELECT id FROM users WHERE email = 'staff1@hotel.com'),
 'Điều hòa không hoạt động',
 'high',
 'pending'),

((SELECT id FROM rooms WHERE room_number = '403'),
 (SELECT id FROM users WHERE email = 'staff2@hotel.com'),
 'Vòi sen bị rò nước',
 'medium',
 'in_progress');

-- Update room status for maintenance
UPDATE rooms SET status = 'maintenance' WHERE room_number IN ('305', '403');

-- Insert Sample Work Schedules
INSERT INTO work_schedules (user_id, shift_date, shift_start, shift_end, notes)
SELECT 
    (SELECT id FROM users WHERE email = 'staff1@hotel.com'),
    CURRENT_DATE + (n || ' days')::interval,
    '08:00'::time,
    '16:00'::time,
    'Ca sáng'
FROM generate_series(0, 6) n;

INSERT INTO work_schedules (user_id, shift_date, shift_start, shift_end, notes)
SELECT 
    (SELECT id FROM users WHERE email = 'staff2@hotel.com'),
    CURRENT_DATE + (n || ' days')::interval,
    '16:00'::time,
    '00:00'::time,
    'Ca chiều'
FROM generate_series(0, 6) n;

INSERT INTO work_schedules (user_id, shift_date, shift_start, shift_end, notes)
SELECT 
    (SELECT id FROM users WHERE email = 'staff3@hotel.com'),
    CURRENT_DATE + (n || ' days')::interval,
    '00:00'::time,
    '08:00'::time,
    'Ca đêm'
FROM generate_series(0, 6) n;

-- ================================================================
-- Verification Queries
-- ================================================================

-- Check total counts
SELECT 'users' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'customers', COUNT(*) FROM customers
UNION ALL
SELECT 'room_types', COUNT(*) FROM room_types
UNION ALL
SELECT 'rooms', COUNT(*) FROM rooms
UNION ALL
SELECT 'bookings', COUNT(*) FROM bookings
UNION ALL
SELECT 'payments', COUNT(*) FROM payments
UNION ALL
SELECT 'services', COUNT(*) FROM services
UNION ALL
SELECT 'service_requests', COUNT(*) FROM service_requests
UNION ALL
SELECT 'promotions', COUNT(*) FROM promotions
UNION ALL
SELECT 'maintenance_reports', COUNT(*) FROM maintenance_reports
UNION ALL
SELECT 'work_schedules', COUNT(*) FROM work_schedules;

-- ================================================================
-- END OF SEED DATA
-- ================================================================
