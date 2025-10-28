<?php
include_once 'includes/db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: manager.php');
    exit;
}

$id = isset($_POST['id']) ? (int)$_POST['id'] : 0;
if ($id <= 0) {
    header('Location: manager.php?error=' . urlencode('Invalid product id'));
    exit;
}

$stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
if (!$stmt) {
    header('Location: manager.php?error=' . urlencode('DB prepare failed'));
    exit;
}
$stmt->bind_param('i', $id);
if ($stmt->execute()) {
    $stmt->close();
    $conn->close();
    header('Location: manager.php');
    exit;
} else {
    $stmt->close();
    $conn->close();
    header('Location: manager.php?error=' . urlencode('Failed to delete'));
    exit;
}
