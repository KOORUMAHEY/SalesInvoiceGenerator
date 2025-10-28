<?php
// Reusable header/navbar
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sales Invoice System</title>
    <link rel="stylesheet" href="assets/css/style.css">
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <script src="assets/js/script.js"></script>
</head>
<body>
    <nav class="bg-blue-600 text-white p-4">
        <div class="container mx-auto flex justify-between items-center">
            <a class="text-xl font-bold" href="index.php">Sales Invoice System</a>
            <div class="space-x-4">
                <a class="hover:text-blue-200" href="index.php">Home</a>
                <a class="hover:text-blue-200" href="invoice.php">Generate Invoice</a>
                <a class="hover:text-blue-200" href="view_invoices.php">View Invoices</a>
                <a class="hover:text-blue-200" href="manager.php">Manager</a>
            </div>
        </div>
    </nav>
    <div class="container mx-auto mt-4">