// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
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