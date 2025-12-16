-- ================================================================
-- Hotel Booking System - PostgreSQL Database Schema
-- ================================================================
-- Version: 1.0
-- Date: 2025-12-16
-- Description: Complete database schema for hotel booking system
--              Supporting Customer, Staff, and Manager roles
-- ================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================================
-- ENUM TYPES
-- ================================================================

CREATE TYPE user_role AS ENUM ('staff', 'manager');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE payment_method AS ENUM ('online', 'cash', 'card');
CREATE TYPE room_status AS ENUM ('available', 'occupied', 'maintenance', 'cleaning');
CREATE TYPE service_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');

-- ================================================================
-- TABLE: users
-- Description: Staff and Manager accounts with authentication
-- ================================================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role user_role NOT NULL DEFAULT 'staff',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT users_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- ================================================================
-- TABLE: customers
-- Description: Customer information (no login required)
-- ================================================================

CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT customers_phone_check CHECK (phone ~ '^\+?[0-9]{10,15}$'),
    CONSTRAINT customers_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- ================================================================
-- TABLE: room_types
-- Description: Different types of rooms available
-- ================================================================

CREATE TABLE room_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    base_price DECIMAL(10, 2) NOT NULL,
    capacity INT NOT NULL,
    size_sqm DECIMAL(6, 2),
    amenities JSONB DEFAULT '[]'::jsonb,
    images JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT room_types_price_check CHECK (base_price >= 0),
    CONSTRAINT room_types_capacity_check CHECK (capacity > 0)
);

-- ================================================================
-- TABLE: rooms
-- Description: Individual room inventory
-- ================================================================

CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_number VARCHAR(20) NOT NULL UNIQUE,
    room_type_id UUID NOT NULL REFERENCES room_types(id) ON DELETE RESTRICT,
    floor INT NOT NULL,
    status room_status DEFAULT 'available',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT rooms_floor_check CHECK (floor >= 0)
);

-- ================================================================
-- TABLE: bookings
-- Description: Customer reservations
-- ================================================================

CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_code VARCHAR(20) UNIQUE NOT NULL,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    num_guests INT NOT NULL DEFAULT 1,
    status booking_status DEFAULT 'pending',
    total_price DECIMAL(10, 2) NOT NULL,
    special_requests TEXT,
    created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    checked_in_at TIMESTAMP WITH TIME ZONE,
    checked_out_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    
    CONSTRAINT bookings_dates_check CHECK (check_out_date > check_in_date),
    CONSTRAINT bookings_guests_check CHECK (num_guests > 0),
    CONSTRAINT bookings_price_check CHECK (total_price >= 0)
);

-- ================================================================
-- TABLE: payments
-- Description: Payment transactions
-- ================================================================

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method payment_method NOT NULL,
    status payment_status DEFAULT 'pending',
    transaction_id VARCHAR(255),
    payment_gateway VARCHAR(100),
    payment_date TIMESTAMP WITH TIME ZONE,
    refund_amount DECIMAL(10, 2) DEFAULT 0,
    refund_date TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT payments_amount_check CHECK (amount >= 0),
    CONSTRAINT payments_refund_check CHECK (refund_amount >= 0 AND refund_amount <= amount)
);

-- ================================================================
-- TABLE: room_prices
-- Description: Dynamic pricing based on dates/seasons
-- ================================================================

CREATE TABLE room_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_type_id UUID NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description VARCHAR(255),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT room_prices_dates_check CHECK (end_date >= start_date),
    CONSTRAINT room_prices_price_check CHECK (price >= 0)
);

-- ================================================================
-- TABLE: promotions
-- Description: Discount promotions and special offers
-- ================================================================

CREATE TABLE promotions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    discount_type VARCHAR(20) NOT NULL, -- 'percentage' or 'fixed'
    discount_value DECIMAL(10, 2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    min_nights INT DEFAULT 1,
    max_uses INT,
    current_uses INT DEFAULT 0,
    applicable_room_types JSONB DEFAULT '[]'::jsonb,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT promotions_dates_check CHECK (end_date >= start_date),
    CONSTRAINT promotions_discount_check CHECK (discount_value >= 0),
    CONSTRAINT promotions_uses_check CHECK (current_uses >= 0 AND (max_uses IS NULL OR current_uses <= max_uses)),
    CONSTRAINT promotions_type_check CHECK (discount_type IN ('percentage', 'fixed'))
);

-- ================================================================
-- TABLE: services
-- Description: Additional services (room service, laundry, etc.)
-- ================================================================

CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT services_price_check CHECK (price >= 0)
);

-- ================================================================
-- TABLE: service_requests
-- Description: Customer service requests during stay
-- ================================================================

CREATE TABLE service_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
    quantity INT NOT NULL DEFAULT 1,
    status service_status DEFAULT 'pending',
    total_price DECIMAL(10, 2) NOT NULL,
    request_notes TEXT,
    handled_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT service_requests_quantity_check CHECK (quantity > 0),
    CONSTRAINT service_requests_price_check CHECK (total_price >= 0)
);

-- ================================================================
-- TABLE: maintenance_reports
-- Description: Room maintenance tracking
-- ================================================================

CREATE TABLE maintenance_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    reported_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    issue_description TEXT NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'medium', -- low, medium, high, urgent
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, in_progress, completed
    reported_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    cost DECIMAL(10, 2) DEFAULT 0,
    
    CONSTRAINT maintenance_priority_check CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    CONSTRAINT maintenance_status_check CHECK (status IN ('pending', 'in_progress', 'completed')),
    CONSTRAINT maintenance_cost_check CHECK (cost >= 0)
);

-- ================================================================
-- TABLE: work_schedules
-- Description: Staff work schedule assignments
-- ================================================================

CREATE TABLE work_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    shift_date DATE NOT NULL,
    shift_start TIME NOT NULL,
    shift_end TIME NOT NULL,
    notes TEXT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT work_schedules_time_check CHECK (shift_end > shift_start)
);

-- ================================================================
-- TABLE: audit_logs
-- Description: System activity audit trail
-- ================================================================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(100),
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ================================================================
-- INDEXES
-- ================================================================

-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

-- Customers
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_email ON customers(email);

-- Rooms
CREATE INDEX idx_rooms_type ON rooms(room_type_id);
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_rooms_number ON rooms(room_number);

-- Bookings
CREATE INDEX idx_bookings_customer ON bookings(customer_id);
CREATE INDEX idx_bookings_room ON bookings(room_id);
CREATE INDEX idx_bookings_code ON bookings(booking_code);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_dates ON bookings(check_in_date, check_out_date);
CREATE INDEX idx_bookings_check_in ON bookings(check_in_date);
CREATE INDEX idx_bookings_check_out ON bookings(check_out_date);

-- Payments
CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_date ON payments(payment_date);

-- Room Prices
CREATE INDEX idx_room_prices_type ON room_prices(room_type_id);
CREATE INDEX idx_room_prices_dates ON room_prices(start_date, end_date);

-- Promotions
CREATE INDEX idx_promotions_code ON promotions(code);
CREATE INDEX idx_promotions_dates ON promotions(start_date, end_date);
CREATE INDEX idx_promotions_active ON promotions(is_active);

-- Service Requests
CREATE INDEX idx_service_requests_booking ON service_requests(booking_id);
CREATE INDEX idx_service_requests_status ON service_requests(status);

-- Maintenance Reports
CREATE INDEX idx_maintenance_room ON maintenance_reports(room_id);
CREATE INDEX idx_maintenance_status ON maintenance_reports(status);
CREATE INDEX idx_maintenance_priority ON maintenance_reports(priority);

-- Work Schedules
CREATE INDEX idx_work_schedules_user ON work_schedules(user_id);
CREATE INDEX idx_work_schedules_date ON work_schedules(shift_date);

-- Audit Logs
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_table ON audit_logs(table_name);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);

-- ================================================================
-- FUNCTIONS & TRIGGERS
-- ================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to all relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_room_types_updated_at BEFORE UPDATE ON room_types
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON rooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_room_prices_updated_at BEFORE UPDATE ON room_prices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_promotions_updated_at BEFORE UPDATE ON promotions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_service_requests_updated_at BEFORE UPDATE ON service_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_work_schedules_updated_at BEFORE UPDATE ON work_schedules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate booking code
CREATE OR REPLACE FUNCTION generate_booking_code()
RETURNS TRIGGER AS $$
BEGIN
    NEW.booking_code = 'BK' || TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD') || LPAD(nextval('booking_code_seq')::TEXT, 6, '0');
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Sequence for booking codes
CREATE SEQUENCE IF NOT EXISTS booking_code_seq START 1;

-- Trigger for booking code generation
CREATE TRIGGER generate_booking_code_trigger BEFORE INSERT ON bookings
    FOR EACH ROW WHEN (NEW.booking_code IS NULL)
    EXECUTE FUNCTION generate_booking_code();

-- Function to update room status based on booking
CREATE OR REPLACE FUNCTION update_room_status_on_booking()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'checked_in' THEN
        UPDATE rooms SET status = 'occupied' WHERE id = NEW.room_id;
    ELSIF NEW.status = 'checked_out' OR NEW.status = 'cancelled' THEN
        UPDATE rooms SET status = 'available' WHERE id = NEW.room_id;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for room status update
CREATE TRIGGER update_room_status_trigger AFTER UPDATE ON bookings
    FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
    EXECUTE FUNCTION update_room_status_on_booking();

-- ================================================================
-- VIEWS
-- ================================================================

-- View: Available rooms by date range
CREATE OR REPLACE VIEW available_rooms_view AS
SELECT 
    r.id as room_id,
    r.room_number,
    rt.id as room_type_id,
    rt.name as room_type_name,
    rt.description,
    rt.base_price,
    rt.capacity,
    rt.size_sqm,
    rt.amenities,
    rt.images,
    r.floor,
    r.status
FROM rooms r
JOIN room_types rt ON r.room_type_id = rt.id
WHERE r.status = 'available';

-- View: Booking summary with customer and room details
CREATE OR REPLACE VIEW booking_summary_view AS
SELECT 
    b.id as booking_id,
    b.booking_code,
    b.check_in_date,
    b.check_out_date,
    b.num_guests,
    b.status as booking_status,
    b.total_price,
    c.full_name as customer_name,
    c.phone as customer_phone,
    c.email as customer_email,
    r.room_number,
    rt.name as room_type_name,
    p.status as payment_status,
    p.payment_method,
    b.created_at,
    b.checked_in_at,
    b.checked_out_at
FROM bookings b
JOIN customers c ON b.customer_id = c.id
JOIN rooms r ON b.room_id = r.id
JOIN room_types rt ON r.room_type_id = rt.id
LEFT JOIN payments p ON b.id = p.booking_id;

-- View: Revenue report
CREATE OR REPLACE VIEW revenue_report_view AS
SELECT 
    DATE_TRUNC('month', p.payment_date) as month,
    COUNT(DISTINCT b.id) as total_bookings,
    SUM(p.amount) as total_revenue,
    AVG(p.amount) as average_booking_value,
    COUNT(DISTINCT CASE WHEN b.status = 'checked_out' THEN b.id END) as completed_bookings
FROM payments p
JOIN bookings b ON p.booking_id = b.id
WHERE p.status = 'completed'
GROUP BY DATE_TRUNC('month', p.payment_date)
ORDER BY month DESC;

-- View: Room occupancy rate
CREATE OR REPLACE VIEW room_occupancy_view AS
SELECT 
    rt.id as room_type_id,
    rt.name as room_type_name,
    COUNT(DISTINCT r.id) as total_rooms,
    COUNT(DISTINCT CASE WHEN r.status = 'occupied' THEN r.id END) as occupied_rooms,
    ROUND((COUNT(DISTINCT CASE WHEN r.status = 'occupied' THEN r.id END)::DECIMAL / 
           NULLIF(COUNT(DISTINCT r.id), 0) * 100), 2) as occupancy_rate
FROM room_types rt
LEFT JOIN rooms r ON rt.id = r.room_type_id
GROUP BY rt.id, rt.name;

-- ================================================================
-- COMMENTS
-- ================================================================

COMMENT ON TABLE users IS 'Staff and Manager accounts with role-based access';
COMMENT ON TABLE customers IS 'Customer information for bookings (no login required)';
COMMENT ON TABLE room_types IS 'Different types of rooms with pricing and amenities';
COMMENT ON TABLE rooms IS 'Individual room inventory with status tracking';
COMMENT ON TABLE bookings IS 'Customer reservations with status workflow';
COMMENT ON TABLE payments IS 'Payment transactions with refund support';
COMMENT ON TABLE room_prices IS 'Dynamic pricing for seasonal/promotional rates';
COMMENT ON TABLE promotions IS 'Discount codes and special offers';
COMMENT ON TABLE services IS 'Additional services available to guests';
COMMENT ON TABLE service_requests IS 'Service requests during guest stays';
COMMENT ON TABLE maintenance_reports IS 'Room maintenance issue tracking';
COMMENT ON TABLE work_schedules IS 'Staff shift scheduling';
COMMENT ON TABLE audit_logs IS 'System activity audit trail for security';

-- ================================================================
-- END OF SCHEMA
-- ================================================================
