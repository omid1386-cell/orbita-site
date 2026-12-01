<?php
/**
 * Plugin Name: RASPEHR Report API
 * Description: Same-host public reporting endpoint for the RASPEHR map; replaces the Render Node report service.
 * Version: 1.0.0
 * Requires PHP: 7.4
 * Author: Espash / RASPEHR
 */
if (!defined('ABSPATH')) { exit; }

function raspehr_report_allowed_origins() {
    $base = array(
        home_url(), site_url(),
        'https://new.espash.ir', 'https://www.new.espash.ir',
        'https://espash.ir', 'https://www.espash.ir',
    );
    if (defined('RASPEHR_REPORT_ALLOWED_ORIGINS')) {
        $base = array_merge($base, array_map('trim', explode(',', RASPEHR_REPORT_ALLOWED_ORIGINS)));
    }
    $result = array();
    foreach ($base as $value) {
        $parts = wp_parse_url($value);
        if (!is_array($parts) || !isset($parts['scheme'], $parts['host'])) { continue; }
        if ($parts['scheme'] !== 'https' && $parts['scheme'] !== 'http') { continue; }
        $normalized = strtolower($parts['scheme'] . '://' . $parts['host']);
        if (isset($parts['port'])) { $normalized .= ':' . (int)$parts['port']; }
        $result[$normalized] = true;
    }
    return array_keys($result);
}
function raspehr_report_origin_ok() {
    $origin = isset($_SERVER['HTTP_ORIGIN']) ? trim((string)$_SERVER['HTTP_ORIGIN']) : '';
    if ($origin === '') { return false; } // deny anonymous cross-site and non-browser posting by default
    return in_array(strtolower(rtrim($origin, '/')), raspehr_report_allowed_origins(), true);
}
function raspehr_report_error($code, $status) {
    return new WP_REST_Response(array('ok' => false, 'error' => $code), $status);
}
function raspehr_report_field($data, $key, $max, $min = 0, $multiline = false) {
    if (!array_key_exists($key, $data) || !is_string($data[$key])) { return null; }
    $value = $multiline ? sanitize_textarea_field($data[$key]) : sanitize_text_field($data[$key]);
    $value = trim($value);
    $len = function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
    if ($len < $min || $len > $max) { return null; }
    return $value;
}
function raspehr_report_post(WP_REST_Request $request) {
    if (!raspehr_report_origin_ok()) { return raspehr_report_error('origin_not_allowed', 403); }
    if (strpos(strtolower((string)$request->get_header('content-type')), 'application/json') !== 0) {
        return raspehr_report_error('content_type_required', 415);
    }
    if (strlen($request->get_body()) > 16384) { return raspehr_report_error('body_too_large', 413); }
    $payload = $request->get_json_params();
    if (!is_array($payload) || array_keys($payload) === range(0, count($payload) - 1)) {
        return raspehr_report_error('invalid_report', 422);
    }
    // Honeypot never appears to legitimate users.
    if (!empty($payload['website'])) { return new WP_REST_Response(array('ok' => true, 'id' => 'RSP-RECEIVED'), 200); }
    $type = isset($payload['type']) ? $payload['type'] : null;
    if ($type !== 'bug' && $type !== 'data') { return raspehr_report_error('invalid_report', 422); }
    $fields = array(
        'summary' => array(120, 4, false), 'page' => array(256, 1, false),
        'notes' => array(2400, 0, true), 'contactEmail' => array(254, 0, false),
    );
    if ($type === 'bug') {
        $fields += array('expected' => array(1200, 3, true), 'actual' => array(1200, 3, true), 'steps' => array(2400, 3, true));
    } else {
        $fields += array('record' => array(180, 1, false), 'field' => array(140, 1, false),
            'currentValue' => array(1600, 1, true), 'suggestedValue' => array(1600, 1, true), 'sourceUrl' => array(800, 8, false));
    }
    // Both optional fields are truly optional; frontend serializes them as empty strings.
    if (!isset($payload['notes']) || $payload['notes'] === null) { $payload['notes'] = ''; }
    if (!isset($payload['contactEmail']) || $payload['contactEmail'] === null) { $payload['contactEmail'] = ''; }
    $data = array();
    foreach ($fields as $key => $spec) {
        $data[$key] = raspehr_report_field($payload, $key, $spec[0], $spec[1], $spec[2]);
        if ($data[$key] === null) { return raspehr_report_error('invalid_report', 422); }
    }
    if (!preg_match('~^/[^?#]*$~u', $data['page'])) { return raspehr_report_error('invalid_report', 422); }
    if ($data['contactEmail'] !== '' && !is_email($data['contactEmail'])) { return raspehr_report_error('invalid_report', 422); }
    if ($type === 'data') {
        $scheme = strtolower((string)wp_parse_url($data['sourceUrl'], PHP_URL_SCHEME));
        if (!in_array($scheme, array('https', 'http'), true) || !filter_var($data['sourceUrl'], FILTER_VALIDATE_URL)) {
            return raspehr_report_error('invalid_report', 422);
        }
    }
    $ip = isset($_SERVER['REMOTE_ADDR']) ? (string)$_SERVER['REMOTE_ADDR'] : 'unknown';
    $key = 'raspehr_rpt_' . hash_hmac('sha256', $ip, wp_salt('auth'));
    $count = (int)get_transient($key);
    if ($count >= 5) { return raspehr_report_error('rate_limited', 429); }
    // Rate-limit *attempts*, not only successful emails; avoid mail relay abuse.
    set_transient($key, $count + 1, HOUR_IN_SECONDS);

    $language = isset($payload['lang']) && in_array($payload['lang'], array('fa', 'en', 'ar'), true) ? $payload['lang'] : 'fa';
    $id = 'RSP-' . strtoupper(bin2hex(random_bytes(5)));
    $lines = array('RASPEHR / Espash', 'Tracking ID: ' . $id, 'Language: ' . $language,
        'Type: ' . $type, 'Manual review required; data not changed automatically.', '');
    foreach ($data as $field => $value) { $lines[] = $field . ': ' . $value; }
    $recipient = defined('RASPEHR_REPORT_TO') ? RASPEHR_REPORT_TO : get_option('admin_email');
    if (!is_email($recipient)) { return raspehr_report_error('not_configured', 503); }
    $subject = '[RASPEHR ' . $id . '] ' . ($type === 'bug' ? 'Technical report' : 'Data correction');
    $sent = wp_mail($recipient, $subject, implode("\n", $lines), array('Content-Type: text/plain; charset=UTF-8'));
    if (!$sent) { return raspehr_report_error('email_unavailable', 503); }
    return new WP_REST_Response(array('ok' => true, 'id' => $id), 200);
}
function raspehr_report_health(WP_REST_Request $request) {
    return new WP_REST_Response(array('ok' => true, 'service' => 'raspehr-wordpress-report'), 200);
}
add_action('rest_api_init', function () {
    register_rest_route('raspehr/v1', '/report', array('methods' => 'POST', 'callback' => 'raspehr_report_post', 'permission_callback' => '__return_true'));
    register_rest_route('raspehr/v1', '/health', array('methods' => 'GET', 'callback' => 'raspehr_report_health', 'permission_callback' => '__return_true'));
});
