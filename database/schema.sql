# PostgreSQL schema for SalesInvoiceGenerator

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  address VARCHAR(200),
  phone VARCHAR(20),
  gst_number VARCHAR(30)
);

CREATE TABLE IF NOT EXISTS invoices (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id),
  items JSONB NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL,
  tax_rate NUMERIC(5,2) NOT NULL,
  discount NUMERIC(10,2) NOT NULL,
  total NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS company_info (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100),
  address VARCHAR(200),
  phone VARCHAR(20),
  email VARCHAR(100),
  gst_number VARCHAR(30),
  bank_name VARCHAR(100),
  account_number VARCHAR(30),
  ifsc_code VARCHAR(20)
);

INSERT INTO company_info (id, name, address, phone, email, gst_number, bank_name, account_number, ifsc_code)
VALUES (1, 'Your Company Name', 'Company Address', 'Company Phone', 'company@example.com', 'COMPANYGST123', 'Bank Name', '1234567890', 'IFSC1234')
ON CONFLICT (id) DO NOTHING;
