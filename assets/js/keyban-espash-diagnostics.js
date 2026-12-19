/* Explicit opt-in only: ?keyban_perf=1. No network calls, tokens, URLs or coordinates in report. */
(function(){
  "use strict";
  if(!window.map || window.KEYBAN_PERF_REPORT)return;
  var map=window.map, events=[], max=160, started=performance.now();
  function note(kind){if(events.length<max)events.push({event:kind,ms:Math.round(performance.now()-started)});}
  ["zoomstart","zoomend","movestart","moveend","style.load","idle"].forEach(function(kind){
    map.on(kind,function(){note(kind);});
  });
  map.on("error",function(e){
    // No raw message: provider errors often contain tokens in URLs.
    var status=Number(e&&e.error&&(e.error.status||e.error.statusCode));
    if(Number.isFinite(status) && status>0)note("map-error-http-"+status);else note("map-error");
  });
  function resourceGroup(entry){
    var u;try{u=new URL(entry.name,location.href);}catch(e){return null;}
    if(!/^https?:$/.test(u.protocol))return null;
    var path=u.pathname.toLowerCase(), kind=/\.(pbf|mvt)$|\/tile[s]?\//.test(path)?"tile":/sprite/.test(path)?"sprite":/glyph|\/fonts\//.test(path)?"glyph":/\.js$/.test(path)?"script":/\.css$/.test(path)?"css":/\.json$/.test(path)?"json":"other";
    return (u.origin===location.origin?"same-origin":u.hostname)+" | "+kind;
  }
  function report(){
    var groups={};
    performance.getEntriesByType("resource").forEach(function(e){
      var k=resourceGroup(e);if(!k)return;
      var g=groups[k]||(groups[k]={count:0,ms:[],bytes:0,opaqueOrCached:0,statuses:{}});
      g.count++;g.ms.push(Math.round(e.duration));g.bytes+=e.transferSize||0;if(!e.transferSize)g.opaqueOrCached++;
      if(e.responseStatus){g.statuses[e.responseStatus]=(g.statuses[e.responseStatus]||0)+1;}
    });
    Object.keys(groups).forEach(function(k){var g=groups[k];g.ms.sort(function(a,b){return a-b;});g.p50_ms=g.ms[Math.floor((g.ms.length-1)*.50)];g.p95_ms=g.ms[Math.floor((g.ms.length-1)*.95)];delete g.ms;});
    var nav=performance.getEntriesByType("navigation")[0],marks={};
    ["keyban-map-load","keyban-map-usable"].forEach(function(k){var a=performance.getEntriesByName(k,"mark");if(a.length)marks[k]=Math.round(a[0].startTime);});
    return {deployment:location.hostname,embedded:window.parent!==window,events:events.slice(),resources:groups,marks:marks,
      navigation:nav?{ttfb_ms:Math.round(nav.responseStart-nav.requestStart),dom_ms:Math.round(nav.domContentLoadedEventEnd),load_ms:Math.round(nav.loadEventEnd)}:null,
      note:"Resource timings may be opaque cross-origin; zero bytes does not prove a cache hit. Events start when diagnostics loads."};
  }
  window.KEYBAN_PERF_REPORT=report;
  window.KEYBAN_PERF_DOWNLOAD=function(){
    var u=URL.createObjectURL(new Blob([JSON.stringify(report(),null,2)],{type:"application/json"})),a=document.createElement("a");
    a.href=u;a.download="keyban-performance.json";a.click();setTimeout(function(){URL.revokeObjectURL(u);},1000);
  };
  console.info("Keyban diagnostics ready. Run KEYBAN_PERF_DOWNLOAD() to save a sanitized report.");
})();
