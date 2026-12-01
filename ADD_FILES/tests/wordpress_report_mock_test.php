<?php
/* Isolated functional tests of the new WordPress reporting plugin.
 * These mocks exercise core behavior but are NOT a substitute for WordPress integration.
 */
error_reporting(E_ALL);
define('ABSPATH', __DIR__);
define('HOUR_IN_SECONDS', 3600);
$GLOBALS['transients'] = array();
$GLOBALS['sent'] = array();
function home_url() { return 'https://www.espash.ir'; }
function site_url() { return 'https://www.espash.ir'; }
function wp_parse_url($url, $component=-1) { return parse_url($url, $component); }
function sanitize_text_field($s) { return trim(strip_tags(preg_replace('/[\x00-\x1F\x7F]/u', ' ', (string)$s))); }
function sanitize_textarea_field($s) { return trim(strip_tags((string)$s)); }
function is_email($s) { return filter_var($s, FILTER_VALIDATE_EMAIL) !== false; }
function wp_salt($type='auth') { return 'mock-salt'; }
function get_transient($key) { return $GLOBALS['transients'][$key] ?? false; }
function set_transient($key, $value, $expiry) { $GLOBALS['transients'][$key] = $value; return true; }
function get_option($key) { return $key === 'admin_email' ? 'reports@example.test' : null; }
function wp_mail($to,$subject,$body,$headers=[]) { $GLOBALS['sent'][] = array($to,$subject,$body,$headers); return true; }
function add_action($name,$callback) {}
function register_rest_route($namespace,$route,$args) {}
class WP_REST_Response { public function __construct(public $data, public $status=200) {} }
class WP_REST_Request {
  public function __construct(private $data) {}
  public function get_header($key) {return $key === 'content-type' ? 'application/json; charset=UTF-8' : '';}
  public function get_json_params() {return $this->data;}
  public function get_body() {return json_encode($this->data);}
}
require __DIR__ . '/../wordpress-plugin/raspehr-report/raspehr-report.php';
function check($cond,$description) { if (!$cond) {fwrite(STDERR, "FAIL $description\n"); exit(1);} echo "PASS $description\n"; }
$_SERVER['REMOTE_ADDR']='198.51.100.8';
$_SERVER['HTTP_ORIGIN']='https://new.espash.ir';
$base=['type'=>'bug','summary'=>'Map not loading', 'page'=>'/raspehr/index.html',
    'expected'=>'Map should load','actual'=>'Blank white page','steps'=>'Select light mode','notes'=>'', 'contactEmail'=>'','website'=>'','lang'=>'fa'];
$r=raspehr_report_post(new WP_REST_Request($base));
check($r->status===200 && $r->data['ok']===true && count($GLOBALS['sent'])===1, 'Valid bug creates one email and returns id');
$_SERVER['HTTP_ORIGIN']='https://malicious.example';
$r=raspehr_report_post(new WP_REST_Request($base));
check($r->status===403 && count($GLOBALS['sent'])===1, 'Foreign origin rejected');
$_SERVER['HTTP_ORIGIN']='https://www.espash.ir';
$bad=$base; $bad['page']='/raspehr?token=abcd';
check(raspehr_report_post(new WP_REST_Request($bad))->status===422, 'Query string rejected from page path');
$base['website']='spam-filler';
$r=raspehr_report_post(new WP_REST_Request($base));
check($r->status===200 && count($GLOBALS['sent'])===1, 'Honeypot silently prevents email');
$base['website']='';
$base['type']='data';
$base['record']='NASA';$base['field']='status';$base['currentValue']='old';$base['suggestedValue']='new';$base['sourceUrl']='javascript:alert(1)';
check(raspehr_report_post(new WP_REST_Request($base))->status===422,'Dangerous source URL rejected');
$base['sourceUrl']='https://example.org/source';
$r=raspehr_report_post(new WP_REST_Request($base));
check($r->status===200 && count($GLOBALS['sent'])===2, 'Valid source-based data correction creates email');
for ($i=0;$i<3;$i++) raspehr_report_post(new WP_REST_Request($base));
$r=raspehr_report_post(new WP_REST_Request($base));
check($r->status===429 && count($GLOBALS['sent'])===5, 'Rate limit after five attempts per IP');
check(raspehr_report_health(new WP_REST_Request([]))->status===200, 'Health probe works');
