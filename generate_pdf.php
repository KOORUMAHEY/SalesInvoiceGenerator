<?php
require_once 'lib/tcpdf/tcpdf.php';
include_once 'includes/db_connect.php';

if (!isset($_GET['id'])) {
    die('Invoice ID required');
}

$invoice_id = (int)$_GET['id'];

// Fetch invoice data
$stmt = $conn->prepare("SELECT i.*, c.name as customer_name, c.email, c.address, c.phone, c.gst_number FROM invoices i LEFT JOIN customers c ON i.customer_id = c.id WHERE i.invoice_id = ?");
$stmt->bind_param('i', $invoice_id);
$stmt->execute();
$result = $stmt->get_result();
$invoice = $result->fetch_assoc();
if (!$invoice) {
    die('Invoice not found');
}

// Fetch company info
$company_stmt = $conn->prepare("SELECT * FROM company_info LIMIT 1");
$company_stmt->execute();
$company_result = $company_stmt->get_result();
$company = $company_result->fetch_assoc();

// Fetch invoice items
$items_stmt = $conn->prepare("SELECT ii.*, p.name FROM invoice_items ii JOIN products p ON ii.product_id = p.id WHERE ii.invoice_id = ?");
$items_stmt->bind_param('i', $invoice_id);
$items_stmt->execute();
$items_result = $items_stmt->get_result();
$items = [];
while ($row = $items_result->fetch_assoc()) {
    $items[] = $row;
}

// Create PDF
$pdf = new TCPDF(PDF_PAGE_ORIENTATION, PDF_UNIT, PDF_PAGE_FORMAT, true, 'UTF-8', false);

// Set document information
$pdf->SetCreator(PDF_CREATOR);
$pdf->SetAuthor('Sales Invoice System');
$pdf->SetTitle('Invoice #' . $invoice['invoice_no']);
$pdf->SetSubject('Invoice');

// Set default header data
if ($company) {
    $header_text = $company['name'] ?? 'Company Name';
    if (!empty($company['gst_number'])) {
        $header_text .= "\nGST: " . $company['gst_number'];
    }
    $pdf->SetHeaderData($company['logo_path'] ?? '', 30, $header_text, $company['address'] ?? '' . "\n" . ($company['phone'] ?? '') . ' | ' . ($company['email'] ?? ''));
} else {
    $pdf->SetHeaderData('', 0, 'Sales Invoice System', 'Invoice #' . $invoice['invoice_no'] . ' - ' . $invoice['date']);
}

// Set header and footer fonts
$pdf->setHeaderFont(Array(PDF_FONT_NAME_MAIN, '', PDF_FONT_SIZE_MAIN));
$pdf->setFooterFont(Array(PDF_FONT_NAME_DATA, '', PDF_FONT_SIZE_DATA));

// Set default monospaced font
$pdf->SetDefaultMonospacedFont(PDF_FONT_MONOSPACED);

// Set margins
$pdf->SetMargins(PDF_MARGIN_LEFT, PDF_MARGIN_TOP, PDF_MARGIN_RIGHT);
$pdf->SetHeaderMargin(PDF_MARGIN_HEADER);
$pdf->SetFooterMargin(PDF_MARGIN_FOOTER);

// Set auto page breaks
$pdf->SetAutoPageBreak(TRUE, PDF_MARGIN_BOTTOM);

// Set image scale factor
$pdf->setImageScale(PDF_IMAGE_SCALE_RATIO);

// Add a page
$pdf->AddPage();

// Set font
$pdf->SetFont('helvetica', '', 12);

// Invoice header
$html = '<h1>Invoice #' . $invoice['invoice_no'] . '</h1>';
$html .= '<p><strong>Date:</strong> ' . $invoice['date'] . '</p>';
if ($invoice['due_date']) {
    $html .= '<p><strong>Due Date:</strong> ' . $invoice['due_date'] . '</p>';
}
$html .= '<p><strong>Status:</strong> ' . ucfirst($invoice['status']) . '</p>';
$html .= '<p><strong>Customer:</strong> ' . htmlspecialchars($invoice['customer_name']) . '</p>';
if ($invoice['email']) {
    $html .= '<p><strong>Email:</strong> ' . htmlspecialchars($invoice['email']) . '</p>';
}
if ($invoice['address']) {
    $html .= '<p><strong>Address:</strong> ' . nl2br(htmlspecialchars($invoice['address'])) . '</p>';
}
if ($invoice['phone']) {
    $html .= '<p><strong>Phone:</strong> ' . htmlspecialchars($invoice['phone']) . '</p>';
}
if ($invoice['gst_number']) {
    $html .= '<p><strong>GST Number:</strong> ' . htmlspecialchars($invoice['gst_number']) . '</p>';
}

// Items table
$html .= '<h3>Items</h3>';
$html .= '<table border="1" cellpadding="4">
    <tr>
        <th>Product</th>
        <th>Quantity</th>
        <th>Unit Price</th>
        <th>Total</th>
    </tr>';

$subtotal = 0;
foreach ($items as $item) {
    $html .= '<tr>
        <td>' . htmlspecialchars($item['name']) . '</td>
        <td>' . $item['quantity'] . '</td>
        <td>$' . number_format($item['unit_price'], 2) . '</td>
        <td>$' . number_format($item['total_price'], 2) . '</td>
    </tr>';
    $subtotal += $item['total_price'];
}

$tax_amount = $subtotal * ($invoice['tax_rate'] / 100);
$discount = $invoice['discount'];
$total = $subtotal + $tax_amount - $discount;

$html .= '</table>';

$html .= '<p><strong>Subtotal:</strong> $' . number_format($subtotal, 2) . '</p>';
if ($invoice['tax_rate'] > 0) {
    $cgst = $tax_amount / 2;
    $sgst = $tax_amount / 2;
    $html .= '<p><strong>CGST (' . ($invoice['tax_rate']/2) . '%):</strong> $' . number_format($cgst, 2) . '</p>';
    $html .= '<p><strong>SGST (' . ($invoice['tax_rate']/2) . '%):</strong> $' . number_format($sgst, 2) . '</p>';
}
if ($discount > 0) {
    $html .= '<p><strong>Discount:</strong> $' . number_format($discount, 2) . '</p>';
}
$html .= '<p><strong>Total:</strong> $' . number_format($total, 2) . '</p>';

if ($invoice['notes']) {
    $html .= '<h3>Notes</h3><p>' . nl2br(htmlspecialchars($invoice['notes'])) . '</p>';
}

if ($company && $company['payment_terms']) {
    $html .= '<h3>Payment Terms</h3><p>' . nl2br(htmlspecialchars($company['payment_terms'])) . '</p>';
}

if ($company && ($company['bank_name'] || $company['account_no'])) {
    $html .= '<h3>Bank Details</h3>';
    if ($company['bank_name']) {
        $html .= '<p><strong>Bank Name:</strong> ' . htmlspecialchars($company['bank_name']) . '</p>';
    }
    if ($company['account_no']) {
        $html .= '<p><strong>Account Number:</strong> ' . htmlspecialchars($company['account_no']) . '</p>';
    }
    if ($company['ifsc_code']) {
        $html .= '<p><strong>IFSC Code:</strong> ' . htmlspecialchars($company['ifsc_code']) . '</p>';
    }
}

// Output the HTML content
$pdf->writeHTML($html, true, false, true, false, '');

// Close and output PDF document
$pdf->Output('invoice_' . $invoice['invoice_no'] . '.pdf', 'I');

$stmt->close();
$company_stmt->close();
$items_stmt->close();
$conn->close();
?>