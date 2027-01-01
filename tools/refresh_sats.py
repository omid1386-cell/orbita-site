#!/usr/bin/env python3
"""Refresh data/sats.json (TLE + SATCAT metadata) from CelesTrak.

Safe by design: downloads into a temp dir, builds into a temp file, validates, and only
then replaces data/sats.json. Any failure leaves the previous file untouched (exit 1).
Usage: python tools/refresh_sats.py --apply
"""
import argparse, datetime, json, os, shutil, subprocess, sys, tempfile, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET = os.path.join(ROOT, "data", "sats.json")
BASE = "https://celestrak.org/NORAD/elements/gp.php?GROUP=%s&FORMAT=%s"
SATCAT = "https://celestrak.org/pub/satcat.csv"
UA = {"User-Agent": "keyban-orbita-refresh/1.0 (github actions; daily)"}
MIN_SATS = 12000          # the current catalogue has ~16k
MAX_SHRINK = 0.25         # refuse a file that lost more than 25% vs the previous one


def groups():
    src = open(os.path.join(ROOT, "build_sats.py"), encoding="utf-8").read()
    block = src.split("GROUP_FA = {", 1)[1].split("\n}", 1)[0]
    names = [l.split('"')[1] for l in block.splitlines() if l.strip().startswith('"')]
    return [g for g in names if g != "other"]


def get(url, dest, tries=4):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as f:
                shutil.copyfileobj(r, f)
            if os.path.getsize(dest) > 200:
                return True
        except Exception as e:
            print("  retry %d for %s: %s" % (k + 1, url, e))
        time.sleep(3 * (k + 1))
    return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args()
    tmp = tempfile.mkdtemp(prefix="sats_")
    src = os.path.join(tmp, "tle"); out = os.path.join(tmp, "out")
    os.makedirs(src); os.makedirs(out)
    print("active catalogue (OMM json = authoritative list; TLE kept where the id fits 5 digits)…")
    if not get(BASE % ("active", "json"), os.path.join(src, "active.json")):
        sys.exit("FAILED: active.json")
    try:
        json.load(open(os.path.join(src, "active.json"), encoding="utf-8"))
    except Exception as e:
        sys.exit("FAILED: active.json is not valid json: %s" % e)
    if not get(BASE % ("active", "tle"), os.path.join(src, "active.tle")):
        sys.exit("FAILED: active.tle")
    print("SATCAT…")
    if not get(SATCAT, os.path.join(src, "satcat.csv")):
        sys.exit("FAILED: satcat.csv")
    failed = []
    for g in groups():
        if not get(BASE % (g, "csv"), os.path.join(src, g + ".csv")):
            failed.append(g)
        time.sleep(0.6)  # stay polite to CelesTrak
    if len(failed) > 6:
        sys.exit("FAILED: too many group downloads failed: %s" % failed)
    if failed:
        print("warning: groups missing (their satellites fall back to 'other'):", failed)
    env = dict(os.environ, SATS_SRC=src, SATS_OUT=out,
               SATS_EPOCH=datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"))
    subprocess.check_call([sys.executable, os.path.join(ROOT, "build_sats.py")], env=env)
    new = json.load(open(os.path.join(out, "sats.json"), encoding="utf-8"))
    n = len(new["sats"])
    old_n = 0
    if os.path.exists(TARGET):
        old_n = len(json.load(open(TARGET, encoding="utf-8"))["sats"])
    print("new=%d old=%d" % (n, old_n))
    if n < MIN_SATS or (old_n and n < old_n * (1 - MAX_SHRINK)):
        sys.exit("REFUSED: suspicious satellite count, keeping the previous file")
    fields = new["fields"]; it = fields.index("t1"); io = fields.index("omm")
    for s in new["sats"]:
        ok_tle = s[it].startswith("1 ") and s[it + 1].startswith("2 ")
        ok_omm = len(s) > io and s[io] and len(s[io]) == 10
        assert ok_tle or ok_omm, "satellite %s has neither TLE nor OMM" % s[0]
    n_omm = sum(1 for s in new["sats"] if len(s) > io and s[io])
    print("TLE-based=%d OMM-only=%d" % (n - n_omm, n_omm))
    if a.apply:
        shutil.copyfile(os.path.join(out, "sats.json"), TARGET)
        print("written", TARGET)
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
