<?php
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// Gmail Configuration
$gmailAddress = 'skyser.xt@gmail.com';
$gmailAppPassword = 'mxeo mbob rqry nbkg';
$receivingEmail = 'skyser.xt@gmail.com';

// Send JSON Response
function sendResponse(int $status, bool $success, string $message): void
{
    http_response_code($status);

    echo json_encode([
        'success' => $success,
        'message' => $message
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Prevent Customer Text From Being Interpreted As HTML
function escapeHtml(string $value): string
{
    return htmlspecialchars(
        $value,
        ENT_QUOTES | ENT_SUBSTITUTE,
        'UTF-8'
    );
}

// Only Allow POST Requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(405, false, 'Method not allowed.');
}

// Check Gmail Configuration
if (
    !filter_var($gmailAddress, FILTER_VALIDATE_EMAIL) ||
    !filter_var($receivingEmail, FILTER_VALIDATE_EMAIL) ||
    $gmailAppPassword === '' ||
    $gmailAppPassword === 'YOUR_NEW_GMAIL_APP_PASSWORD'
) {
    sendResponse(500, false, 'Gmail is not configured yet. Please check your email settings.');
}

// Spam Protection
if (!empty($_POST['_honey'])) {
    sendResponse(200, true, 'Message received.');
}

// Get Form Data
$name = $_POST['name'] ?? '';
$email = $_POST['email'] ?? '';
$subject = $_POST['subject'] ?? '';
$message = $_POST['details'] ?? '';

// Validate Data Types
foreach ([$name, $email, $subject, $message] as $value) {
    if (!is_string($value)) {
        sendResponse(400, false, 'Invalid form information.');
    }
}

// Remove Extra Spaces
$name = trim($name);
$email = trim($email);
$subject = trim($subject);
$message = trim($message);

// Check Required Fields
if ($name === '' || $email === '' || $subject === '' || $message === '') {
    sendResponse(400, false, 'Please complete all required fields.');
}

// Validate Email Address
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendResponse(400, false, 'Please enter a valid email address.');
}

// Validate Character Limits
if (
    mb_strlen($name) > 140 ||
    mb_strlen($email) > 120 ||
    mb_strlen($subject) > 140 ||
    mb_strlen($message) > 2000
) {
    sendResponse(400, false, 'One or more fields exceed the allowed character limit.');
}

// Prevent Email Header Injection
if (
    preg_match('/[\r\n]/', $name) ||
    preg_match('/[\r\n]/', $email) ||
    preg_match('/[\r\n]/', $subject)
) {
    sendResponse(400, false, 'Invalid characters detected.');
}

// Check PHPMailer Installation
if (!is_file(__DIR__ . '/vendor/autoload.php')) {
    sendResponse(500, false, 'PHPMailer is not installed. Run composer install.');
}

require __DIR__ . '/vendor/autoload.php';

// Safe HTML Values
$nameHtml = escapeHtml($name);
$emailHtml = escapeHtml($email);
$subjectHtml = escapeHtml($subject);
$messageHtml = nl2br(escapeHtml($message), false);
$emailLink = escapeHtml('mailto:' . $email);
$replyLink = escapeHtml(
    'mailto:' . $email . '?subject=' . rawurlencode('Re: ' . $subject)
);

// Philippine Date and Time
$now = new DateTimeImmutable('now', new DateTimeZone('Asia/Manila'));
$receivedAt = escapeHtml($now->format('F j, Y \a\t g:i A') . ' PHT');

// Professional Email Template - No Logo or Attachments
$htmlBody = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>New Customer Inquiry</title>
    <style>
        @media only screen and (max-width: 600px) {
            .email-pad { padding-left: 22px !important; padding-right: 22px !important; }
            .email-heading { font-size: 23px !important; }
            .outer-pad { padding: 12px 8px !important; }
        }
    </style>
</head>
<body style="margin:0;padding:0;background-color:#f2f5f9;font-family:Arial,Helvetica,sans-serif;color:#243247;">

<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;">
    New customer inquiry from {$nameHtml} — {$subjectHtml}
</div>

<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"
       style="width:100%;border-collapse:collapse;background-color:#f2f5f9;">
    <tr>
        <td class="outer-pad" align="center" style="padding:30px 12px;">

            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="620"
                   style="width:100%;max-width:620px;border:1px solid #e0e7f0;border-collapse:separate;border-spacing:0;background-color:#ffffff;border-radius:9px;overflow:hidden;">

                <tr>
                    <td style="height:5px;line-height:5px;font-size:0;background-color:#174876;">&nbsp;</td>
                </tr>

                <!-- Company Name -->
                <tr>
                    <td class="email-pad" style="padding:27px 36px 23px;border-bottom:1px solid #e8edf3;">
                        <p style="margin:0;color:#163e69;font-size:20px;line-height:1.3;font-weight:700;">
                            Sonia Yu Enterprises
                        </p>
                        <p style="margin:6px 0 0;color:#78879b;font-size:12px;line-height:1.5;letter-spacing:0.3px;">
                            Service with Care &nbsp;|&nbsp; Website Contact Form
                        </p>
                    </td>
                </tr>

                <!-- Inquiry Introduction -->
                <tr>
                    <td class="email-pad" style="padding:29px 36px 23px;">
                        <p style="margin:0 0 9px;color:#26639c;font-size:11px;line-height:1.5;font-weight:700;letter-spacing:1.5px;">
                            NEW CUSTOMER INQUIRY
                        </p>
                        <h1 class="email-heading" style="margin:0 0 11px;color:#172e49;font-size:26px;line-height:1.3;font-weight:700;">
                            A new message has arrived
                        </h1>
                        <p style="margin:0;color:#657387;font-size:14px;line-height:1.75;">
                            A customer submitted an inquiry through your website. Review their details and message below.
                        </p>
                    </td>
                </tr>

                <!-- Date -->
                <tr>
                    <td class="email-pad" style="padding:0 36px 30px;">
                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"
                               style="width:100%;border-collapse:collapse;background-color:#f6f8fb;">
                            <tr>
                                <td style="padding:13px 16px;border:1px solid #e7ebf1;color:#617084;font-size:13px;line-height:1.6;">
                                    <strong style="color:#344c66;">Received:</strong> {$receivedAt}
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>

                <!-- Customer Details -->
                <tr>
                    <td class="email-pad" style="padding:0 36px 29px;">
                        <h2 style="margin:0 0 13px;font-size:17px;line-height:1.45;color:#193c62;font-weight:700;">
                            Customer Information
                        </h2>
                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"
                               style="width:100%;border-collapse:collapse;">
                            <tr>
                                <td width="30%" valign="top" style="width:30%;padding:13px 8px 13px 0;border-bottom:1px solid #e9edf2;color:#798699;font-size:13px;line-height:1.6;">Full Name</td>
                                <td width="70%" valign="top" style="width:70%;padding:13px 0;border-bottom:1px solid #e9edf2;color:#243247;font-size:14px;line-height:1.6;font-weight:600;overflow-wrap:anywhere;word-break:break-word;">{$nameHtml}</td>
                            </tr>
                            <tr>
                                <td valign="top" style="padding:13px 8px 13px 0;border-bottom:1px solid #e9edf2;color:#798699;font-size:13px;line-height:1.6;">Email Address</td>
                                <td valign="top" style="padding:13px 0;border-bottom:1px solid #e9edf2;font-size:14px;line-height:1.6;overflow-wrap:anywhere;word-break:break-word;">
                                    <a href="{$emailLink}" style="color:#1761a6;text-decoration:none;font-weight:600;">{$emailHtml}</a>
                                </td>
                            </tr>
                            <tr>
                                <td valign="top" style="padding:13px 8px 13px 0;color:#798699;font-size:13px;line-height:1.6;">Subject</td>
                                <td valign="top" style="padding:13px 0;color:#243247;font-size:14px;line-height:1.6;font-weight:600;overflow-wrap:anywhere;word-break:break-word;">{$subjectHtml}</td>
                            </tr>
                        </table>
                    </td>
                </tr>

                <!-- Customer Message -->
                <tr>
                    <td class="email-pad" style="padding:0 36px 30px;">
                        <h2 style="margin:0 0 13px;font-size:17px;line-height:1.45;color:#193c62;font-weight:700;">
                            Customer Message
                        </h2>
                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"
                               style="width:100%;border-collapse:collapse;background-color:#f7f9fc;">
                            <tr>
                                <td style="padding:19px 20px;border:1px solid #e5ebf2;border-left:3px solid #2b6eaa;color:#344458;font-size:14px;line-height:1.8;overflow-wrap:anywhere;word-break:break-word;">
                                    {$messageHtml}
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>

                <!-- Reply Action -->
                <tr>
                    <td class="email-pad" style="padding:0 36px 35px;">
                        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                            <tr>
                                <td align="center" bgcolor="#174876" style="border-radius:5px;">
                                    <a href="{$replyLink}" style="display:inline-block;padding:13px 23px;border-radius:5px;background-color:#174876;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;line-height:1.5;">
                                        Reply to Customer &rarr;
                                    </a>
                                </td>
                            </tr>
                        </table>
                        <p style="margin:13px 0 0;color:#8290a1;font-size:12px;line-height:1.6;">
                            You can also use Gmail's Reply option to respond directly.
                        </p>
                    </td>
                </tr>

                <!-- Footer -->
                <tr>
                    <td class="email-pad" style="padding:19px 36px;background-color:#f8fafc;border-top:1px solid #e9edf2;">
                        <p style="margin:0;color:#315172;font-size:12px;line-height:1.5;font-weight:700;">Sonia Yu Enterprises</p>
                        <p style="margin:5px 0 0;color:#8793a3;font-size:11px;line-height:1.6;">
                            Automated website inquiry notification.
                        </p>
                    </td>
                </tr>

            </table>
        </td>
    </tr>
</table>
</body>
</html>
HTML;

// Plain Text Fallback
$plainBody =
    "SONIA YU ENTERPRISES\n" .
    "NEW CUSTOMER INQUIRY\n\n" .
    "Received: " . $now->format('F j, Y \a\t g:i A') . " PHT\n\n" .
    "CUSTOMER INFORMATION\n" .
    "Full Name: {$name}\n" .
    "Email Address: {$email}\n" .
    "Subject: {$subject}\n\n" .
    "CUSTOMER MESSAGE\n{$message}\n\n" .
    "Sent from the Sonia Yu Enterprises website.";

// Send Email Through Gmail SMTP
$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;
    $mail->Username = $gmailAddress;
    $mail->Password = preg_replace('/\s+/', '', $gmailAppPassword);
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;
    $mail->CharSet = 'UTF-8';
    $mail->Encoding = 'base64';
    $mail->Timeout = 20;

    $mail->setFrom($gmailAddress, 'Sonia Yu Enterprises');
    $mail->addAddress($receivingEmail, 'Sonia Yu Enterprises');
    $mail->addReplyTo($email, $name);

    // No Logo, Attachments, Or Embedded Images
    $mail->isHTML(true);
    $mail->Subject = 'Website Inquiry: ' . $subject;
    $mail->Body = $htmlBody;
    $mail->AltBody = $plainBody;

    $mail->send();
    sendResponse(200, true, 'Your message has been sent successfully!');

} catch (\Throwable $e) {
    error_log('PHPMailer Error: ' . $e->getMessage());
    sendResponse(500, false, 'Unable to send your message. Please try again later.');
}
