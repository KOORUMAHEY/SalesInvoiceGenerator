<?php include_once 'includes/header.php'; include_once 'includes/db_connect.php'; ?>
<div class="max-w-6xl mx-auto p-6">
    <h2 class="text-2xl font-bold mb-6">Generate Invoice</h2>
    <?php
    $message = '';
    if (isset($_GET['success']) && $_GET['success'] == '1') {
        $message = '<div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">Invoice saved successfully.</div>';
    } elseif (isset($_GET['error'])) {
        $message = '<div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">Error: ' . htmlspecialchars($_GET['error']) . '</div>';
    }
    echo $message;
    ?>
    <form id="invoiceForm" action="save_invoice.php" method="POST" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
                <label for="customerSelect" class="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                <select class="border border-gray-300 rounded px-3 py-2 w-full" id="customerSelect" name="customer_id" required>
                    <option value="">Select Customer</option>
                    <?php
                    $sql = "SELECT id, name FROM customers ORDER BY name";
                    $result = $conn->query($sql);
                    while ($row = $result->fetch_assoc()) {
                        echo "<option value='{$row['id']}'>{$row['name']}</option>";
                    }
                    ?>
                </select>
                <button type="button" id="addNewCustomerBtn" class="mt-2 text-blue-600 text-sm underline">Add New Customer</button>
            </div>
            <div>
                <label for="customerName" class="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                <input type="text" class="border border-gray-300 rounded px-3 py-2 w-full" id="customerName" name="customer_name" required>
            </div>
            <div>
                <label for="customerGST" class="block text-sm font-medium text-gray-700 mb-1">Customer GST</label>
                <input type="text" class="border border-gray-300 rounded px-3 py-2 w-full" id="customerGST" name="customer_gst" readonly>
            </div>
            <div>
                <label for="invoiceDate" class="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input type="date" class="border border-gray-300 rounded px-3 py-2 w-full" id="invoiceDate" name="date" value="<?php echo date('Y-m-d'); ?>" required>
            </div>
            <div>
                <label for="dueDate" class="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input type="date" class="border border-gray-300 rounded px-3 py-2 w-full" id="dueDate" name="due_date">
            </div>
            <div>
                <label for="invoiceNo" class="block text-sm font-medium text-gray-700 mb-1">Invoice No</label>
                <input type="text" class="border border-gray-300 rounded px-3 py-2 w-full" id="invoiceNo" name="invoice_no" value="INV-<?php echo date('YmdHis') . mt_rand(100,999); ?>" readonly>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
                <label for="taxRate" class="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
                <input type="number" step="0.01" min="0" class="border border-gray-300 rounded px-3 py-2 w-full" id="taxRate" name="tax_rate" value="0.00">
            </div>
            <div>
                <label for="discount" class="block text-sm font-medium text-gray-700 mb-1">Discount ($)</label>
                <input type="number" step="0.01" min="0" class="border border-gray-300 rounded px-3 py-2 w-full" id="discount" name="discount" value="0.00">
            </div>
            <div>
                <label for="notes" class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea class="border border-gray-300 rounded px-3 py-2 w-full" id="notes" name="notes" rows="2"></textarea>
            </div>
        </div>
        <table class="min-w-full divide-y divide-gray-200 border border-gray-300 rounded-lg overflow-hidden" id="invoiceTable">
            <thead class="bg-gray-50">
                <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit Price</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
            </thead>
            <tbody id="invoiceBody" class="bg-white divide-y divide-gray-200">
                <tr class="product-row">
                    <td class="px-6 py-4 whitespace-nowrap">
                        <select class="border border-gray-300 rounded px-3 py-2 w-full product-select" name="products[0][id]" required>
                            <option value="">Select Product</option>
                        </select>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap"><input type="number" class="border border-gray-300 rounded px-3 py-2 w-full unit-price" name="products[0][price]" step="0.01" readonly></td>
                    <td class="px-6 py-4 whitespace-nowrap"><input type="number" class="border border-gray-300 rounded px-3 py-2 w-full quantity" name="products[0][quantity]" min="1" value="1" required></td>
                    <td class="px-6 py-4 whitespace-nowrap"><input type="number" class="border border-gray-300 rounded px-3 py-2 w-full row-total" name="products[0][total]" step="0.01" readonly></td>
                    <td class="px-6 py-4 whitespace-nowrap"><button type="button" class="bg-red-500 text-white rounded px-2 py-1 hover:bg-red-600 remove-row">Remove</button></td>
                </tr>
            </tbody>
        </table>
        <button type="button" class="bg-green-500 text-white rounded px-4 py-2 hover:bg-green-600 mt-4" id="addRow">Add Product</button>
        <div class="mt-6 space-y-2">
            <h4 class="text-lg font-semibold">Subtotal: $<span id="subtotal">0.00</span></h4>
            <h4 class="text-lg font-semibold">Tax: $<span id="taxAmount">0.00</span></h4>
            <h4 class="text-lg font-semibold">Discount: $<span id="discountAmount">0.00</span></h4>
            <h4 class="text-lg font-semibold">Total: $<span id="grandTotal">0.00</span></h4>
        </div>
        <div class="flex space-x-4 mt-6">
            <button type="submit" class="bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600">Save Invoice</button>
            <button type="button" class="bg-gray-500 text-white rounded px-4 py-2 hover:bg-gray-600" onclick="window.print()">Print Invoice</button>
        </div>
    </form>

    <div id="newCustomerForm" class="hidden bg-gray-50 p-4 rounded mb-4 mt-6">
        <h3 class="text-lg font-semibold mb-3">Add New Customer</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
                <label class="block text-sm font-medium mb-1">Customer Name</label>
                <input type="text" class="border rounded px-3 py-2 w-full" id="newCustomerName">
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Email</label>
                <input type="email" class="border rounded px-3 py-2 w-full" id="newCustomerEmail">
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Address</label>
                <textarea class="border rounded px-3 py-2 w-full" id="newCustomerAddress" rows="2"></textarea>
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Phone</label>
                <input type="text" class="border rounded px-3 py-2 w-full" id="newCustomerPhone">
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">GST Number</label>
                <input type="text" class="border rounded px-3 py-2 w-full" id="newCustomerGST" maxlength="15">
            </div>
        </div>
        <button type="button" id="saveNewCustomerBtn" class="bg-green-500 text-white rounded px-4 py-2">Add Customer</button>
        <button type="button" id="cancelNewCustomerBtn" class="ml-2 bg-gray-500 text-white rounded px-4 py-2">Cancel</button>
    </div>
</div>
<?php include_once 'includes/footer.php'; $conn->close(); ?>