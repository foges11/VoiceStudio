"""Daily competitor scan: public YouTube RSS (no key, no credits) -> dashboard rows.
Usage: python3 competitors.py > rows.json   (one row per channel, for ArtifactData collection "competitors")
Outlier = a video with views >= 2x the channel's median of its last 15 uploads."""
import json, re, statistics, subprocess, sys, html
from datetime import datetime, timezone

WATCH = {  # channel id -> name (exact-format channels, picked 2026-11-30)
    "UCSC_ZYUB2_wqrpW_1R1ZpLQ": "Signal & Nonsense", "UCNt2i6B0_YjbEFe6j6wrjXg": "SoupapiYet",
    "UCiv8qFx3vkiJ0NB9MphhnMw": "Stat Royale", "UCVt3Yg2wxUHNRE-a3LcgN9g": "EvoMaps",
    "UCEquzWGxmLCRr7U-lqLZW4w": "Panic Maps", "UCRVuZY2ZUsITRtme0lQJJAA": "Untaleables",
    "UCAuf1U4BVvhOW0NRWlhXI-A": "Ground Truth", "UC37jMP9ak33zzT7-hxnJmLA": "Eight Billion Dots",
    "UCGk6FC7NZGlA2y9M1-1V4jw": "Map Pixel Animation", "UC_iJtnu31wfxggx8D5bRj1Q": "The Map Purge",
    "UCfjCrVk3q6vyK7ba3Rourrw": "Map Survivors", "UCPRGVCnQzKAyQJ9f0AwF_sQ": "BorderLore Official",
    "UCVEquP6b3OnmHz-oT8ja8nw": "Map Specials",
}

def get(u):
    return subprocess.run(["curl", "-s", "--max-time", "30", "-A", "Mozilla/5.0", "-H", "Accept-Language: en-US", u], capture_output=True, text=True).stdout

def scan(cid, name, now):
    feed = get(f"https://www.youtube.com/feeds/videos.xml?channel_id={cid}")
    entries = re.findall(r"<entry>(.*?)</entry>", feed, re.S)
    vids = []
    for e in entries:
        v = re.search(r'<media:statistics views="(\d+)"', e)
        if not v:
            continue
        vids.append({
            "title": html.unescape(re.search(r"<title>(.*?)</title>", e, re.S).group(1)),
            "url": re.search(r'<link rel="alternate" href="([^"]+)"', e).group(1),
            "published": re.search(r"<published>([^<]+)</published>", e).group(1)[:10],
            "views": int(v.group(1)),
        })
    if not vids:
        return None
    med = statistics.median(v["views"] for v in vids)
    for v in vids:
        v["x"] = round(v["views"] / med, 1) if med else 0
        v["days"] = (now - datetime.fromisoformat(v["published"]).replace(tzinfo=timezone.utc)).days
    subs = re.search(r'"([\d.,]+[KM]?) subscribers"', get(f"https://www.youtube.com/channel/{cid}"))
    top = sorted(vids, key=lambda v: -v["views"])
    return {
        "name": name, "channelId": cid, "subs": subs.group(1) if subs else "?",
        "median": int(med), "scanned": now.date().isoformat(),
        "outliers": [v for v in top if v["x"] >= 2 and v["days"] <= 14][:3],
        "best": top[0], "latest": vids[0],
    }

if __name__ == "__main__":
    now = datetime.now(timezone.utc)
    rows = [r for cid, n in WATCH.items() if (r := scan(cid, n, now))]
    assert rows, "no channel could be read (network?)"
    json.dump(rows, sys.stdout, indent=1, ensure_ascii=False)
