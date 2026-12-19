<?php
// CLI-only PHP alternative: direct validated LL2 refresh, or explicitly selected mirror.
// No browser requests or public HTTP endpoint.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
function fail($message) { fwrite(STDERR,$message.PHP_EOL); exit(2); }
function dt($value) {
    if (!is_string($value) || !preg_match('/T.*(?:Z|[+-]\d\d:\d\d)$/D',$value)) throw new RuntimeException('Invalid UTC timestamp');
    return (new DateTimeImmutable($value))->getTimestamp();
}
function validate_snapshot($doc,$now) {
    if (!is_array($doc) || ($doc['schema_version'] ?? null)!==1 ||
        ($doc['coverage_status'] ?? null)!=='complete_from_source_at_fetch_time' ||
        ($doc['horizon_days'] ?? null)!==120 || !is_array($doc['launches'] ?? null) ||
        count($doc['launches'])===0 || ($doc['count'] ?? null)!==count($doc['launches'])) throw new RuntimeException('Snapshot contract mismatch');
    $stamp=dt($doc['updated_utc'] ?? null); $start=dt($doc['window_start_utc'] ?? null);$end=dt($doc['window_end_utc_exclusive'] ?? null);
    if ($stamp>$now || $now-$stamp>86400 || $start!==$stamp || $end-$start!==120*86400) throw new RuntimeException('Stale or invalid source window');
    $floor=$start-($start%86400);$seen=[];$op=0;$opKnown=0;$site=0;$siteKnown=0;
    foreach($doc['launches'] as $row){
        if(!is_array($row) || !is_string($row['ll2_id'] ?? null) || $row['ll2_id']==='' || isset($seen[$row['ll2_id']]) || ($row['event_kind'] ?? null)!=='launch') throw new RuntimeException('Invalid launch id');
        $seen[$row['ll2_id']]=true;$date=dt($row['net'] ?? null);
        if($date<$floor || $date>=$end || ($date<$start && strtolower($row['net_precision'] ?? '')!=='day')) throw new RuntimeException('Launch outside source window');
        if(isset($row['operator_id'])){$op++;if(!empty($row['operator_country_code']))$opKnown++;}
        if(isset($row['pad_id'])){$site++;if(!empty($row['launch_country_code']))$siteKnown++;}
    }
    if(($op && $opKnown/$op<0.85) || ($site && $siteKnown/$site<0.85)) throw new RuntimeException('Insufficient country metadata');
    return $stamp;
}
function fetch_json($url,$maxBytes,$allowToken=false){
    if(!function_exists('curl_init'))throw new RuntimeException('PHP cURL extension required');
    $ch=curl_init($url);$body='';
    $headers=['Accept: application/json','Cache-Control: no-cache','User-Agent: Keyban-Espash/1.0'];
    if($allowToken && getenv('KEYBAN_LL2_TOKEN'))$headers[]='Authorization: Token '.getenv('KEYBAN_LL2_TOKEN');
    curl_setopt_array($ch,[CURLOPT_FOLLOWLOCATION=>false,CURLOPT_CONNECTTIMEOUT=>8,CURLOPT_TIMEOUT=>30,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,
      CURLOPT_HTTPHEADER=>$headers,
      CURLOPT_WRITEFUNCTION=>function($ch,$chunk)use(&$body,$maxBytes){if(strlen($body)+strlen($chunk)>$maxBytes)return 0;$body.=$chunk;return strlen($chunk);}]);
    $ok=curl_exec($ch);$status=curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);
    if(!$ok || $status!==200)throw new RuntimeException('Upstream HTTPS failed: HTTP '.(int)$status);
    return json_decode($body,true,512,JSON_THROW_ON_ERROR);
}

function pull_snapshot(){return fetch_json('https://orbita-site.onrender.com/data/upcoming_global.json',5*1024*1024);}
function obj($x){return is_array($x)?$x:[];}
function txt($x){return is_string($x)&&trim($x)!==''?trim($x):null;}
function country_code($value){
    if(is_string($value)){
        $v=strtoupper(trim($value));return preg_match('/^[A-Z]{2,3}$/D',$v)?$v:null;
    }
    if(!is_array($value))return null;
    if(array_keys($value)===range(0,count($value)-1)){
        $codes=[];foreach($value as $v){$c=country_code($v);if($c)$codes[$c]=true;}
        return count($codes)===1?array_key_first($codes):null;
    }
    foreach(['alpha_3_code','alpha_2_code','country_code'] as $k){$c=country_code($value[$k]??null);if($c)return $c;}
    return country_code($value['country']??null);
}
function format_utc($ts){return gmdate('Y-m-d\TH:i:s\Z',$ts);}
function collect_direct($now,$fetcher=null){
    if($fetcher===null)$fetcher=function($url){return fetch_json($url,32*1024*1024,true);};
    $end=$now+120*86400;$floor=$now-($now%86400);$offset=0;$count=null;$pages=0;$items=[];$seen=[];
    $base='https://ll.thespacedevs.com/2.3.0/launches/upcoming/';
    while(true){
        if($pages>=12)throw new RuntimeException('Page budget exceeded');
        $url=$base.'?'.http_build_query(['mode'=>'detailed','format'=>'json','limit'=>100,'ordering'=>'net','hide_recent_previous'=>'true','include_suborbital'=>'true',
            'net__gte'=>format_utc($floor),'net__lt'=>format_utc($end),'offset'=>$offset],'','&',PHP_QUERY_RFC3986);
        $p=$fetcher($url);$pages++;
        if(!is_array($p) || !is_int($p['count']??null) || $p['count']<1 || $p['count']>1200 || !is_array($p['results']??null))throw new RuntimeException('Invalid upstream page');
        if($count===null)$count=$p['count'];
        if($count!==$p['count'])throw new RuntimeException('Upstream count changed');
        $rows=$p['results'];$len=count($rows);
        if($len<1 || $len>100 || $offset+$len>$count)throw new RuntimeException('Incomplete upstream page');
        foreach($rows as $raw){
            if(!is_array($raw))throw new RuntimeException('Invalid row');
            $id=txt($raw['id']??null);$net=txt($raw['net']??null);
            if(!$id || !$net || isset($seen[$id]))throw new RuntimeException('Missing/duplicate launch ID');
            $seen[$id]=true;$when=dt($net);
            if($when<$floor || $when>=$end)throw new RuntimeException('Launch outside requested window');
            $pad=obj($raw['pad']??null);$loc=obj($pad['location']??null);$provider=obj($raw['launch_service_provider']??null);$rocket=obj($raw['rocket']??null);$config=obj($rocket['configuration']??null);
            $mission=obj($raw['mission']??null);$prec=obj($raw['net_precision']??null);$status=obj($raw['status']??null);$precision=txt($prec['name']??null);
            if($when<$now && strtolower($precision??'')!=='day')continue;
            $items[]=['ll2_id'=>$id,'event_kind'=>'launch','net'=>$net,'net_precision'=>$precision,'status'=>txt($status['abbrev']??null),'status_name'=>txt($status['name']??null),
                'launch_name'=>txt($raw['name']??null),'rocket_name'=>txt($config['full_name']??null)??txt($config['name']??null),'mission_name'=>txt($mission['name']??null),'mission_type'=>txt($mission['type']??null),
                'operator_id'=>$provider['id']??null,'operator_name'=>txt($provider['name']??null),'operator_country_code'=>country_code($provider),
                'pad_id'=>$pad['id']??null,'pad_name'=>txt($pad['name']??null),'location_id'=>$loc['id']??null,'location_name'=>txt($loc['name']??null),
                'launch_country_code'=>country_code($pad)??country_code($loc),'last_updated'=>txt($raw['last_updated']??null)];
        }
        $offset+=$len;
        if($offset===$count){if(!empty($p['next']))throw new RuntimeException('Unexpected additional page');break;}
        if(empty($p['next']))throw new RuntimeException('Pagination ended early');
    }
    usort($items,function($a,$b){$c=dt($a['net'])<=>dt($b['net']);return $c?:strcmp($a['ll2_id'],$b['ll2_id']);});
    $quality=['operator_covered'=>0,'operator_with_id'=>0,'site_covered'=>0,'site_with_pad_id'=>0];
    foreach($items as $r){
        if(isset($r['operator_id'])){$quality['operator_with_id']++;if($r['operator_country_code'])$quality['operator_covered']++;}
        if(isset($r['pad_id'])){$quality['site_with_pad_id']++;if($r['launch_country_code'])$quality['site_covered']++;}
    }
    $doc=['schema_version'=>1,'source'=>'Launch Library 2 (The Space Devs), v2.3.0','scope'=>'all_upcoming_launches_reported_by_source','coverage_status'=>'complete_from_source_at_fetch_time','updated_utc'=>format_utc($now),'window_start_utc'=>format_utc($now),'window_end_utc_exclusive'=>format_utc($end),'horizon_days'=>120,'count'=>count($items),'pages_fetched'=>$pages,'country_quality'=>$quality,'launches'=>$items];
    validate_snapshot($doc,$now);return $doc;
}
function publish_snapshot($target,$doc,$apply,$now){
    $ts=validate_snapshot($doc,$now);
    $prev=json_decode(file_get_contents($target),true,512,JSON_THROW_ON_ERROR);
    $old=dt($prev['updated_utc'] ?? null);
    if($ts<$old)throw new RuntimeException('Refusing to overwrite newer snapshot');
    if($ts===$old){echo "UNCHANGED: source timestamp already published\n";return;}
    if($apply){
        $tmp=tempnam(dirname($target),'.keyban-sync-');
        if($tmp===false)throw new RuntimeException('Temporary file failed');
        try{
            $bytes=json_encode($doc,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR)."\n";
            if(file_put_contents($tmp,$bytes)!==strlen($bytes) || !chmod($tmp,0644) || !rename($tmp,$target))throw new RuntimeException('Atomic publish failed');
        }finally{if(is_file($tmp))unlink($tmp);}
    }
    echo ($apply?'PUBLISHED':'DRY RUN').': '.count($doc['launches']).' launches; UTC '.$doc['updated_utc'].PHP_EOL;
}
// php script.php --self-test: deterministic, offline, no source URL requests.
if(($argv[1] ?? '')==='--self-test'){
    $now=time();$stamp=gmdate('Y-m-d\TH:i:s\Z',$now-10);$doc=['schema_version'=>1,'coverage_status'=>'complete_from_source_at_fetch_time','horizon_days'=>120,'count'=>1,
      'updated_utc'=>$stamp,'window_start_utc'=>$stamp,'window_end_utc_exclusive'=>gmdate('Y-m-d\TH:i:s\Z',$now-10+120*86400),
      'launches'=>[['ll2_id'=>'test','event_kind'=>'launch','net'=>gmdate('Y-m-d\TH:i:s\Z',$now+3600),'operator_id'=>1,'operator_country_code'=>'USA','pad_id'=>2,'launch_country_code'=>'CHN']]];
    try{validate_snapshot($doc,$now);
        $raw=['id'=>'test','net'=>format_utc($now+3600),'net_precision'=>['name'=>'Day'],'pad'=>['id'=>1,'country'=>['alpha_3_code'=>'CHN']], 'launch_service_provider'=>['id'=>2,'country'=>[['alpha_3_code'=>'USA']]]];
        $collected=collect_direct($now,function($url)use($raw){return ['count'=>1,'next'=>null,'results'=>[$raw]];});
        if($collected['count']!==1 || $collected['launches'][0]['operator_country_code']!=='USA' || $collected['launches'][0]['launch_country_code']!=='CHN')throw new RuntimeException('Direct fixture failed');
        $doc['count']=2;try{validate_snapshot($doc,$now);fail('FAIL: invalid count accepted');}catch(RuntimeException $e){echo "PASS: valid contract and invalid count protection\n";}}catch(Throwable $e){fail('FAIL: self-test');}exit(0);
}
$options=getopt('', ['root:','lock:','apply','mode:']);
$mode=$options['mode']??'direct';if(!in_array($mode,['direct','mirror'],true))fail('Use --mode=direct or --mode=mirror');
$root=realpath($options['root'] ?? '');
if(!$root || !is_file($root.'/index.html') || !is_file($root.'/data/upcoming_global.json'))fail('Require --root=/actual/keyban');
$apply=array_key_exists('apply',$options);$lock=null;
if($apply){
    $lockPath=$options['lock'] ?? ''; $parent=realpath(dirname($lockPath));
    if(!$lockPath || $lockPath[0]!=='/' || !$parent || $parent===$root || strpos($parent.'/', $root.'/')===0)fail('Require --lock=/private/lock outside web root');
    $lock=fopen($lockPath,'c');if(!$lock)fail('Cannot open private lock');
    if(!flock($lock,LOCK_EX|LOCK_NB)){echo "SKIP: another refresh is running\n";exit(0);}
}
try{$doc=$mode==='mirror'?pull_snapshot():collect_direct(time());publish_snapshot($root.'/data/upcoming_global.json',$doc,$apply,time());}
catch(Throwable $e){fail('ERROR: '.$e->getMessage().'; previous snapshot retained');}
finally{if($lock)fclose($lock);}
