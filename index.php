<?php include 'includes/header.php'; ?>
<div class="max-w-6xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6">Welcome to Sales Invoice Management System</h1>
    <p class="text-lg text-gray-600 mb-8">Manage your sales invoices efficiently.</p>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white shadow rounded-lg p-6">
            <h5 class="text-xl font-semibold mb-2">Generate New Invoice</h5>
            <p class="text-gray-600 mb-4">Create a new sales invoice for customers.</p>
            <a href="invoice.php" class="bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 inline-block">Go to Invoice</a>
        </div>
        <div class="bg-white shadow rounded-lg p-6">
            <h5 class="text-xl font-semibold mb-2">View All Invoices</h5>
            <p class="text-gray-600 mb-4">View and manage all generated invoices.</p>
            <a href="view_invoices.php" class="bg-gray-500 text-white rounded px-4 py-2 hover:bg-gray-600 inline-block">View Invoices</a>
        </div>
    </div>
</div>
<?php include 'includes/footer.php'; ?>