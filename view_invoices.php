<?php include_once 'includes/header.php'; ?>
<div class="max-w-6xl mx-auto p-6">
    <h2 class="text-2xl font-bold mb-6">All Invoices</h2>
    <table class="min-w-full divide-y divide-gray-200 border border-gray-300 rounded-lg overflow-hidden">
        <thead class="bg-gray-50">
            <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice No</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
            </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
            <?php
            include_once 'includes/db_connect.php';
            $sql = "SELECT invoice_id, invoice_no, customer_name, date, due_date, total_amount, status FROM invoices ORDER BY date DESC";
            $result = $conn->query($sql);
            if ($result->num_rows > 0) {
                while($row = $result->fetch_assoc()) {
                    $status_class = $row['status'] == 'paid' ? 'bg-green-100 text-green-800' : ($row['status'] == 'overdue' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800');
                    echo "<tr>";
                    echo "<td class='px-6 py-4 whitespace-nowrap'>" . htmlspecialchars($row["invoice_no"]) . "</td>";
                    echo "<td class='px-6 py-4 whitespace-nowrap'>" . htmlspecialchars($row["customer_name"]) . "</td>";
                    echo "<td class='px-6 py-4 whitespace-nowrap'>" . htmlspecialchars($row["date"]) . "</td>";
                    echo "<td class='px-6 py-4 whitespace-nowrap'>" . ($row["due_date"] ? htmlspecialchars($row["due_date"]) : '-') . "</td>";
                    echo "<td class='px-6 py-4 whitespace-nowrap'>$" . number_format($row["total_amount"], 2) . "</td>";
                    echo "<td class='px-6 py-4 whitespace-nowrap'><span class='inline-block px-2 py-1 text-xs font-semibold rounded $status_class'>" . ucfirst($row["status"]) . "</span></td>";
                    echo "<td class='px-6 py-4 whitespace-nowrap'><a href='view_invoice.php?id=" . $row["invoice_id"] . "' class='bg-blue-500 text-white rounded px-3 py-1 text-sm hover:bg-blue-600'>View</a></td>";
                    echo "</tr>";
                }
            } else {
                echo "<tr><td colspan='7' class='px-6 py-4 text-center text-gray-500'>No invoices found.</td></tr>";
            }
            $conn->close();
            ?>
        </tbody>
    </table>
</div>
<?php include_once 'includes/footer.php'; ?>