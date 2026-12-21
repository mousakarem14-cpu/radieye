#!/usr/bin/env python3
"""Set absolute og:image and og:url in index.html once your site URL is known.

Usage:
  python3 tools/set_site_url.py https://your-domain.example/
"""
import pathlib, re, sys

if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
    sys.exit("Usage: python3 tools/set_site_url.py https://your-domain.example/")

base = sys.argv[1].rstrip("/") + "/"
root = pathlib.Path(__file__).resolve().parent.parent
html_path = root / "index.html"
html = html_path.read_text(encoding="utf-8")

og_img = f'{base}icons/og-image.png'
html, n = re.subn(
    r'<meta property="og:image" content="[^"]*">',
    f'<meta property="og:image" content="{og_img}">',
    html,
    count=1,
)
if n != 1:
    sys.exit("Could not find og:image meta tag in index.html")

if 'property="og:url"' in html:
    html = re.sub(
        r'<meta property="og:url" content="[^"]*">',
        f'<meta property="og:url" content="{base}">',
        html,
        count=1,
    )
else:
    html = html.replace(
        f'<meta property="og:image" content="{og_img}">',
        f'<meta property="og:url" content="{base}">\n<meta property="og:image" content="{og_img}">',
        1,
    )

html_path.write_text(html, encoding="utf-8")
print(f"Updated og:url -> {base}")
print(f"Updated og:image -> {og_img}")
print("Reminder: bump CACHE in sw.js before deploying.")
