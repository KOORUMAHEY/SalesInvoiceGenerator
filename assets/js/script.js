// Advanced JavaScript for Sales Invoice Generator
// Features: Async/await, error handling, loading states, debounced calculations

class InvoiceApp {
    async init() {
        try {
            await this.loadProducts();
            this.setupEventListeners();
            this.updateTotals();
            this.initTabs();
        } catch (error) {
            console.error('Initialization error:', error);
            this.showNotification('Failed to initialize application', 'error');
        }
    }

    // Async data loading with error handling
    async loadProducts() {
        try {
            const response = await fetch('fetch_products.php');
            if (!response.ok) throw new Error('Failed to fetch products');
            const products = await response.json();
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
            const response = await fetch(`fetch_customer.php?id=${customerId}`);
            if (!response.ok) throw new Error('Failed to fetch customer details');
            const customer = await response.json();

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
            const response = await fetch('fetch_customers.php');
            if (!response.ok) throw new Error('Failed to fetch customers');
            return await response.json();
        } catch (error) {
            console.error('Error loading customers:', error);
            throw error;
        }
    }

    async saveCustomer(customerData) {
        try {
            this.showLoading('saveCustomer');
            const formData = new FormData();
            for (const key of Object.keys(customerData)) {
                formData.append(key, customerData[key]);
            }

            const response = await fetch('save_customer.php', {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: formData
            });

            if (!response.ok) throw new Error('Network error');
            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error || 'Failed to save customer');
            }

            return result;
        } catch (error) {
            console.error('Error saving customer:', error);
            throw error;
        } finally {
            this.hideLoading('saveCustomer');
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
document.addEventListener('DOMContentLoaded', () => {
    const app = new InvoiceApp();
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