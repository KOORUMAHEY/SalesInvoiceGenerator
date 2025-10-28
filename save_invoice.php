<?php
include_once 'includes/db_connect.php';

ini_set('display_errors', 1);
error_reporting(E_ALL);
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $customer_id = isset($_POST['customer_id']) ? (int)$_POST['customer_id'] : null;
    $customer_name = trim($_POST['customer_name']);
    $date = $_POST['date'];
    $due_date = isset($_POST['due_date']) && $_POST['due_date'] ? $_POST['due_date'] : null;
    $invoice_no = trim($_POST['invoice_no']);
    $tax_rate = (float)$_POST['tax_rate'];
    $discount = (float)$_POST['discount'];
    $notes = trim($_POST['notes']);
    $products = isset($_POST['products']) ? $_POST['products'] : [];

    // Validation
    if (empty($customer_name)) {
        $err = urlencode('Customer name is required.');
        header('Location: invoice.php?error=' . $err);
        exit;
    }
    if (empty($date)) {
        $err = urlencode('Date is required.');
        header('Location: invoice.php?error=' . $err);
        exit;
    }
    if (empty($products) || !is_array($products)) {
        $err = urlencode('At least one product is required.');
        header('Location: invoice.php?error=' . $err);
        exit;
    }

    // Calculate subtotal
    $subtotal = 0;
    foreach ($products as $product) {
        if (!isset($product['id']) || !isset($product['quantity']) || !isset($product['price']) || !isset($product['total'])) {
            $err = urlencode('Invalid product data.');
            header('Location: invoice.php?error=' . $err);
            exit;
        }
        $subtotal += (float)$product['total'];
    }

    // Calculate tax and total
    $tax_amount = $subtotal * ($tax_rate / 100);
    $total_amount = $subtotal + $tax_amount - $discount;

    // Insert invoice
    $stmt = $conn->prepare("INSERT INTO invoices (invoice_no, customer_id, customer_name, date, due_date, total_amount, tax_rate, discount, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'unpaid', ?)");
    $stmt->bind_param('sisssddds', $invoice_no, $customer_id, $customer_name, $date, $due_date, $total_amount, $tax_rate, $discount, $notes);
    if ($stmt->execute()) {
        $invoice_id = $conn->insert_id;

        // Insert invoice items
        $item_stmt = $conn->prepare("INSERT INTO invoice_items (invoice_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)");
        foreach ($products as $product) {
            $product_id = $product['id'];
            $quantity = $product['quantity'];
            $unit_price = $product['price'];
            $total_price = $product['total'];
            $item_stmt->bind_param('iiidd', $invoice_id, $product_id, $quantity, $unit_price, $total_price);
            if (!$item_stmt->execute()) {
                $err = urlencode('Failed to save invoice item: ' . $item_stmt->error);
                header('Location: invoice.php?error=' . $err);
                exit;
            }
        }
        $item_stmt->close();

        header('Location: view_invoice.php?id=' . $invoice_id . '&success=1');
        exit;
    } else {
        $err = urlencode('Failed to save invoice: ' . $stmt->error);
        header('Location: invoice.php?error=' . $err);
        exit;
    }
    $stmt->close();
}

$conn->close();