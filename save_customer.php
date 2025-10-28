<?php
include_once 'includes/db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: manager.php');
    exit;
}

$name = isset($_POST['name']) ? trim($_POST['name']) : '';
$email = isset($_POST['email']) ? trim($_POST['email']) : '';
$address = isset($_POST['address']) ? trim($_POST['address']) : '';
$phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
$gst_number = isset($_POST['gst_number']) ? trim($_POST['gst_number']) : '';

// Basic validation
if ($name === '') {
    $error = 'Customer name is required.';
    if (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) == 'xmlhttprequest') {
        echo json_encode(['error' => $error]);
        exit;
    } else {
        header('Location: manager.php?error=' . urlencode($error));
        exit;
    }
}

$stmt = $conn->prepare("INSERT INTO customers (name, email, address, phone, gst_number) VALUES (?, ?, ?, ?, ?)");
if (!$stmt) {
    $error = 'DB prepare failed';
    if (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) == 'xmlhttprequest') {
        echo json_encode(['error' => $error]);
        exit;
    } else {
        header('Location: manager.php?error=' . urlencode($error));
        exit;
    }
}
$stmt->bind_param('sssss', $name, $email, $address, $phone, $gst_number);
if ($stmt->execute()) {
    $new_id = $conn->insert_id;
    $stmt->close();
    $conn->close();
    if (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) == 'xmlhttprequest') {
        echo json_encode(['success' => true, 'id' => $new_id]);
        exit;
    } else {
        header('Location: manager.php?success=2');
        exit;
    }
} else {
    $error = 'DB insert failed';
    if (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) == 'xmlhttprequest') {
        echo json_encode(['error' => $error]);
        exit;
    } else {
        header('Location: manager.php?error=' . urlencode($error));
        exit;
    }
}
?>