<?php
include_once 'includes/header.php';
include_once 'includes/db_connect.php';

$message = '';
if (isset($_GET['success']) && $_GET['success'] == '1') {
    $message = '<div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">Product added successfully.</div>';
} elseif (isset($_GET['success']) && $_GET['success'] == '2') {
    $message = '<div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">Customer added successfully.</div>';
} elseif (isset($_GET['success']) && $_GET['success'] == '3') {
    $message = '<div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">Company info updated successfully.</div>';
} elseif (isset($_GET['error'])) {
    $message = '<div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">'.htmlspecialchars($_GET['error']).'</div>';
}

// Fetch products for listing
$products = [];
$sql = "SELECT id, name, price, stock FROM products ORDER BY id DESC";
$result = $conn->query($sql);
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $products[] = $row;
    }
}

// Fetch customers for listing
$customers = [];
$sql = "SELECT id, name, email, phone, gst_number FROM customers ORDER BY id DESC";
$result = $conn->query($sql);
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $customers[] = $row;
    }
}

// Fetch company info
$company = [];
$sql = "SELECT * FROM company_info LIMIT 1";
$result = $conn->query($sql);
if ($result && $result->num_rows > 0) {
    $company = $result->fetch_assoc();
}

?>

<h2 class="text-2xl font-bold mb-4">Manager Panel</h2>

<?php echo $message; ?>

<div class="mb-4">
    <div class="flex border-b">
        <button class="py-2 px-4 border-b-2 border-blue-500 text-blue-600" id="products-tab" data-bs-target="#products">Products</button>
        <button class="py-2 px-4 text-gray-600" id="customers-tab" data-bs-target="#customers">Customers</button>
        <button class="py-2 px-4 text-gray-600" id="settings-tab" data-bs-target="#settings">Settings</button>
    </div>
</div>

<div id="managerTabContent">
    <div id="products">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div class="bg-white shadow rounded p-4">
                <h3 class="text-lg font-semibold mb-3">Add Product</h3>
                <form method="post" action="save_product.php">
                    <div class="mb-3">
                        <label class="block text-sm font-medium mb-1">Product Name</label>
                        <input type="text" class="border rounded px-3 py-2 w-full" name="name" required>
                    </div>
                    <div class="mb-3">
                        <label class="block text-sm font-medium mb-1">Price</label>
                        <input type="number" step="0.01" min="0" class="border rounded px-3 py-2 w-full" name="price" required>
                    </div>
                    <div class="mb-3">
                        <label class="block text-sm font-medium mb-1">Stock</label>
                        <input type="number" min="0" class="border rounded px-3 py-2 w-full" name="stock" value="0" required>
                    </div>
                    <button type="submit" class="bg-blue-500 text-white rounded px-4 py-2">Add Product</button>
                </form>
            </div>

            <div class="bg-white shadow rounded p-4">
                <h3 class="text-lg font-semibold mb-3">Existing Products</h3>
                <?php if (empty($products)): ?>
                    <p>No products found.</p>
                <?php else: ?>
                    <table class="w-full table-auto">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="px-4 py-2 text-left">ID</th>
                                <th class="px-4 py-2 text-left">Name</th>
                                <th class="px-4 py-2 text-left">Price</th>
                                <th class="px-4 py-2 text-left">Stock</th>
                                <th class="px-4 py-2 text-left">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                        <?php foreach ($products as $p): ?>
                            <tr>
                                <td class="px-4 py-2"><?php echo $p['id']; ?></td>
                                <td class="px-4 py-2"><?php echo htmlspecialchars($p['name']); ?></td>
                                <td class="px-4 py-2"><?php echo number_format($p['price'],2); ?></td>
                                <td class="px-4 py-2"><?php echo $p['stock']; ?></td>
                                <td class="px-4 py-2">
                                    <form method="post" action="delete_product.php" onsubmit="return confirm('Delete this product?');" style="display:inline">
                                        <input type="hidden" name="id" value="<?php echo $p['id']; ?>">
                                        <button class="bg-red-500 text-white rounded px-2 py-1 text-sm">Delete</button>
                                    </form>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                        </tbody>
                    </table>
                <?php endif; ?>
            </div>
        </div>
    </div>

    <div id="customers" class="hidden">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div class="bg-white shadow rounded p-4">
                <h3 class="text-lg font-semibold mb-3">Add Customer</h3>
                <form method="post" action="save_customer.php">
                    <div class="mb-3">
                        <label class="block text-sm font-medium mb-1">Customer Name</label>
                        <input type="text" class="border rounded px-3 py-2 w-full" name="name" required>
                    </div>
                    <div class="mb-3">
                        <label class="block text-sm font-medium mb-1">Email</label>
                        <input type="email" class="border rounded px-3 py-2 w-full" name="email">
                    </div>
                    <div class="mb-3">
                        <label class="block text-sm font-medium mb-1">Address</label>
                        <textarea class="border rounded px-3 py-2 w-full" name="address" rows="3"></textarea>
                    </div>
                    <div class="mb-3">
                        <label class="block text-sm font-medium mb-1">Phone</label>
                        <input type="text" class="border rounded px-3 py-2 w-full" name="phone">
                    </div>
                    <div class="mb-3">
                        <label class="block text-sm font-medium mb-1">GST Number</label>
                        <input type="text" class="border rounded px-3 py-2 w-full" name="gst_number" maxlength="15">
                    </div>
                    <button type="submit" class="bg-blue-500 text-white rounded px-4 py-2">Add Customer</button>
                </form>
            </div>

            <div class="bg-white shadow rounded p-4">
                <h3 class="text-lg font-semibold mb-3">Existing Customers</h3>
                <?php if (empty($customers)): ?>
                    <p>No customers found.</p>
                <?php else: ?>
                    <table class="w-full table-auto">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="px-4 py-2 text-left">ID</th>
                                <th class="px-4 py-2 text-left">Name</th>
                                <th class="px-4 py-2 text-left">Email</th>
                                <th class="px-4 py-2 text-left">Phone</th>
                                <th class="px-4 py-2 text-left">GST Number</th>
                                <th class="px-4 py-2 text-left">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                        <?php foreach ($customers as $c): ?>
                            <tr>
                                <td class="px-4 py-2"><?php echo $c['id']; ?></td>
                                <td class="px-4 py-2"><?php echo htmlspecialchars($c['name']); ?></td>
                                <td class="px-4 py-2"><?php echo htmlspecialchars($c['email']); ?></td>
                                <td class="px-4 py-2"><?php echo htmlspecialchars($c['phone']); ?></td>
                                <td class="px-4 py-2"><?php echo htmlspecialchars($c['gst_number']); ?></td>
                                <td class="px-4 py-2">
                                    <form method="post" action="delete_customer.php" onsubmit="return confirm('Delete this customer?');" style="display:inline">
                                        <input type="hidden" name="id" value="<?php echo $c['id']; ?>">
                                        <button class="bg-red-500 text-white rounded px-2 py-1 text-sm">Delete</button>
                                    </form>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                        </tbody>
                    </table>
                <?php endif; ?>
            </div>
        </div>
    </div>

    <div id="settings" class="hidden">
        <div class="bg-white shadow rounded p-4">
            <h3 class="text-lg font-semibold mb-4">Company Information</h3>
            <form method="post" action="save_company.php" enctype="multipart/form-data">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <label class="block text-sm font-medium mb-1">Company Name</label>
                        <input type="text" name="name" value="<?php echo htmlspecialchars($company['name'] ?? ''); ?>" class="border border-gray-300 rounded px-3 py-2 w-full" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Email</label>
                        <input type="email" name="email" value="<?php echo htmlspecialchars($company['email'] ?? ''); ?>" class="border border-gray-300 rounded px-3 py-2 w-full">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Phone</label>
                        <input type="text" name="phone" value="<?php echo htmlspecialchars($company['phone'] ?? ''); ?>" class="border border-gray-300 rounded px-3 py-2 w-full">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">GST Number</label>
                        <input type="text" name="gst_number" value="<?php echo htmlspecialchars($company['gst_number'] ?? ''); ?>" class="border border-gray-300 rounded px-3 py-2 w-full" maxlength="15">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Bank Name</label>
                        <input type="text" name="bank_name" value="<?php echo htmlspecialchars($company['bank_name'] ?? ''); ?>" class="border border-gray-300 rounded px-3 py-2 w-full">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Account Number</label>
                        <input type="text" name="account_no" value="<?php echo htmlspecialchars($company['account_no'] ?? ''); ?>" class="border border-gray-300 rounded px-3 py-2 w-full">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">IFSC Code</label>
                        <input type="text" name="ifsc_code" value="<?php echo htmlspecialchars($company['ifsc_code'] ?? ''); ?>" class="border border-gray-300 rounded px-3 py-2 w-full" maxlength="11">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Logo</label>
                        <input type="file" name="logo" accept="image/*" class="border border-gray-300 rounded px-3 py-2 w-full">
                        <?php if (!empty($company['logo_path'])): ?>
                        <img src="<?php echo htmlspecialchars($company['logo_path']); ?>" alt="Logo" class="mt-2 w-20 h-20 object-cover">
                        <?php endif; ?>
                    </div>
                </div>
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-1">Address</label>
                    <textarea name="address" rows="3" class="border border-gray-300 rounded px-3 py-2 w-full"><?php echo htmlspecialchars($company['address'] ?? ''); ?></textarea>
                </div>
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-1">Payment Terms</label>
                    <textarea name="payment_terms" rows="2" class="border border-gray-300 rounded px-3 py-2 w-full"><?php echo htmlspecialchars($company['payment_terms'] ?? ''); ?></textarea>
                </div>
                <button type="submit" class="bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600">Save Company Info</button>
            </form>
        </div>
    </div>
</div>

<?php
include_once 'includes/footer.php';
$conn->close();
?>
