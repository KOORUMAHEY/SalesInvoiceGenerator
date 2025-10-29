import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import { Pool } from 'pg';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Products endpoints
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', async (req, res) => {
  const { name, price } = req.body;
  try {
    const result = await pool.query('INSERT INTO products (name, price) VALUES ($1, $2) RETURNING *', [name, price]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customers endpoints
app.get('/api/customers', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM customers');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customers', async (req, res) => {
  const { name, email, address, phone, gst_number } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO customers (name, email, address, phone, gst_number) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, email, address, phone, gst_number]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Invoices endpoints
app.get('/api/invoices', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM invoices');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/invoices', async (req, res) => {
  const { customer_id, items, subtotal, tax_rate, discount, total } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO invoices (customer_id, items, subtotal, tax_rate, discount, total) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [customer_id, JSON.stringify(items), subtotal, tax_rate, discount, total]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Company info endpoint
app.get('/api/company', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM company_info LIMIT 1');
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/company', async (req, res) => {
  const { name, address, phone, email, gst_number, bank_name, account_number, ifsc_code } = req.body;
  try {
    const result = await pool.query(
      'UPDATE company_info SET name=$1, address=$2, phone=$3, email=$4, gst_number=$5, bank_name=$6, account_number=$7, ifsc_code=$8 WHERE id=1 RETURNING *',
      [name, address, phone, email, gst_number, bank_name, account_number, ifsc_code]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
