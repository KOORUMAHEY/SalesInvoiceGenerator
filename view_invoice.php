<?php include_once 'includes/header.php'; ?>
<?php
$message = '';
if (isset($_GET['success']) && $_GET['success'] == '1') {
    $message = '<div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">Invoice saved successfully.</div>';
} elseif (isset($_GET['success']) && $_GET['success'] == '2') {
    $message = '<div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">Invoice status updated successfully.</div>';
} elseif (isset($_GET['error'])) {
    $message = '<div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">Error: ' . htmlspecialchars($_GET['error']) . '</div>';
}
echo $message;
?>
<?php
include_once 'includes/db_connect.php';
$invoice_id = (int)$_GET['id'];
$sql = "SELECT i.*, c.name as customer_name, c.email, c.address, c.phone, c.gst_number FROM invoices i LEFT JOIN customers c ON i.customer_id = c.id WHERE i.invoice_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param('i', $invoice_id);
$stmt->execute();
$result = $stmt->get_result();
$invoice = $result->fetch_assoc();

if (!$invoice) {
    echo '<div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">Invoice not found.</div>';
    include_once 'includes/footer.php';
    exit;
}

$sql_items = "SELECT ii.*, p.name FROM invoice_items ii JOIN products p ON ii.product_id = p.id WHERE ii.invoice_id = ?";
$items_stmt = $conn->prepare($sql_items);
$items_stmt->bind_param('i', $invoice_id);
$items_stmt->execute();
$result_items = $items_stmt->get_result();
?>
<div class="max-w-6xl mx-auto p-6">
    <h2 class="text-2xl font-bold mb-6">Invoice #<?php echo htmlspecialchars($invoice['invoice_no']); ?></h2>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
            <p class="mb-2"><strong>Customer:</strong> <?php echo htmlspecialchars($invoice['customer_name']); ?></p>
            <?php if ($invoice['email']): ?>
            <p class="mb-2"><strong>Email:</strong> <?php echo htmlspecialchars($invoice['email']); ?></p>
            <?php endif; ?>
            <?php if ($invoice['address']): ?>
            <p class="mb-2"><strong>Address:</strong> <?php echo nl2br(htmlspecialchars($invoice['address'])); ?></p>
            <?php endif; ?>
            <?php if ($invoice['phone']): ?>
            <p class="mb-2"><strong>Phone:</strong> <?php echo htmlspecialchars($invoice['phone']); ?></p>
            <?php endif; ?>
            <?php if ($invoice['gst_number']): ?>
            <p class="mb-2"><strong>GST Number:</strong> <?php echo htmlspecialchars($invoice['gst_number']); ?></p>
            <?php endif; ?>
        </div>
        <div>
            <p class="mb-2"><strong>Date:</strong> <?php echo htmlspecialchars($invoice['date']); ?></p>
            <?php if ($invoice['due_date']): ?>
            <p class="mb-2"><strong>Due Date:</strong> <?php echo htmlspecialchars($invoice['due_date']); ?></p>
            <?php endif; ?>
            <p class="mb-2"><strong>Status:</strong> <span class="inline-block px-2 py-1 text-xs font-semibold rounded <?php echo $invoice['status'] == 'paid' ? 'bg-green-100 text-green-800' : ($invoice['status'] == 'overdue' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'); ?>"><?php echo ucfirst($invoice['status']); ?></span></p>
        </div>
    </div>

    <table class="min-w-full divide-y divide-gray-200 border border-gray-300 rounded-lg overflow-hidden mb-6">
        <thead class="bg-gray-50">
            <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit Price</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
            </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
            <?php
            $subtotal = 0;
            while($item = $result_items->fetch_assoc()) {
                $subtotal += $item['total_price'];
            ?>
            <tr>
                <td class="px-6 py-4 whitespace-nowrap"><?php echo htmlspecialchars($item['name']); ?></td>
                <td class="px-6 py-4 whitespace-nowrap"><?php echo $item['quantity']; ?></td>
                <td class="px-6 py-4 whitespace-nowrap">$<?php echo number_format($item['unit_price'], 2); ?></td>
                <td class="px-6 py-4 whitespace-nowrap">$<?php echo number_format($item['total_price'], 2); ?></td>
            </tr>
            <?php } ?>
        </tbody>
    </table>

    <div class="flex justify-end mb-6">
        <div class="w-full md:w-1/2">
            <p class="mb-2"><strong>Subtotal:</strong> $<?php echo number_format($subtotal, 2); ?></p>
            <?php if ($invoice['tax_rate'] > 0): 
                $tax_amount = $subtotal * ($invoice['tax_rate'] / 100);
                $cgst = $tax_amount / 2;
                $sgst = $tax_amount / 2;
            ?>
            <p class="mb-2"><strong>CGST (<?php echo $invoice['tax_rate']/2; ?>%):</strong> $<?php echo number_format($cgst, 2); ?></p>
            <p class="mb-2"><strong>SGST (<?php echo $invoice['tax_rate']/2; ?>%):</strong> $<?php echo number_format($sgst, 2); ?></p>
            <?php endif; ?>
            <?php if ($invoice['discount'] > 0): ?>
            <p class="mb-2"><strong>Discount:</strong> $<?php echo number_format($invoice['discount'], 2); ?></p>
            <?php endif; ?>
            <h4 class="text-lg font-semibold"><strong>Total:</strong> $<?php echo number_format($invoice['total_amount'], 2); ?></h4>
        </div>
    </div>

    <?php if ($invoice['notes']): ?>
    <div class="mt-6">
        <h4 class="text-lg font-semibold mb-2">Notes</h4>
        <p><?php echo nl2br(htmlspecialchars($invoice['notes'])); ?></p>
    </div>
    <?php endif; ?>

    <div class="mt-6 flex space-x-4">
        <a href="generate_pdf.php?id=<?php echo $invoice_id; ?>" class="bg-green-500 text-white rounded px-4 py-2 hover:bg-green-600" target="_blank">Download PDF</a>
        <button onclick="window.print()" class="bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600">Print Invoice</button>
        <?php if ($invoice['status'] !== 'paid'): ?>
        <form method="post" action="update_status.php" style="display:inline">
            <input type="hidden" name="invoice_id" value="<?php echo $invoice_id; ?>">
            <input type="hidden" name="status" value="paid">
            <button type="submit" class="bg-purple-500 text-white rounded px-4 py-2 hover:bg-purple-600" onclick="return confirm('Mark this invoice as paid?')">Mark as Paid</button>
        </form>
        <?php endif; ?>
    </div>
</div>

<?php
$stmt->close();
$items_stmt->close();
$conn->close();
?>
<?php include_once 'includes/footer.php'; ?>