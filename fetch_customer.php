<?php
include_once 'includes/db_connect.php';

if (!isset($_GET['id']) || !is_numeric($_GET['id'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid customer ID']);
    exit;
}

$id = (int)$_GET['id'];
$sql = "SELECT name, gst_number FROM customers WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param('i', $id);
$stmt->execute();
$result = $stmt->get_result();
if ($result->num_rows > 0) {
    $customer = $result->fetch_assoc();
    echo json_encode($customer);
} else {
    http_response_code(404);
    echo json_encode(['error' => 'Customer not found']);
}
$stmt->close();
$conn->close();
?>