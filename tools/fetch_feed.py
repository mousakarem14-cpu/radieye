#!/usr/bin/env python3
"""Fetch draft educational updates into content/draft_feed.json for human review.

Uses ONLY Python stdlib and official public APIs (YouTube Data API v3, PubMed E-utilities).
Never writes directly to live content/feed.json — review drafts first, then move approved items.

Examples:
  python3 tools/fetch_feed.py --pubmed-query "chest radiography positioning" --max 5
  python3 tools/fetch_feed.py --youtube-playlist PL_YOUR_ID --api-key YOUR_KEY --max 10
"""
import argparse, json, os, urllib.parse, urllib.request
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DRAFT_PATH = os.path.join(ROOT, "content", "draft_feed.json")

def fetch_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": "RadiEye-FeedFetcher/1.0"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode("utf-8"))

def fetch_pubmed(query, limit):
    q = urllib.parse.quote(query)
    s_url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term={q}&retmax={limit}&sort=pub_date&retmode=json"
    ids = fetch_json(s_url).get("esearchresult", {}).get("idlist", [])
    if not ids:
        return []
    sum_url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id={','.join(ids)}&retmode=json"
    res = fetch_json(sum_url).get("result", {})
    out = []
    for pid in ids:
        item = res.get(pid) or {}
        out.append({
            "status": "draft",
            "source": "PubMed",
            "pmid": pid,
            "title": item.get("title", "").strip(),
            "journal": item.get("fulljournalname") or item.get("source", ""),
            "pubdate": item.get("pubdate", ""),
            "url": f"https://pubmed.ncbi.nlm.nih.gov/{pid}/"
        })
    return out

def fetch_youtube_playlist(playlist_id, api_key, limit):
    params = urllib.parse.urlencode({
        "part": "snippet",
        "playlistId": playlist_id,
        "maxResults": min(50, limit),
        "key": api_key
    })
    data = fetch_json(f"https://www.googleapis.com/youtube/v3/playlistItems?{params}")
    out = []
    for it in data.get("items", []):
        sn = it.get("snippet") or {}
        vid = (sn.get("resourceId") or {}).get("videoId")
        if not vid:
            continue
        out.append({
            "status": "draft",
            "source": "YouTube",
            "organ": "",
            "label": sn.get("title", "").strip(),
            "url": f"https://youtu.be/{vid}",
            "publishedAt": sn.get("publishedAt", "")
        })
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pubmed-query", default="")
    ap.add_argument("--youtube-playlist", default="")
    ap.add_argument("--api-key", default=os.environ.get("YT_API_KEY", ""))
    ap.add_argument("--max", type=int, default=5)
    args = ap.parse_args()

    draft = {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "note": "Review every item for clinical accuracy, organ match, and licensing before moving to content/feed.json with status 'approved'.",
        "cases": [],
        "organLessonsDraft": [],
        "references": []
    }
    if args.pubmed_query:
        draft["references"] = fetch_pubmed(args.pubmed_query, args.max)
    if args.youtube_playlist:
        if not args.api_key:
            raise SystemExit("ERROR: --api-key (or YT_API_KEY env var) is required for YouTube Data API.")
        draft["organLessonsDraft"] = fetch_youtube_playlist(args.youtube_playlist, args.api_key, args.max)

    os.makedirs(os.path.dirname(DRAFT_PATH), exist_ok=True)
    with open(DRAFT_PATH, "w", encoding="utf-8") as f:
        json.dump(draft, f, ensure_ascii=False, indent=2)
    print(f"Saved draft feed to {DRAFT_PATH}: {len(draft['references'])} PubMed refs, {len(draft['organLessonsDraft'])} YouTube lessons.")

if __name__ == "__main__":
    main()
