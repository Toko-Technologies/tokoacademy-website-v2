<?php
/**
 * MSME application confirmation: email (ZeptoMail) or SMS (Termii).
 *
 * Called by /msme/apply/ after an application has gone into the Google Form.
 * First, the whole application is emailed to the Toko Academy team
 * ('team_email', tokoacademyinstitute@gmail.com by default). Then:
 * Every applicant gets both channels they gave us:
 *   - an email address -> one email through ZeptoMail, and
 *   - a phone number   -> one SMS through Termii.
 * "I do not have an email address" means SMS only.
 *
 * The message never states a date. It says the team will get back to people
 * who qualify, and links to the MSME page.
 *
 * KEYS ARE NOT IN THIS FILE OR THIS REPOSITORY. They are read from a PHP file
 * OUTSIDE the web root, by default /home/<account>/toko-notify-config.php
 * (one level above public_html). The template is
 * server/toko-notify-config.example.php in the repository. Environment
 * variables of the same names (upper case) also work. With no keys configured
 * this endpoint answers {"ok":true,"sent":false,"reason":"not_configured"}
 * and sends nothing, so the form is never affected.
 *
 * Abuse protection, because an open "send an SMS" URL costs real money:
 *   - POST + JSON only, small bodies, same-origin requests only.
 *   - Nigerian mobile numbers only; email validated.
 *   - The text is fixed. Only a first name, reduced to letters, is inserted.
 *   - No sending limits: every application gets a confirmation.
 *
 * Written for PHP 7.4 and later.
 */

declare(strict_types=1);

// Never print PHP notices into the JSON reply (or reveal server paths).
ini_set('display_errors', '0');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

/* ----------------------------------------------------------------------- */
/* Configuration                                                           */
/* ----------------------------------------------------------------------- */

function toko_config(): array
{
    $defaults = [
        // ZeptoMail (https://www.zoho.com/zeptomail/) - "Send Mail token"
        'zeptomail_token'      => '',
        'zeptomail_api_url'    => 'https://api.zeptomail.com/v1.1/email',
        'mail_from_address'    => 'noreply@tokoacademy.org',
        'mail_from_name'       => 'Toko Academy',
        'mail_reply_to'        => 'info@tokoacademy.org',
        // Every application, in full, is emailed here first.
        'team_email'           => 'tokoacademyinstitute@gmail.com',

        // Termii (https://termii.com) - API key and an approved Sender ID
        'termii_api_key'       => '',
        'termii_base_url'      => 'https://api.ng.termii.com',
        'termii_sender_id'     => 'TokoAcademy',
        // 'dnd' reaches numbers on Do-Not-Disturb (needs an approved sender ID);
        // 'generic' does not reach DND numbers.
        'termii_channel'       => 'dnd',

        // Links, and where the send log is kept
        'msme_url'             => 'https://tokoacademy.org/msme/',
        'allowed_origins'      => ['https://tokoacademy.org', 'https://www.tokoacademy.org'],
        'data_dir'             => '',
    ];

    $root = isset($_SERVER['DOCUMENT_ROOT']) ? rtrim((string) $_SERVER['DOCUMENT_ROOT'], '/\\') : __DIR__;
    $path = getenv('TOKO_NOTIFY_CONFIG') ?: dirname($root) . '/toko-notify-config.php';

    $file = [];
    if (is_file($path)) {
        $loaded = include $path;
        if (is_array($loaded)) {
            $file = $loaded;
        }
    }
    $cfg = array_merge($defaults, $file);

    foreach (array_keys($defaults) as $key) {
        $env = getenv(strtoupper($key));
        if ($env !== false && $env !== '' && !is_array($defaults[$key])) {
            $cfg[$key] = $env;
        }
    }
    if ($cfg['data_dir'] === '') {
        $cfg['data_dir'] = dirname($root) . '/toko-notify-data';
    }
    return $cfg;
}

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

/* ----------------------------------------------------------------------- */
/* Small helpers                                                           */
/* ----------------------------------------------------------------------- */

/** A writable directory for counters and the log, outside the web root when possible. */
function data_dir(array $cfg): string
{
    $dir = (string) $cfg['data_dir'];
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    if (!is_dir($dir) || !is_writable($dir)) {
        $dir = rtrim(sys_get_temp_dir(), '/\\') . '/toko-notify-data';
        if (!is_dir($dir)) {
            @mkdir($dir, 0700, true);
        }
    }
    return $dir;
}

function log_line(string $dir, string $line): void
{
    @file_put_contents($dir . '/notify.log', gmdate('c') . ' ' . $line . "\n", FILE_APPEND | LOCK_EX);
}

function mask(string $s): string
{
    if (strpos($s, '@') !== false) {
        [$u, $d] = explode('@', $s, 2);
        return substr($u, 0, 2) . '***@' . $d;
    }
    return substr($s, 0, 6) . '****' . substr($s, -2);
}

/** The first $n characters, never splitting a multi-byte character. */
function cut(string $s, int $n): string
{
    if (function_exists('mb_substr')) {
        return mb_substr($s, 0, $n, 'UTF-8');
    }
    $c = substr($s, 0, $n);
    return preg_match('//u', $c) ? $c : (preg_replace('/[\x80-\xFF]+$/', '', $c) ?? '');
}

/** "  amina  BELLO-musa " -> "Amina". Letters, apostrophes and hyphens only. */
function first_name(string $full): string
{
    $first = preg_split('/\s+/u', trim($full))[0] ?? '';
    $first = preg_replace("/[^\\p{L}'\\-]/u", '', $first) ?? '';
    if ($first === '') {
        return '';
    }
    if (!function_exists('mb_substr')) {
        // No mbstring on this host: plain ASCII handling is close enough for a greeting.
        return ucfirst(strtolower(substr($first, 0, 30)));
    }
    $first = mb_substr($first, 0, 30, 'UTF-8');
    return mb_strtoupper(mb_substr($first, 0, 1, 'UTF-8'), 'UTF-8') . mb_strtolower(mb_substr($first, 1, null, 'UTF-8'), 'UTF-8');
}

/** Any Nigerian mobile format -> 234XXXXXXXXXX, or '' if it is not one. */
function ng_phone(string $raw): string
{
    $p = preg_replace('/[\s\-().]/', '', $raw) ?? '';
    if (preg_match('/^\+?234([789][01]\d{8})$/', $p, $m) || preg_match('/^0([789][01]\d{8})$/', $p, $m)) {
        return '234' . $m[1];
    }
    return '';
}

/** POST JSON and return [httpStatus, decodedBody]. Works with or without the curl extension. */
function post_json(string $url, array $payload, array $headers): array
{
    $body = json_encode($payload);
    $headers = array_merge(['Content-Type: application/json', 'Accept: application/json'], $headers);

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $body,
            CURLOPT_HTTPHEADER     => $headers,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT        => 12,
        ]);
        $out = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        if (PHP_VERSION_ID < 80000) {
            curl_close($ch); // a no-op (and deprecated) from PHP 8
        }
        return [$status, is_string($out) ? json_decode($out, true) : null];
    }

    $ctx = stream_context_create(['http' => [
        'method'        => 'POST',
        'header'        => implode("\r\n", $headers),
        'content'       => $body,
        'timeout'       => 12,
        'ignore_errors' => true,
    ]]);
    $out = @file_get_contents($url, false, $ctx);
    $respHeaders = function_exists('http_get_last_response_headers')
        ? (http_get_last_response_headers() ?? [])
        : ($http_response_header ?? []);
    $status = 0;
    if (isset($respHeaders[0]) && preg_match('/\s(\d{3})\s?/', $respHeaders[0], $m)) {
        $status = (int) $m[1];
    }
    return [$status, is_string($out) ? json_decode($out, true) : null];
}

/* ----------------------------------------------------------------------- */
/* The messages - no dates, on purpose                                     */
/* ----------------------------------------------------------------------- */

function email_content(string $name, string $msmeUrl): array
{
    $hi = $name !== '' ? "Dear {$name}," : 'Hello,';
    $h = static function (string $s): string {
        return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
    };

    $subject = 'We have received your application - MSME Capacity Development Training';

    $text = "{$hi}\n\n"
        . "Thank you for applying for the free MSME Capacity Development Training by Toko Academy, "
        . "in partnership with GIZ under the SEPIN-SUSI Project.\n\n"
        . "Your application has been received. Our team will review every application, and if your business "
        . "qualifies we will get back to you by phone or email with the next steps.\n\n"
        . "In the meantime, see more about the programme and the other services we offer to businesses:\n"
        . "{$msmeUrl}\n\n"
        . "Questions? Call or WhatsApp +234 808 825 6055, or email info@tokoacademy.org.\n\n"
        . "Toko Academy\nSkills for Tomorrow";

    $html = '<!doctype html><html><body style="margin:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#1f2933">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f8;padding:24px 12px"><tr><td align="center">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">'
        . '<tr><td style="background:#2e7d32;padding:20px 28px;color:#ffffff;font-size:18px;font-weight:bold">Toko Academy</td></tr>'
        . '<tr><td style="padding:28px;font-size:15px;line-height:1.6">'
        . '<p style="margin:0 0 16px">' . $h($hi) . '</p>'
        . '<p style="margin:0 0 16px">Thank you for applying for the free <strong>MSME Capacity Development Training</strong> by Toko Academy, in partnership with GIZ under the SEPIN-SUSI Project.</p>'
        . '<p style="margin:0 0 16px">Your application has been received. Our team will review every application, and <strong>if your business qualifies, we will get back to you</strong> by phone or email with the next steps.</p>'
        . '<p style="margin:0 0 24px">In the meantime, see more about the programme and the other services we offer to businesses:</p>'
        . '<p style="margin:0 0 28px"><a href="' . $h($msmeUrl) . '" style="display:inline-block;background:#2e7d32;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:8px">See our MSME programmes</a></p>'
        . '<p style="margin:0;font-size:13px;color:#52606d">Questions? Call or WhatsApp +234 808 825 6055, or email <a href="mailto:info@tokoacademy.org" style="color:#2e7d32">info@tokoacademy.org</a>.</p>'
        . '</td></tr>'
        . '<tr><td style="padding:16px 28px;border-top:1px solid #e4e7eb;font-size:12px;color:#7b8794">Toko Academy &middot; Skills for Tomorrow &middot; Yola, Adamawa State</td></tr>'
        . '</table></td></tr></table></body></html>';

    return [$subject, $html, $text];
}

function sms_content(string $name, string $msmeUrl): string
{
    $link = preg_replace('#^https?://#', '', rtrim($msmeUrl, '/'));
    $hi = $name !== '' ? "Hi {$name}, " : 'Hello, ';
    // Kept to one SMS page (160 GSM characters) for normal-length names.
    $msg = "{$hi}thanks for applying for Toko Academy's free MSME training. If you qualify, we will contact you. More: {$link}";
    if (strlen($msg) > 160) {
        $msg = "Thanks for applying for Toko Academy's free MSME training. If you qualify, we will contact you. More: {$link}";
    }
    return $msg;
}

/* ----------------------------------------------------------------------- */
/* Senders                                                                 */
/* ----------------------------------------------------------------------- */

/** One email through ZeptoMail. */
function zepto_send(array $cfg, string $to, string $toName, string $subject, string $html, string $text, string $replyTo, string $replyName): bool
{
    $token = trim((string) $cfg['zeptomail_token']);
    if (stripos($token, 'Zoho-enczapikey') !== 0) {
        $token = 'Zoho-enczapikey ' . $token;
    }
    $payload = [
        'from'     => ['address' => $cfg['mail_from_address'], 'name' => $cfg['mail_from_name']],
        'to'       => [['email_address' => ['address' => $to, 'name' => $toName !== '' ? $toName : $to]]],
        'reply_to' => [['address' => $replyTo, 'name' => $replyName]],
        'subject'  => $subject,
        'htmlbody' => $html,
        'textbody' => $text,
    ];
    [$status] = post_json((string) $cfg['zeptomail_api_url'], $payload, ['Authorization: ' . $token]);
    return $status >= 200 && $status < 300;
}

function send_email(array $cfg, string $to, string $name): bool
{
    [$subject, $html, $text] = email_content($name, (string) $cfg['msme_url']);
    return zepto_send($cfg, $to, $name, $subject, $html, $text, (string) $cfg['mail_reply_to'], (string) $cfg['mail_from_name']);
}

/**
 * The whole application, as the applicant filled it in, for the Toko Academy
 * team. Replying to it goes to the applicant when they gave an email address.
 *
 * @param array<int, array{0: string, 1: string}> $details
 */
function send_team_copy(array $cfg, string $fullName, string $email, string $phone, array $details): bool
{
    $h = static function (string $s): string {
        return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
    };
    $who = $fullName !== '' ? $fullName : 'New applicant';
    $subject = 'New MSME application: ' . $who;
    $when = (new DateTime('now', new DateTimeZone('Africa/Lagos')))->format('j M Y, g:i a') . ' (Nigeria time)';

    $text = "New application for the MSME Capacity Development Training.\nReceived: {$when}\n\n";
    $rows = '';
    foreach ($details as [$q, $a]) {
        $text .= "{$q}\n" . ($a !== '' ? $a : '-') . "\n\n";
        $rows .= '<tr><td style="padding:10px 12px;border-bottom:1px solid #e4e7eb;vertical-align:top;width:45%;color:#52606d;font-size:13px">' . $h($q) . '</td>'
            . '<td style="padding:10px 12px;border-bottom:1px solid #e4e7eb;vertical-align:top;font-size:14px;white-space:pre-wrap">' . ($a !== '' ? $h($a) : '&ndash;') . '</td></tr>';
    }
    if ($details === []) {
        $text .= "Name: {$fullName}\nEmail: {$email}\nPhone: {$phone}\n";
        $rows = '<tr><td style="padding:10px 12px">Name</td><td style="padding:10px 12px">' . $h($fullName) . '</td></tr>'
            . '<tr><td style="padding:10px 12px">Email</td><td style="padding:10px 12px">' . $h($email) . '</td></tr>'
            . '<tr><td style="padding:10px 12px">Phone</td><td style="padding:10px 12px">' . $h($phone) . '</td></tr>';
    }
    $text .= "The same application is also in the Google Form responses.";

    $html = '<!doctype html><html><body style="margin:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#1f2933">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f8;padding:24px 12px"><tr><td align="center">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:720px;background:#ffffff;border-radius:12px;overflow:hidden">'
        . '<tr><td style="background:#2e7d32;padding:18px 24px;color:#ffffff;font-size:17px;font-weight:bold">New MSME application: ' . $h($who) . '</td></tr>'
        . '<tr><td style="padding:16px 24px 4px;font-size:13px;color:#52606d">Received ' . $h($when) . '</td></tr>'
        . '<tr><td style="padding:8px 12px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' . $rows . '</table></td></tr>'
        . '<tr><td style="padding:14px 24px;border-top:1px solid #e4e7eb;font-size:12px;color:#7b8794">The same application is also in the Google Form responses.</td></tr>'
        . '</table></td></tr></table></body></html>';

    $replyTo = $email !== '' ? $email : (string) $cfg['mail_reply_to'];
    $replyName = $email !== '' ? $who : (string) $cfg['mail_from_name'];
    return zepto_send($cfg, (string) $cfg['team_email'], 'Toko Academy', $subject, $html, $text, $replyTo, $replyName);
}

function send_sms(array $cfg, string $to, string $name): bool
{
    $payload = [
        'api_key' => $cfg['termii_api_key'],
        'to'      => $to,
        'from'    => $cfg['termii_sender_id'],
        'sms'     => sms_content($name, (string) $cfg['msme_url']),
        'type'    => 'plain',
        'channel' => $cfg['termii_channel'],
    ];
    [$status, $res] = post_json(rtrim((string) $cfg['termii_base_url'], '/') . '/api/sms/send', $payload, []);
    $ok = is_array($res) && (isset($res['message_id']) || (isset($res['code']) && strtolower((string) $res['code']) === 'ok'));
    return $status >= 200 && $status < 300 && $ok;
}

/* ----------------------------------------------------------------------- */
/* Request                                                                 */
/* ----------------------------------------------------------------------- */

/*
 * Applications are closed. While this is false the endpoint sends nothing and
 * answers 410 Gone to every request, before reading the body or the config,
 * so the URL cannot be used to send email or (paid) SMS. Keep it the same as
 * MSME_APPLICATIONS_OPEN in src/app/msme/config.ts.
 */
const MSME_APPLICATIONS_OPEN = false;

if (!MSME_APPLICATIONS_OPEN) {
    respond(410, ['ok' => false, 'error' => 'applications_closed']);
}

$cfg = toko_config();

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'error' => 'method_not_allowed']);
}

// Same-origin only: the browser always sends Origin on a POST from the page.
$origin = rtrim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''), '/');
$allowed = is_array($cfg['allowed_origins']) ? $cfg['allowed_origins'] : [$cfg['allowed_origins']];
if ($origin === '' || !in_array($origin, $allowed, true)) {
    respond(403, ['ok' => false, 'error' => 'forbidden']);
}

$raw = file_get_contents('php://input', false, null, 0, 65537);
$in = json_decode($raw ?: '', true);
if (!is_array($in) || strlen((string) $raw) > 65536) {
    respond(400, ['ok' => false, 'error' => 'bad_request']);
}

// Spam trap: the page never fills this.
if (!empty($in['website'])) {
    respond(200, ['ok' => true, 'sent' => false]);
}

$name = first_name(is_string($in['name'] ?? null) ? $in['name'] : '');
$emailRaw = is_string($in['email'] ?? null) ? trim($in['email']) : '';
$email = (strlen($emailRaw) <= 120 && filter_var($emailRaw, FILTER_VALIDATE_EMAIL)) ? strtolower($emailRaw) : '';
$phone = ng_phone(is_string($in['phone'] ?? null) ? $in['phone'] : '');

// The full name as typed, on one line, for the team's copy.
$fullName = is_string($in['name'] ?? null) ? $in['name'] : '';
$fullName = trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $fullName) ?? '');
$fullName = cut($fullName, 100);

// Every answer, as [question, answer] pairs. Anything else is ignored.
$details = [];
if (is_array($in['details'] ?? null)) {
    foreach (array_slice($in['details'], 0, 80) as $row) {
        if (is_array($row) && is_string($row[0] ?? null) && is_string($row[1] ?? null)) {
            $details[] = [cut($row[0], 300), cut($row[1], 2000)];
        }
    }
}

$hasEmail = trim((string) $cfg['zeptomail_token']) !== '';
$hasSms = trim((string) $cfg['termii_api_key']) !== '';
if (!$hasEmail && !$hasSms) {
    respond(200, ['ok' => true, 'sent' => false, 'reason' => 'not_configured']);
}

$dir = data_dir($cfg);
$channels = [];

// First, the whole application to the Toko Academy team.
if ($hasEmail && trim((string) $cfg['team_email']) !== '' && ($details !== [] || $fullName !== '')) {
    $ok = send_team_copy($cfg, $fullName, $email, $phone, $details);
    $channels['team'] = $ok ? 'sent' : 'failed';
    log_line($dir, 'team copy ' . ($ok ? 'sent' : 'FAILED'));
}

if ($email === '' && $phone === '') {
    respond(200, ['ok' => true, 'sent' => in_array('sent', $channels, true), 'channels' => $channels, 'reason' => 'no_valid_contact']);
}

// Then the applicant: an email when they gave an address, and an SMS when
// they gave a phone number. No sending limits.

if ($email !== '' && $hasEmail) {
    $ok = send_email($cfg, $email, $name);
    $channels['email'] = $ok ? 'sent' : 'failed';
    log_line($dir, 'email ' . ($ok ? 'sent' : 'FAILED') . ' ' . mask($email));
}

if ($phone !== '' && $hasSms) {
    $ok = send_sms($cfg, $phone, $name);
    $channels['sms'] = $ok ? 'sent' : 'failed';
    log_line($dir, 'sms ' . ($ok ? 'sent' : 'FAILED') . ' ' . mask($phone));
}

respond(200, ['ok' => true, 'sent' => in_array('sent', $channels, true), 'channels' => $channels]);
