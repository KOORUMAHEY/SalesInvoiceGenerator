// Advanced JavaScript for Sales Invoice Generator with IndexedDB
// Features: Async/await, error handling, loading states, debounced calculations, client-side database

// Explicit database connection function
async function connectDatabase() {
    const dbManager = new DatabaseManager();
    await dbManager.init();
    return dbManager;
}

class DatabaseManager {
    dbName = 'Sales_Invoice';
    version = 1;
    db = null;

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Create object stores
                if (!db.objectStoreNames.contains('products')) {
                    const productsStore = db.createObjectStore('products', { keyPath: 'id', autoIncrement: true });
                    productsStore.createIndex('name', 'name', { unique: false });
                }

                if (!db.objectStoreNames.contains('customers')) {
                    const customersStore = db.createObjectStore('customers', { keyPath: 'id', autoIncrement: true });
                    customersStore.createIndex('name', 'name', { unique: false });
                    customersStore.createIndex('gst_number', 'gst_number', { unique: false });
                }

                if (!db.objectStoreNames.contains('invoices')) {
                    const invoicesStore = db.createObjectStore('invoices', { keyPath: 'id', autoIncrement: true });
                    invoicesStore.createIndex('invoice_number', 'invoice_number', { unique: true });
                    invoicesStore.createIndex('customer_id', 'customer_id', { unique: false });
                    invoicesStore.createIndex('created_at', 'created_at', { unique: false });
                }

                if (!db.objectStoreNames.contains('company_info')) {
                    db.createObjectStore('company_info', { keyPath: 'id' });
                }

                // Initialize with sample data
                this.initializeSampleData(event.target.transaction);
            };
        });
    }

    async initializeSampleData(transaction) {
        // Add sample products
        const products = [
            { name: 'Pen', price: 10 },
            { name: 'Notebook', price: 40 },
            { name: 'Pencil', price: 5 },
            { name: 'Eraser', price: 3 },
            { name: 'Ruler', price: 15 }
        ];

        const productStore = transaction.objectStore('products');
        for (const product of products) {
            productStore.add(product);
        }

        // Add sample customers
        const customers = [
            { name: 'John Doe', email: 'john@example.com', address: '123 Main St', phone: '1234567890', gst_number: 'GST001' },
            { name: 'Jane Smith', email: 'jane@example.com', address: '456 Oak Ave', phone: '0987654321', gst_number: 'GST002' }
        ];

        const customerStore = transaction.objectStore('customers');
        for (const customer of customers) {
            customerStore.add(customer);
        }

        // Add default company info
        const companyStore = transaction.objectStore('company_info');
        companyStore.add({
            id: 1,
            name: 'Your Company Name',
            address: 'Company Address',
            phone: 'Company Phone',
            email: 'company@example.com',
            gst_number: 'COMPANYGST123',
            bank_name: 'Bank Name',
            account_number: '1234567890',
            ifsc_code: 'IFSC1234'
        });
    }

    // Generic CRUD operations
    async getAll(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getById(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(id);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async add(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async update(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async delete(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(id);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Specific methods for our app
    async getProducts() {
        return this.getAll('products');
    }

    async getCustomers() {
        return this.getAll('customers');
    }

    async getCustomerById(id) {
        return this.getById('customers', id);
    }

    async addCustomer(customer) {
        return this.add('customers', customer);
    }

    async addInvoice(invoice) {
        // Generate invoice number
        const invoices = await this.getAll('invoices');
        const invoiceNumber = `INV-${String(invoices.length + 1).padStart(4, '0')}`;

        invoice.invoice_number = invoiceNumber;
        invoice.created_at = new Date().toISOString();

        return this.add('invoices', invoice);
    }

    async getInvoices() {
        return this.getAll('invoices');
    }

    async getInvoiceById(id) {
        return this.getById('invoices', id);
    }

    async getCompanyInfo() {
        const info = await this.getById('company_info', 1);
        return info || {};
    }

    async updateCompanyInfo(info) {
        info.id = 1;
        return this.update('company_info', info);
    }
}

class InvoiceApp {
    constructor() {
        this.db = new DatabaseManager();
    }

    async init() {
        try {
            await this.db.init();
            await this.loadProducts();
            this.setupEventListeners();
            this.updateTotals();
            this.initTabs();

            // Load manager data if on manager page
            if (document.getElementById('managerTabContent')) {
                await this.loadManagerData();
            }
        } catch (error) {
            console.error('Initialization error:', error);
            this.showNotification('Failed to initialize application', 'error');
        }
    }

    // Async data loading with error handling
    async loadProducts() {
        try {
            const products = await this.db.getProducts();
            this.populateProductSelects(products);
        } catch (error) {
            console.error('Error loading products:', error);
            this.showNotification('Failed to load products', 'error');
        }
    }

    async loadCustomerDetails(customerId) {
        if (!customerId) return;

        try {
            this.showLoading('customerDetails');
            const customer = await this.db.getCustomerById(Number.parseInt(customerId));

            this.updateCustomerFields(customer);
        } catch (error) {
            console.error('Error loading customer details:', error);
            this.showNotification('Failed to load customer details', 'error');
        } finally {
            this.hideLoading('customerDetails');
        }
    }

    async loadCustomers() {
        try {
            return await this.db.getCustomers();
        } catch (error) {
            console.error('Error loading customers:', error);
            throw error;
        }
    }

    async loadManagerData() {
        try {
            const [products, customers, companyInfo] = await Promise.all([
                this.db.getProducts(),
                this.db.getCustomers(),
                this.db.getCompanyInfo()
            ]);

            this.populateProductsTable(products);
            this.populateCustomersTable(customers);
            this.populateCompanyForm(companyInfo);
        } catch (error) {
            console.error('Error loading manager data:', error);
            this.showNotification('Failed to load data', 'error');
        }
    }

    populateProductsTable(products) {
        const tbody = document.getElementById('productsTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';
        for (const product of products) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.id}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.name}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹${Number.parseFloat(product.price).toFixed(2)}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.stock || 0}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button class="text-indigo-600 hover:text-indigo-900 mr-2 edit-product" data-id="${product.id}">Edit</button>
                    <button class="text-red-600 hover:text-red-900 delete-product" data-id="${product.id}">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        }
    }

    populateCustomersTable(customers) {
        const tbody = document.getElementById('customersTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';
        for (const customer of customers) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${customer.id}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${customer.name}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${customer.email || ''}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${customer.phone || ''}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${customer.gst_number || ''}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button class="text-indigo-600 hover:text-indigo-900 mr-2 edit-customer" data-id="${customer.id}">Edit</button>
                    <button class="text-red-600 hover:text-red-900 delete-customer" data-id="${customer.id}">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        }
    }

    populateCompanyForm(companyInfo) {
        if (!companyInfo) return;

        const fields = ['name', 'address', 'phone', 'email', 'gst_number', 'bank_name', 'account_number', 'ifsc_code'];
        for (const field of fields) {
            const element = document.getElementById(`company${field.charAt(0).toUpperCase() + field.slice(1)}`);
            if (element) {
                element.value = companyInfo[field] || '';
            }
        }
    }

    async handleCompanyFormSubmit(event) {
        event.preventDefault();

        const formData = new FormData(event.target);
        const companyData = {
            name: formData.get('name'),
            address: formData.get('address'),
            phone: formData.get('phone'),
            email: formData.get('email'),
            gst_number: formData.get('gst_number'),
            bank_name: formData.get('bank_name'),
            account_number: formData.get('account_number'),
            ifsc_code: formData.get('ifsc_code')
        };

        try {
            this.showLoading('saveCompany');
            await this.db.updateCompanyInfo(companyData);
            this.showNotification('Company information saved successfully!', 'success');
        } catch (error) {
            console.error('Error saving company info:', error);
            this.showNotification('Failed to save company information', 'error');
        } finally {
            this.hideLoading('saveCompany');
        }
    }

    async handleInvoiceSubmit(event) {
        event.preventDefault();

        try {
            const formData = new FormData(event.target);
            const invoiceData = {
                customer_id: Number.parseInt(formData.get('customer_id')),
                customer_name: formData.get('customer_name'),
                customer_gst: formData.get('customer_gst'),
                items: [],
                subtotal: 0,
                tax_rate: Number.parseFloat(formData.get('taxRate') || 0),
                discount: Number.parseFloat(formData.get('discount') || 0),
                total: 0
            };

            // Collect invoice items
            const rows = document.querySelectorAll('.product-row');
            for (const row of rows) {
                const productId = row.querySelector('.product-select')?.value;
                const quantity = Number.parseFloat(row.querySelector('.quantity')?.value || 0);
                const price = Number.parseFloat(row.querySelector('.unit-price')?.value || 0);

                if (productId && quantity > 0) {
                    const products = await this.db.getProducts();
                    const product = products.find(p => p.id == productId);

                    invoiceData.items.push({
                        product_id: Number.parseInt(productId),
                        product_name: product?.name || '',
                        quantity: quantity,
                        unit_price: price,
                        total: quantity * price
                    });

                    invoiceData.subtotal += quantity * price;
                }
            }

            // Calculate totals
            const taxAmount = invoiceData.subtotal * (invoiceData.tax_rate / 100);
            invoiceData.total = invoiceData.subtotal + taxAmount - invoiceData.discount;

            const result = await this.saveInvoice(invoiceData);

            this.showNotification(`Invoice ${result.invoice_number} saved successfully!`, 'success');

            // Reset form
            event.target.reset();
            this.updateTotals();

            // Clear dynamic rows except first
            const tbody = document.getElementById('invoiceBody');
            if (tbody) {
                while (tbody.children.length > 1) {
                    tbody.lastChild.remove();
                }
            }

        } catch (error) {
            console.error('Error submitting invoice:', error);
            this.showNotification('Failed to save invoice', 'error');
        }
    }

    // UI manipulation methods
    populateProductSelects(products) {
        const selects = document.querySelectorAll('.product-select');
        for (const select of selects) {
            for (const product of products) {
                const option = document.createElement('option');
                option.value = product.id;
                option.textContent = product.name;
                option.dataset.price = product.price;
                select.appendChild(option);
            }
        }
    }

    updateCustomerFields(customer) {
        const nameField = document.getElementById('customerName');
        const gstField = document.getElementById('customerGST');

        if (nameField) nameField.value = customer.name || '';
        if (gstField) gstField.value = customer.gst_number || '';
    }

    async updateCustomerSelect(customers, selectedId = null) {
        const select = document.getElementById('customerSelect');
        if (!select) return;

        select.innerHTML = '<option value="">Select Customer</option>';
        for (const customer of customers) {
            const option = document.createElement('option');
            option.value = customer.id;
            option.textContent = customer.name;
            select.appendChild(option);
        }

        if (selectedId) {
            select.value = selectedId;
            await this.loadCustomerDetails(selectedId);
        }
    }

    // Debounced calculation for better performance
    debouncedUpdateTotals = this.debounce(() => {
        this.updateTotals();
    }, 300);

    updateTotals() {
        const rows = document.querySelectorAll('.product-row');
        let subtotal = 0;

        for (const row of rows) {
            const quantity = Number.parseFloat(row.querySelector('.quantity')?.value) || 0;
            const price = Number.parseFloat(row.querySelector('.unit-price')?.value) || 0;
            const total = quantity * price;
            subtotal += total;

            const totalField = row.querySelector('.row-total');
            if (totalField) totalField.value = total.toFixed(2);
        }

        const taxRate = Number.parseFloat(document.getElementById('taxRate')?.value) || 0;
        const discount = Number.parseFloat(document.getElementById('discount')?.value) || 0;

        const taxAmount = subtotal * (taxRate / 100);
        const grandTotal = subtotal + taxAmount - discount;

        this.updateDisplay('subtotal', subtotal.toFixed(2));
        this.updateDisplay('taxAmount', taxAmount.toFixed(2));
        this.updateDisplay('discountAmount', discount.toFixed(2));
        this.updateDisplay('grandTotal', grandTotal.toFixed(2));
    }

    updateDisplay(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) element.textContent = value;
    }

    // Event listeners setup
    setupEventListeners() {
        // Invoice form submission
        const invoiceForm = document.getElementById('invoiceForm');
        if (invoiceForm) {
            invoiceForm.addEventListener('submit', (e) => {
                this.handleInvoiceSubmit(e);
            });
        }

        // Company form submission
        const companyForm = document.getElementById('companyForm');
        if (companyForm) {
            companyForm.addEventListener('submit', (e) => {
                this.handleCompanyFormSubmit(e);
            });
        }

        // Customer select
        const customerSelect = document.getElementById('customerSelect');
        if (customerSelect) {
            customerSelect.addEventListener('change', (e) => {
                this.loadCustomerDetails(e.target.value);
            });
        }

        // New customer form
        this.setupNewCustomerForm();

        // Invoice form events
        this.setupInvoiceFormEvents();

        // Manager page specific events
        this.setupManagerEvents();
    }

    setupManagerEvents() {
        // Add product button
        const addProductBtn = document.getElementById('addProductBtn');
        if (addProductBtn) {
            addProductBtn.addEventListener('click', () => {
                this.showAddProductForm();
            });
        }

        // Add customer button
        const addCustomerBtn = document.getElementById('addCustomerBtn');
        if (addCustomerBtn) {
            addCustomerBtn.addEventListener('click', () => {
                this.showAddCustomerForm();
            });
        }

        // Dynamic event delegation for edit/delete buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('edit-product')) {
                this.editProduct(e.target.dataset.id);
            } else if (e.target.classList.contains('delete-product')) {
                this.deleteProduct(e.target.dataset.id);
            } else if (e.target.classList.contains('edit-customer')) {
                this.editCustomer(e.target.dataset.id);
            } else if (e.target.classList.contains('delete-customer')) {
                this.deleteCustomer(e.target.dataset.id);
            }
        });
    }

    showAddProductForm() {
        // TODO: Implement add product modal/form
        this.showNotification('Add product functionality coming soon!', 'info');
    }

    showAddCustomerForm() {
        // TODO: Implement add customer modal/form
        this.showNotification('Add customer functionality coming soon!', 'info');
    }

    async editProduct(productId) {
        // TODO: Implement edit product
        this.showNotification('Edit product functionality coming soon!', 'info');
    }

    async deleteProduct(productId) {
        if (confirm('Are you sure you want to delete this product?')) {
            try {
                await this.db.delete('products', Number.parseInt(productId));
                await this.loadManagerData();
                this.showNotification('Product deleted successfully!', 'success');
            } catch (error) {
                console.error('Error deleting product:', error);
                this.showNotification('Failed to delete product', 'error');
            }
        }
    }

    async editCustomer(customerId) {
        // TODO: Implement edit customer
        this.showNotification('Edit customer functionality coming soon!', 'info');
    }

    async deleteCustomer(customerId) {
        if (confirm('Are you sure you want to delete this customer?')) {
            try {
                await this.db.delete('customers', Number.parseInt(customerId));
                await this.loadManagerData();
                this.showNotification('Customer deleted successfully!', 'success');
            } catch (error) {
                console.error('Error deleting customer:', error);
                this.showNotification('Failed to delete customer', 'error');
            }
        }
    }

    setupNewCustomerForm() {
        const addBtn = document.getElementById('addNewCustomerBtn');
        const cancelBtn = document.getElementById('cancelNewCustomerBtn');
        const saveBtn = document.getElementById('saveNewCustomerBtn');

        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.toggleCustomerForm(true);
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.toggleCustomerForm(false);
                this.clearCustomerForm();
            });
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', async () => {
                await this.handleSaveCustomer();
            });
        }
    }

    setupInvoiceFormEvents() {
        // Add row button
        const addRowBtn = document.getElementById('addRow');
        if (addRowBtn) {
            addRowBtn.addEventListener('click', () => {
                this.addProductRow();
            });
        }

        // Dynamic row events
        document.addEventListener('change', (e) => {
            if (e.target.classList.contains('product-select')) {
                this.handleProductChange(e.target);
            } else if (e.target.classList.contains('quantity')) {
                this.debouncedUpdateTotals();
            }
        });

        document.addEventListener('input', (e) => {
            if (['taxRate', 'discount'].includes(e.target.id)) {
                this.debouncedUpdateTotals();
            }
        });

        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('remove-row')) {
                this.removeProductRow(e.target);
            }
        });
    }

    // Customer form methods
    toggleCustomerForm(show) {
        const form = document.getElementById('newCustomerForm');
        if (form) {
            form.classList.toggle('hidden', !show);
        }
    }

    clearCustomerForm() {
        const fields = ['newCustomerName', 'newCustomerEmail', 'newCustomerAddress', 'newCustomerPhone', 'newCustomerGST'];
        for (const id of fields) {
            const field = document.getElementById(id);
            if (field) field.value = '';
        }
    }

    async handleSaveCustomer() {
        const name = document.getElementById('newCustomerName')?.value.trim();
        if (!name) {
            this.showNotification('Customer name is required', 'error');
            return;
        }

        const customerData = {
            name,
            email: document.getElementById('newCustomerEmail')?.value || '',
            address: document.getElementById('newCustomerAddress')?.value || '',
            phone: document.getElementById('newCustomerPhone')?.value || '',
            gst_number: document.getElementById('newCustomerGST')?.value || ''
        };

        try {
            const result = await this.saveCustomer(customerData);
            const customers = await this.loadCustomers();
            await this.updateCustomerSelect(customers, result.id);
            this.toggleCustomerForm(false);
            this.clearCustomerForm();
            this.showNotification('Customer added successfully', 'success');
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    // Invoice methods
    addProductRow() {
        const tbody = document.getElementById('invoiceBody');
        if (!tbody) return;

        const rowCount = tbody.children.length;
        const row = document.createElement('tr');
        row.className = 'product-row';
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <select class="border border-gray-300 rounded px-3 py-2 w-full product-select" name="products[${rowCount}][id]" required>
                    <option value="">Select Product</option>
                </select>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <input type="number" class="border border-gray-300 rounded px-3 py-2 w-full unit-price" name="products[${rowCount}][price]" step="0.01" readonly>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <input type="number" class="border border-gray-300 rounded px-3 py-2 w-full quantity" name="products[${rowCount}][quantity]" min="1" value="1" required>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <input type="number" class="border border-gray-300 rounded px-3 py-2 w-full row-total" name="products[${rowCount}][total]" step="0.01" readonly>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <button type="button" class="bg-red-500 text-white rounded px-2 py-1 hover:bg-red-600 remove-row">Remove</button>
            </td>
        `;

        tbody.appendChild(row);
        this.loadProducts(); // Re-populate selects for new row
        this.updateTotals();
    }

    removeProductRow(button) {
        const row = button.closest('.product-row');
        if (row) {
            row.remove();
            this.updateTotals();
        }
    }

    handleProductChange(select) {
        const row = select.closest('.product-row');
        const selectedOption = select.options[select.selectedIndex];
        const priceField = row.querySelector('.unit-price');

        if (priceField) {
            priceField.value = selectedOption.dataset.price || 0;
        }

        this.updateRowTotal(row);
    }

    updateRowTotal(row) {
        const quantity = Number.parseFloat(row.querySelector('.quantity')?.value) || 0;
        const price = Number.parseFloat(row.querySelector('.unit-price')?.value) || 0;
        const total = quantity * price;

        const totalField = row.querySelector('.row-total');
        if (totalField) {
            totalField.value = total.toFixed(2);
        }

        this.debouncedUpdateTotals();
    }

    // Utility methods
    initTabs() {
        const tabs = document.querySelectorAll('#products-tab, #customers-tab, #settings-tab');
        for (const tab of tabs) {
            tab.addEventListener('click', function() {
                const target = this.dataset.bsTarget;
                if (!target) return;

                // Hide all tab contents
                for (const div of document.querySelectorAll('#managerTabContent > div')) {
                    div.classList.add('hidden');
                }

                // Show target content
                const targetDiv = document.querySelector(target);
                if (targetDiv) targetDiv.classList.remove('hidden');

                // Update tab styles
                for (const t of tabs) {
                    t.classList.remove('border-b-2', 'border-blue-500', 'text-blue-600');
                    t.classList.add('text-gray-600');
                }

                this.classList.add('border-b-2', 'border-blue-500', 'text-blue-600');
                this.classList.remove('text-gray-600');
            });
        }
    }

    showLoading(context) {
        // Add loading indicators as needed
        console.log(`Loading ${context}...`);
    }

    hideLoading(context) {
        // Remove loading indicators
        console.log(`Finished loading ${context}`);
    }

    showNotification(message, type = 'info') {
        // Create a simple notification system
        let className = 'bg-blue-500 text-white';
        if (type === 'error') {
            className = 'bg-red-500 text-white';
        } else if (type === 'success') {
            className = 'bg-green-500 text-white';
        }

        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 px-4 py-2 rounded shadow-lg z-50 ${className}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    // Connect to IndexedDB before initializing the app
    globalThis.dbManager = await connectDatabase();
    const app = new InvoiceApp();
    app.db = globalThis.dbManager;
    app.init();
});

function initTabs() {
    const tabs = document.querySelectorAll('#products-tab, #customers-tab, #settings-tab');
    for (const tab of tabs) {
        tab.addEventListener('click', function() {
            const target = this.dataset['bs-target'];
            for (const div of document.querySelectorAll('#managerTabContent > div')) {
                div.classList.add('hidden');
            }
            document.querySelector(target).classList.remove('hidden');
            for (const t of tabs) {
                t.classList.remove('border-b-2', 'border-blue-500', 'text-blue-600');
                t.classList.add('text-gray-600');
            }
            this.classList.add('border-b-2', 'border-blue-500', 'text-blue-600');
            this.classList.remove('text-gray-600');
        });
    }
}

function loadProducts() {
    fetch('fetch_products.php')
        .then(response => response.json())
        .then(products => {
            const selects = document.querySelectorAll('.product-select');
            for (const select of selects) {
                for (const product of products) {
                    const option = document.createElement('option');
                    option.value = product.id;
                    option.textContent = product.name;
                    option.dataset.price = product.price;
                    select.appendChild(option);
                }
            }
        });
}

function loadCustomerDetails(customerId) {
    if (!customerId) return;
    fetch('fetch_customer.php?id=' + customerId)
        .then(response => response.json())
        .then(customer => {
            document.getElementById('customerName').value = customer.name;
            document.getElementById('customerGST').value = customer.gst_number || '';
        });
}

document.addEventListener('change', function(e) {
    if (e.target.classList.contains('product-select')) {
        const row = e.target.closest('tr');
        const priceInput = row.querySelector('.unit-price');
        const selectedOption = e.target.options[e.target.selectedIndex];
        priceInput.value = selectedOption.dataset.price || 0;
        updateRowTotal(row);
    }
    if (e.target.id === 'customerSelect') {
        const selectedOption = e.target.options[e.target.selectedIndex];
        document.getElementById('customerName').value = selectedOption.textContent || '';
    }
});

document.addEventListener('input', function(e) {
    if (e.target.classList.contains('quantity') || e.target.id === 'taxRate' || e.target.id === 'discount') {
        updateTotals();
    }
});

function updateRowTotal(row) {
    const price = Number.parseFloat(row.querySelector('.unit-price').value) || 0;
    const quantity = Number.parseInt(row.querySelector('.quantity').value) || 0;
    const total = price * quantity;
    row.querySelector('.row-total').value = total.toFixed(2);
    updateTotals();
}

function updateTotals() {
    const totals = document.querySelectorAll('.row-total');
    let subtotal = 0;
    for (const total of totals) {
        subtotal += Number.parseFloat(total.value) || 0;
    }
    const taxRate = Number.parseFloat(document.getElementById('taxRate').value) || 0;
    const discount = Number.parseFloat(document.getElementById('discount').value) || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const grandTotal = subtotal + taxAmount - discount;

    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('taxAmount').textContent = taxAmount.toFixed(2);
    document.getElementById('discountAmount').textContent = discount.toFixed(2);
    document.getElementById('grandTotal').textContent = grandTotal.toFixed(2);
}

document.getElementById('addRow').addEventListener('click', function() {
    const tbody = document.getElementById('invoiceBody');
    const rowCount = tbody.children.length;
    const newRow = document.createElement('tr');
    newRow.className = 'product-row';
    newRow.innerHTML = `
        <td>
            <select class="border rounded px-3 py-2 w-full product-select" name="products[${rowCount}][id]" required>
                <option value="">Select Product</option>
            </select>
        </td>
        <td><input type="number" class="border rounded px-3 py-2 w-full unit-price" name="products[${rowCount}][price]" step="0.01" readonly></td>
        <td><input type="number" class="border rounded px-3 py-2 w-full quantity" name="products[${rowCount}][quantity]" min="1" value="1" required></td>
        <td><input type="number" class="border rounded px-3 py-2 w-full row-total" name="products[${rowCount}][total]" step="0.01" readonly></td>
        <td><button type="button" class="bg-red-500 text-white rounded px-2 py-1 remove-row">Remove</button></td>
    `;
    tbody.appendChild(newRow);
    loadProducts(); // Reload products for new select
});

document.addEventListener('click', function(e) {
    if (e.target.classList.contains('remove-row')) {
        e.target.closest('tr').remove();
        updateTotals();
    }
});


// /Applications/XAMPP/xamppfiles/htdocs/SalesInvoiceGenerator