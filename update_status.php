<?php
include_once 'includes/db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.php');
    exit;
}

$invoice_id = isset($_POST['invoice_id']) ? (int)$_POST['invoice_id'] : 0;
$status = isset($_POST['status']) ? $_POST['status'] : '';

if (!$invoice_id || !in_array($status, ['paid', 'unpaid', 'overdue'])) {
    header('Location: index.php');
    exit;
}

$stmt = $conn->prepare("UPDATE invoices SET status = ? WHERE invoice_id = ?");
$stmt->bind_param('si', $status, $invoice_id);
if ($stmt->execute()) {
    header('Location: view_invoice.php?id=' . $invoice_id . '&success=2'); // success=2 for status update
} else {
    $err = urlencode('Failed to update status.');
    header('Location: view_invoice.php?id=' . $invoice_id . '&error=' . $err);
}

$stmt->close();
$conn->close();
?>