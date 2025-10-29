// REST API CRUD functions
const API_BASE = 'http://localhost:4000/api';

const api = {
    async getProducts() {
        const res = await fetch(`${API_BASE}/products`);
        return res.json();
    },
    async addProduct(product) {
        const res = await fetch(`${API_BASE}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        return res.json();
    },
    async deleteProduct(productId) {
        const res = await fetch(`${API_BASE}/products/${productId}`, {
            method: 'DELETE'
        });
        return res.json();
    },
    async getCustomers() {
        const res = await fetch(`${API_BASE}/customers`);
        return res.json();
    },
    async addCustomer(customer) {
        const res = await fetch(`${API_BASE}/customers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(customer)
        });
        return res.json();
    },
    async deleteCustomer(customerId) {
        const res = await fetch(`${API_BASE}/customers/${customerId}`, {
            method: 'DELETE'
        });
        return res.json();
    },
    async getInvoices() {
        const res = await fetch(`${API_BASE}/invoices`);
        return res.json();
    },
    async addInvoice(invoice) {
        const res = await fetch(`${API_BASE}/invoices`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(invoice)
        });
        return res.json();
    },
    async getCompanyInfo() {
        const res = await fetch(`${API_BASE}/company`);
        return res.json();
    },
    async updateCompanyInfo(info) {
        const res = await fetch(`${API_BASE}/company`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(info)
        });
        return res.json();
    }
};