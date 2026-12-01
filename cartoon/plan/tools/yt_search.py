"""Free YouTube search (no key, no credits): python3 yt_search.py "query one" "query two" > results.json
Reads the public results page. Output: one row per video {query, title, channel, channelId, views, age, url}."""
import json, re, subprocess, sys, urllib.parse

def videos(q, sp=""):
    u = "https://www.youtube.com/results?search_query=" + urllib.parse.quote(q) + (f"&sp={sp}" if sp else "")
    h = subprocess.run(["curl", "-s", "--max-time", "30", "-H", "Accept-Language: en-US", "-A", "Mozilla/5.0", u], capture_output=True, text=True).stdout
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", h)
    if not m:
        return
    def walk(x):
        if isinstance(x, dict):
            if "videoRenderer" in x:
                yield x["videoRenderer"]
            for v in x.values():
                yield from walk(v)
        elif isinstance(x, list):
            for v in x:
                yield from walk(v)
    for v in walk(json.loads(m.group(1))):
        own = v.get("ownerText", {}).get("runs", [{}])[0]
        yield {
            "query": q,
            "title": "".join(r.get("text", "") for r in v.get("title", {}).get("runs", [])),
            "channel": own.get("text"),
            "channelId": own.get("navigationEndpoint", {}).get("browseEndpoint", {}).get("browseId"),
            "views": int(re.sub(r"\D", "", v.get("viewCountText", {}).get("simpleText", "")) or 0),
            "age": v.get("publishedTimeText", {}).get("simpleText", ""),
            "url": "https://www.youtube.com/watch?v=" + v.get("videoId", ""),
        }

if __name__ == "__main__":
    seen, out = set(), []
    for q in sys.argv[1:]:
        for sp in ("", "EgIQAQ%253D%253D"):  # default results, then videos only
            for r in videos(q, sp):
                if r["url"] not in seen:
                    seen.add(r["url"]); out.append(r)
    assert out or not sys.argv[1:], "no results parsed (YouTube page format changed or network blocked)"
    json.dump(out, sys.stdout, indent=1, ensure_ascii=False)
