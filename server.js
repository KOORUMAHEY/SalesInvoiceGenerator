require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/sales_invoice_db'
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Products CRUD
app.get('/api/products', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM products');
  res.json(rows);
});

app.post('/api/products', async (req, res) => {
  const { name, price } = req.body;
  const { rows } = await pool.query('INSERT INTO products (name, price) VALUES ($1, $2) RETURNING *', [name, price]);
  res.json(rows[0]);
});

app.put('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  const { name, price } = req.body;
  const { rows } = await pool.query('UPDATE products SET name=$1, price=$2 WHERE id=$3 RETURNING *', [name, price, id]);
  res.json(rows[0]);
});

app.delete('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM products WHERE id=$1', [id]);
  res.json({ success: true });
});

// Customers CRUD
app.get('/api/customers', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM customers');
  res.json(rows);
});

app.post('/api/customers', async (req, res) => {
  const { name, email, address, phone, gst_number } = req.body;
  const { rows } = await pool.query(
    'INSERT INTO customers (name, email, address, phone, gst_number) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [name, email, address, phone, gst_number]
  );
  res.json(rows[0]);
});

app.put('/api/customers/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, address, phone, gst_number } = req.body;
  const { rows } = await pool.query(
    'UPDATE customers SET name=$1, email=$2, address=$3, phone=$4, gst_number=$5 WHERE id=$6 RETURNING *',
    [name, email, address, phone, gst_number, id]
  );
  res.json(rows[0]);
});

app.delete('/api/customers/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM customers WHERE id=$1', [id]);
  res.json({ success: true });
});

// Invoices CRUD
app.get('/api/invoices', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM invoices');
  res.json(rows);
});

app.post('/api/invoices', async (req, res) => {
  const { customer_id, items, subtotal, tax_rate, discount, total } = req.body;
  const { rows } = await pool.query(
    'INSERT INTO invoices (customer_id, items, subtotal, tax_rate, discount, total) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [customer_id, JSON.stringify(items), subtotal, tax_rate, discount, total]
  );
  res.json(rows[0]);
});

app.put('/api/invoices/:id', async (req, res) => {
  const { id } = req.params;
  const { customer_id, items, subtotal, tax_rate, discount, total } = req.body;
  const { rows } = await pool.query(
    'UPDATE invoices SET customer_id=$1, items=$2, subtotal=$3, tax_rate=$4, discount=$5, total=$6 WHERE id=$7 RETURNING *',
    [customer_id, JSON.stringify(items), subtotal, tax_rate, discount, total, id]
  );
  res.json(rows[0]);
});

app.delete('/api/invoices/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM invoices WHERE id=$1', [id]);
  res.json({ success: true });
});

// Company Info CRUD
app.get('/api/company', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM company_info LIMIT 1');
  res.json(rows[0] || {});
});

app.put('/api/company', async (req, res) => {
  const { name, address, phone, email, gst_number, bank_name, account_number, ifsc_code } = req.body;
  const { rows } = await pool.query(
    'UPDATE company_info SET name=$1, address=$2, phone=$3, email=$4, gst_number=$5, bank_name=$6, account_number=$7, ifsc_code=$8 WHERE id=1 RETURNING *',
    [name, address, phone, email, gst_number, bank_name, account_number, ifsc_code]
  );
  res.json(rows[0]);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
