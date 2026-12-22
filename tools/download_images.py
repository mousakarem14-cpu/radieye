#!/usr/bin/env python3
"""Download external Wikimedia Commons images listed in data.json locally into images/.

Run on a machine with internet access. By default it downloads files and prints a summary.
Pass --rewrite to update data.json src fields to local ./images/... paths and rebuild index.html.
"""
import argparse, hashlib, json, pathlib, subprocess, urllib.request

def safe_name(url: str) -> str:
    h = hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]
    base = url.split("Special:FilePath/")[-1].split("?")[0]
    base = "".join(c if c.isalnum() or c in "._-" else "_" for c in base)
    return f"{h}_{base}"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rewrite", action="store_true", help="Rewrite src URLs in data.json and run tools/build.py")
    args = ap.parse_args()

    root = pathlib.Path(__file__).resolve().parent.parent
    data_path = root / "data.json"
    img_dir = root / "images"
    img_dir.mkdir(exist_ok=True)
    data = json.loads(data_path.read_text(encoding="utf-8"))

    ok = fail = 0
    for section in ("IMAGES", "CASES"):
        for item in data.get(section, []):
            url = item.get("src", "")
            if not url.startswith("https://"):
                continue
            fname = safe_name(url)
            dest = img_dir / fname
            if not dest.exists():
                try:
                    req = urllib.request.Request(url, headers={"User-Agent": "RadiEye/47.9 (educational anatomy app)"})
                    with urllib.request.urlopen(req, timeout=20) as resp:
                        dest.write_bytes(resp.read())
                except Exception as e:
                    print(f"FAIL {section} ({item.get('organ') or item.get('title')}): {e}")
                    fail += 1
                    continue
            if args.rewrite:
                item["src"] = f"./images/{fname}"
            ok += 1

    print(f"Downloaded/verified: {ok}, failed: {fail}")
    if args.rewrite and fail == 0:
        data_path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        subprocess.run(["python3", str(root / "tools/build.py")], check=True)
        print("Rewrote data.json and rebuilt index.html. Bump CACHE in sw.js before deploying.")
    elif args.rewrite:
        print("Skipped rewriting data.json because some downloads failed.")

if __name__ == "__main__":
    main()
