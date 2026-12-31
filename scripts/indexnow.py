"""Tells IndexNow search engines (Bing, Yandex, Seznam, Naver) which URLs exist. Google does not take part."""
import json, re, urllib.request
from pathlib import Path

HOST = "usvisarequirements.com"
key = next(p.stem for p in (Path(__file__).resolve().parent.parent / "public").glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", p.stem))

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "site-indexnow/1.0"}), timeout=30).read().decode()

assert get(f"https://{HOST}/{key}.txt").strip() == key, "key file is not live yet"
urls = re.findall(r"<loc>([^<]+)</loc>", get(f"https://{HOST}/sitemap-0.xml"))
body = json.dumps({"host": HOST, "key": key, "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", body, {"Content-Type": "application/json; charset=utf-8"})
print(len(urls), "URLs submitted, HTTP", urllib.request.urlopen(req, timeout=30).status)
