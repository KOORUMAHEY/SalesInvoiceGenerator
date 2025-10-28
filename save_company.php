<?php
include_once 'includes/db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: manager.php');
    exit;
}

$name = isset($_POST['name']) ? trim($_POST['name']) : '';
$email = isset($_POST['email']) ? trim($_POST['email']) : '';
$phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
$gst_number = isset($_POST['gst_number']) ? trim($_POST['gst_number']) : '';
$bank_name = isset($_POST['bank_name']) ? trim($_POST['bank_name']) : '';
$account_no = isset($_POST['account_no']) ? trim($_POST['account_no']) : '';
$ifsc_code = isset($_POST['ifsc_code']) ? trim($_POST['ifsc_code']) : '';
$address = isset($_POST['address']) ? trim($_POST['address']) : '';
$payment_terms = isset($_POST['payment_terms']) ? trim($_POST['payment_terms']) : '';

// Basic validation
if ($name === '') {
    $err = urlencode('Company name is required.');
    header('Location: manager.php?error=' . $err);
    exit;
}

// Handle logo upload
$logo_path = '';
if (isset($_FILES['logo']) && $_FILES['logo']['error'] === UPLOAD_ERR_OK) {
    $upload_dir = 'assets/images/';
    $file_name = basename($_FILES['logo']['name']);
    $file_path = $upload_dir . $file_name;
    $file_type = strtolower(pathinfo($file_path, PATHINFO_EXTENSION));
    
    // Check if image
    $allowed_types = ['jpg', 'jpeg', 'png', 'gif'];
    if (!in_array($file_type, $allowed_types)) {
        $err = urlencode('Only JPG, JPEG, PNG & GIF files are allowed.');
        header('Location: manager.php?error=' . $err);
        exit;
    }
    
    if (move_uploaded_file($_FILES['logo']['tmp_name'], $file_path)) {
        $logo_path = $file_path;
    } else {
        $err = urlencode('Failed to upload logo.');
        header('Location: manager.php?error=' . $err);
        exit;
    }
}

// Check if company info exists
$sql = "SELECT id FROM company_info LIMIT 1";
$result = $conn->query($sql);
if ($result && $result->num_rows > 0) {
    // Update
    $row = $result->fetch_assoc();
    $id = $row['id'];
    if ($logo_path) {
        $stmt = $conn->prepare("UPDATE company_info SET name=?, email=?, phone=?, gst_number=?, bank_name=?, account_no=?, ifsc_code=?, address=?, logo_path=?, payment_terms=? WHERE id=?");
        $stmt->bind_param('ssssssssssi', $name, $email, $phone, $gst_number, $bank_name, $account_no, $ifsc_code, $address, $logo_path, $payment_terms, $id);
    } else {
        $stmt = $conn->prepare("UPDATE company_info SET name=?, email=?, phone=?, gst_number=?, bank_name=?, account_no=?, ifsc_code=?, address=?, payment_terms=? WHERE id=?");
        $stmt->bind_param('sssssssssi', $name, $email, $phone, $gst_number, $bank_name, $account_no, $ifsc_code, $address, $payment_terms, $id);
    }
} else {
    // Insert
    if ($logo_path) {
        $stmt = $conn->prepare("INSERT INTO company_info (name, email, phone, gst_number, bank_name, account_no, ifsc_code, address, logo_path, payment_terms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param('ssssssssss', $name, $email, $phone, $gst_number, $bank_name, $account_no, $ifsc_code, $address, $logo_path, $payment_terms);
    } else {
        $stmt = $conn->prepare("INSERT INTO company_info (name, email, phone, gst_number, bank_name, account_no, ifsc_code, address, payment_terms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param('sssssssss', $name, $email, $phone, $gst_number, $bank_name, $account_no, $ifsc_code, $address, $payment_terms);
    }
}

if ($stmt->execute()) {
    $stmt->close();
    $conn->close();
    header('Location: manager.php?success=3'); // New success code for company
    exit;
} else {
    $err = urlencode('DB operation failed');
    $stmt->close();
    $conn->close();
    header('Location: manager.php?error=' . $err);
    exit;
}
?>