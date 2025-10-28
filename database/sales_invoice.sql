-- Sales Invoice Database Schema
-- Create database
CREATE DATABASE IF NOT EXISTS sales_invoice;
USE sales_invoice;

-- Products table
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0
);

-- Customers table
CREATE TABLE customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    address TEXT,
    phone VARCHAR(20),
    gst_number VARCHAR(15)
);

-- Company info table
CREATE TABLE company_info (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(100),
    gst_number VARCHAR(15),
    logo_path VARCHAR(255),
    bank_name VARCHAR(100),
    account_no VARCHAR(20),
    ifsc_code VARCHAR(11),
    payment_terms TEXT DEFAULT 'Payment due within 30 days.'
);

-- Invoices table
CREATE TABLE invoices (
    invoice_id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_no VARCHAR(50) UNIQUE NOT NULL,
    customer_id INT,
    customer_name VARCHAR(100) NOT NULL, -- Keep for backward compatibility
    date DATE NOT NULL,
    due_date DATE,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    tax_rate DECIMAL(5,2) DEFAULT 0.00,
    discount DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('unpaid', 'paid', 'overdue') DEFAULT 'unpaid',
    notes TEXT,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

-- Invoice items table
CREATE TABLE invoice_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(invoice_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Insert sample products
INSERT INTO products (name, price, stock) VALUES
('Pen', 10.00, 100),
('Notebook', 40.00, 50),
('Pencil', 5.00, 200),
('Eraser', 3.00, 150),
('Ruler', 15.00, 75);

-- Insert sample customers
INSERT INTO customers (name, email, address, phone) VALUES
('John Doe', 'john@example.com', '123 Main St, City, State', '555-1234'),
('Jane Smith', 'jane@example.com', '456 Elm St, City, State', '555-5678');

-- Insert sample company info
INSERT INTO company_info (name, address, phone, email, logo_path, payment_terms) VALUES
('Your Company Name', '123 Business St, City, State, ZIP', '555-0000', 'info@yourcompany.com', 'assets/images/logo.png', 'Payment due within 30 days.');