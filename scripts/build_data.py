"""Builds src/data/countries.json from public sources. Standard library only.

  python scripts/build_data.py            refresh from Wikipedia's API and rebuild
  python scripts/build_data.py --offline  rebuild from src/data/refusal_rates.json

Refusal rates originate from the State Department's annual "Adjusted refusal
rate, B-visas only, by nationality" reports, as tabulated on Wikipedia.
Policy lists (ban, bond, visa waiver) live in src/data/policy.json and are
edited by hand after reading the legal text; they are never scraped.
"""
import html, json, re, statistics, sys, unicodedata, urllib.request
from pathlib import Path

D = Path(__file__).resolve().parent.parent / "src" / "data"
API = ("https://en.wikipedia.org/w/api.php?action=parse&page=Visa_Waiver_Program"
       "&prop=wikitext&format=json&formatversion=2")
ALIAS = {
    "bahamas": "the bahamas", "cabo verde": "cape verde",
    "congo (brazzaville)": "congo", "congo (kinshasa)": "democratic republic of the congo",
    "gambia": "the gambia", "cote d'ivoire": "ivory coast", "micronesia": "federated states of micronesia",
    "timor-leste": "east timor",
}

def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"\s+", " ", s).strip()

def parse_rates(wikitext):
    s = wikitext[wikitext.index("===Visa refusal rate==="):]
    s = re.sub(r"<ref[^>]*/>|<ref.*?</ref>|\{\{efn.*?\}\}", "", s, flags=re.S)
    s = s[s.index("{|"):]
    s = s[:s.index("\n|}")]
    years = re.findall(r"^! (\d{4})\s*$", s, re.M)
    out = {}
    for row in s.split("\n|-")[1:]:
        cells = row.strip().lstrip("|").split("||")
        name = html.unescape(re.sub(r"\{\{.*?\}\}|\[\[(?:[^|\]]*\|)?|\]\]", "", cells[0])).strip()
        vals = {}
        for y, c in zip(years, cells[1:]):
            m = re.search(r"([\d.]+)%", c.split("|")[-1])
            if m:
                vals[y] = float(m.group(1))
        if name and vals:
            out[name] = vals
    return out

def main():
    f = D / "refusal_rates.json"
    if "--offline" not in sys.argv:
        req = urllib.request.Request(API, headers={"User-Agent": "visa-data-refresh/1.0"})
        rates = parse_rates(json.load(urllib.request.urlopen(req, timeout=60))["parse"]["wikitext"])
        if len(rates) < 190:
            sys.exit(f"Only {len(rates)} nationalities parsed; keeping existing data")
        f.write_text(json.dumps(rates, indent=1, ensure_ascii=False, sort_keys=True) + "\n")
    rates = {norm(k): v for k, v in json.loads(f.read_text()).items()}
    policy = json.loads((D / "policy.json").read_text())
    validity = json.loads((D / "validity.json").read_text())
    names = {c["slug"]: c["name"] for c in validity}

    for key in ("ban_full", "ban_partial", "ban_immigrant_only", "vwp", "compact", "bond"):
        bad = set(policy[key]) - set(names)
        if bad:
            sys.exit(f"Unknown slugs in policy.{key}: {bad}")

    latest = max(y for v in rates.values() for y in v)
    prev = str(int(latest) - 1)
    out, missing = [], []
    for c in validity:
        n = norm(c["name"])
        r = rates.get(n) or rates.get(ALIAS.get(n, ""))
        if not r:
            missing.append(c["name"])
        s = c["slug"]
        out.append({
            "name": c["name"], "slug": s, "validity": c["validity"], "rates": r or {},
            "ban": "full" if s in policy["ban_full"] else "partial" if s in policy["ban_partial"]
                   else "immigrant" if s in policy["ban_immigrant_only"] else None,
            "vwp": s in policy["vwp"], "compact": s in policy["compact"], "bond": policy["bond"].get(s),
        })
    ranked = sorted((c for c in out if latest in c["rates"]), key=lambda c: -c["rates"][latest])
    for c in ranked:  # ties share a rank
        c["rank"] = 1 + sum(o["rates"][latest] > c["rates"][latest] for o in ranked)
    meta = {"latest": latest, "prev": prev, "ranked": len(ranked),
            "median": round(statistics.median(c["rates"][latest] for c in ranked), 2),
            "reviewed": policy["reviewed"]}
    (D / "countries.json").write_text(json.dumps({"meta": meta, "countries": out}, indent=1, ensure_ascii=False) + "\n")
    print(meta, "no refusal data:", missing)

if __name__ == "__main__":
    main()
