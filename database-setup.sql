-- HomeEase Database Setup for MySQL
-- Run these commands in your MySQL database

-- Create database
CREATE DATABASE IF NOT EXISTS homeease_db;
USE homeease_db;

-- Users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    newsletter_subscribed BOOLEAN DEFAULT FALSE,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active'
);

-- Authentication tokens table
CREATE TABLE auth_tokens (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    token VARCHAR(255) NOT NULL,
    token_type ENUM('access', 'refresh', 'reset') NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_user_token (user_id, token_type)
);

-- Subscriptions table
CREATE TABLE subscriptions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    plan_type ENUM('basic', 'standard', 'premium') NOT NULL,
    status ENUM('active', 'inactive', 'cancelled', 'expired') DEFAULT 'active',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Services table
CREATE TABLE services (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    category ENUM('maintenance', 'gardening') NOT NULL,
    description TEXT,
    base_price DECIMAL(10, 2) NOT NULL,
    duration_minutes INT DEFAULT 120,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    service_id INT NOT NULL,
    booking_date DATE NOT NULL,
    time_slot ENUM('morning', 'afternoon', 'evening') NOT NULL,
    status ENUM('pending', 'confirmed', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
    technician_id INT NULL,
    notes TEXT,
    total_amount DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id),
    INDEX idx_user_bookings (user_id),
    INDEX idx_booking_date (booking_date)
);

-- Technicians table
CREATE TABLE technicians (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    specialization ENUM('maintenance', 'gardening', 'both') NOT NULL,
    rating DECIMAL(3, 2) DEFAULT 0.00,
    total_jobs INT DEFAULT 0,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reviews table
CREATE TABLE reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    booking_id INT NOT NULL,
    user_id INT NOT NULL,
    technician_id INT NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (technician_id) REFERENCES technicians(id)
);

-- Insert sample services
INSERT INTO services (name, category, description, base_price, duration_minutes) VALUES
('AC Maintenance', 'maintenance', 'Complete AC cleaning and maintenance service', 600.00, 120),
('AC Repair', 'maintenance', 'AC repair and troubleshooting service', 1200.00, 180),
('Refrigerator Maintenance', 'maintenance', 'Refrigerator cleaning and maintenance', 500.00, 90),
('Refrigerator Repair', 'maintenance', 'Refrigerator repair service', 1000.00, 150),
('Washing Machine Maintenance', 'maintenance', 'Washing machine cleaning and maintenance', 400.00, 90),
('Washing Machine Repair', 'maintenance', 'Washing machine repair service', 800.00, 120),
('Garden Setup', 'gardening', 'Complete garden setup with soil preparation', 1500.00, 240),
('Soil Preparation', 'gardening', 'Soil preparation and composting setup', 800.00, 180),
('Plant Care', 'gardening', 'Plant care and maintenance service', 400.00, 120),
('Composting Setup', 'gardening', 'Organic composting system setup', 600.00, 150);

-- Insert sample technicians
INSERT INTO technicians (name, phone, email, specialization, rating, total_jobs) VALUES
('Ram Sharma', '+977-9841234567', 'ram.sharma@homeease.com', 'maintenance', 4.8, 150),
('Shyam Thapa', '+977-9841234568', 'shyam.thapa@homeease.com', 'maintenance', 4.6, 120),
('Gita Poudel', '+977-9841234569', 'gita.poudel@homeease.com', 'gardening', 4.9, 200),
('Krishna Maharjan', '+977-9841234570', 'krishna.maharjan@homeease.com', 'both', 4.7, 180);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_date_status ON bookings(booking_date, status);
CREATE INDEX idx_subscriptions_user_status ON subscriptions(user_id, status);
