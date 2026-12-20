#!/usr/bin/env python3
"""
prefetch_sat_tiles_v1.py  -  download Sentinel-2 tiles for a region into a static folder.

Run it on a machine where the tile proxy works (e.g. with your VPN ON). Output layout:
    <out>/current/{z}/{x}/{y}.png        (+ <out>/manifest.json)
which the map can serve as a fallback "static base" (see config fallbackStaticBases).

Default: Iran and surroundings, zoom 7-9 (about 1,144 tiles, roughly 70 MB).
Zoom 10 adds 3,132 tiles (roughly 190 MB more). Tile sizes are estimates; the script prints real totals.

Resumable: valid existing tiles are skipped; truncated/invalid files are re-downloaded.
Only needs Python 3.8+ (standard library).

Example:
    python prefetch_sat_tiles_v1.py --out assets/sat --zmin 7 --zmax 9
"""
import argparse, json, math, os, sys, time, threading, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

IEND = bytes([0, 0, 0, 0, 0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82])
SIG = b"\x89PNG\r\n\x1a\n"

def valid_png(b):
    return len(b) > 100 and b[:8] == SIG and b[-12:] == IEND

def tile_xy(lon, lat, z):
    n = 2 ** z
    x = int((lon + 180.0) / 360.0 * n)
    y = int((1.0 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2.0 * n)
    return max(0, min(n - 1, x)), max(0, min(n - 1, y))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", default="https://orbita-satellite-proxy.onrender.com/api/satellite",
                    help="tile proxy base (same URL format as tileProxyBase)")
    ap.add_argument("--out", default="assets/sat")
    ap.add_argument("--layer", default="current")
    ap.add_argument("--zmin", type=int, default=7)
    ap.add_argument("--zmax", type=int, default=9)
    ap.add_argument("--bbox", default="43.5,24.5,63.5,40.0", help="west,south,east,north")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--timeout", type=int, default=45)
    a = ap.parse_args()
    if a.zmin < 7:
        sys.exit("zmin must be >= 7 (Sentinel tiles below zoom 7 are not available)")
    w, s, e, n = [float(v) for v in a.bbox.split(",")]
    jobs = []
    for z in range(a.zmin, a.zmax + 1):
        x0, y1 = tile_xy(w, s, z); x1, y0 = tile_xy(e, n, z)
        jobs += [(z, x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    total = len(jobs)
    print(f"{total} tiles, zoom {a.zmin}-{a.zmax}, bbox {a.bbox}, source {a.source}")
    lock = threading.Lock()
    stat = {"done": 0, "skipped": 0, "failed": 0, "bytes": 0}
    failed = []

    def one(job):
        z, x, y = job
        path = os.path.join(a.out, a.layer, str(z), str(x), f"{y}.png")
        if os.path.isfile(path):
            with open(path, "rb") as f:
                if valid_png(f.read()):
                    with lock: stat["skipped"] += 1
                    return
        url = f"{a.source.rstrip('/')}/{a.layer}/{z}/{x}/{y}.png"
        last = ""
        for attempt in range(5):
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "keyban-prefetch/1"}), timeout=a.timeout) as r:
                    body = r.read()
                if valid_png(body):
                    os.makedirs(os.path.dirname(path), exist_ok=True)
                    tmp = path + ".tmp"
                    with open(tmp, "wb") as f: f.write(body)
                    os.replace(tmp, path)
                    with lock: stat["done"] += 1; stat["bytes"] += len(body)
                    return
                last = "incomplete/invalid PNG"
            except urllib.error.HTTPError as ex:
                last = f"HTTP {ex.code}"
                if ex.code == 400: break
            except Exception as ex:
                last = type(ex).__name__
            time.sleep(min(2 ** attempt, 15))
        with lock: stat["failed"] += 1; failed.append((job, last))

    t0 = time.time()
    with ThreadPoolExecutor(max_workers=a.workers) as ex:
        futs = [ex.submit(one, j) for j in jobs]
        while any(not f.done() for f in futs):
            time.sleep(5)
            with lock:
                d = stat["done"] + stat["skipped"] + stat["failed"]
                print(f"\r{d}/{total}  new {stat['done']}  skipped {stat['skipped']}  failed {stat['failed']}  {stat['bytes']/1e6:.1f} MB  {time.time()-t0:.0f}s", end="", flush=True)
    print()
    size = 0
    for root, _, files in os.walk(os.path.join(a.out, a.layer)):
        size += sum(os.path.getsize(os.path.join(root, f)) for f in files if f.endswith(".png"))
    manifest = {"layer": a.layer, "zmin": a.zmin, "zmax": a.zmax, "bounds": [w, s, e, n], "tiles": total,
                "failed": stat["failed"], "generated": time.strftime("%Y-%m-%d"), "bytes": size}
    os.makedirs(a.out, exist_ok=True)
    with open(os.path.join(a.out, "manifest.json"), "w") as f: json.dump(manifest, f, indent=1)
    print(f"finished: folder size {size/1e6:.1f} MB, failed {stat['failed']}")
    if failed:
        print("failed tiles (rerun the same command to retry them):")
        for (z, x, y), why in failed[:20]: print(f"  {z}/{x}/{y}: {why}")
        sys.exit(2)

if __name__ == "__main__":
    main()
