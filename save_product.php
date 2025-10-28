<?php
include_once 'includes/db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: manager.php');
    exit;
}

$name = isset($_POST['name']) ? trim($_POST['name']) : '';
$price = isset($_POST['price']) ? $_POST['price'] : '';
$stock = isset($_POST['stock']) ? $_POST['stock'] : 0;

// Basic validation
if ($name === '' || !is_numeric($price) || $price < 0 || !is_numeric($stock) || $stock < 0) {
    $err = urlencode('Invalid input. Please check fields.');
    header('Location: manager.php?error=' . $err);
    exit;
}

$price = number_format((float)$price, 2, '.', '');
$stock = (int)$stock;

$stmt = $conn->prepare("INSERT INTO products (name, price, stock) VALUES (?, ?, ?)");
if (!$stmt) {
    $err = urlencode('DB prepare failed');
    header('Location: manager.php?error=' . $err);
    exit;
}
$stmt->bind_param('sdi', $name, $price, $stock);
if ($stmt->execute()) {
    $stmt->close();
    $conn->close();
    header('Location: manager.php?success=1');
    exit;
} else {
    $err = urlencode('DB insert failed');
    $stmt->close();
    $conn->close();
    header('Location: manager.php?error=' . $err);
    exit;
}
