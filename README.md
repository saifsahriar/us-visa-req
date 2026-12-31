# US Visa Requirements

Static Astro site behind https://usvisarequirements.com. No database: all facts are committed in `src/data`.

| File | What it holds | How it changes |
| --- | --- | --- |
| `src/data/policy.json` | Travel ban, bond, visa waiver lists and the review date | By hand, after reading the legal text |
| `src/data/refusal_rates.json` | B-visa refusal rates since 2008 | `python scripts/build_data.py` |
| `src/data/validity.json` | Reciprocity validity, collected June 2026 | By hand |
| `src/data/countries.json` | Generated from the three above | Never edit |

`src/lib/visa.ts` holds fees, documents and the logic that decides each page's status.

- Only country pages, B1/B2 pages and the all-country guides are indexed. Other country/visa pages are noindexed because they are near-duplicates; do not index them without unique facts.
- `npm run build` builds the site. Pushing to `main` deploys it on Vercel.
- `watch-visa-rules.yml` checks weekly and opens an issue when something needs review.
- `indexnow.yml` submits the sitemap to Bing and others after each production deploy.
- `scrape_and_push.py`, `robust_api_scraper.py` and `generate_faqs.py` are retired. They need the old Supabase project, which no longer exists.
