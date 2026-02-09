-- SQL Script to Add New Admin User
-- Database: retail_user_db

USE retail_user_db;

-- Insert new admin user
-- Email: manager@retail.com
-- Password: Manager@2024 (will be hashed by BCrypt as: $2a$10$mXMqZ0wVH8h5YJ5qZ0YjHuK8q0YjH5YJ5qZ0YjHuK8q0YjH5YJ5qZ)
INSERT INTO users (email, password, first_name, last_name, role, phone, created_at, updated_at)
VALUES (
    'manager@retail.com',
    '$2a$10$YourBCryptHashedPasswordHere',
    'Store',
    'Manager',
    'ADMIN',
    NULL,
    NOW(),
    NOW()
);

-- Note: The password above needs to be properly BCrypt hashed.
-- The plain text password is: Manager@2024
