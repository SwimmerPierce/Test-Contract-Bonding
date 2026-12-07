# Google Search Console SEO Audit & Improvement Todo (`contractbonding.ca`)

Data pulled from Google Search Console (`sc-domain:contractbonding.ca`) on **2026-12-07** and cross-referenced against the current repository (`sitemap.xml`, `robots.txt`, `vercel.json`, and HTML metadata).

---

## Baseline Snapshot

### Traffic & Visibility Summary

| Period | Clicks | Impressions | CTR | Avg. Position |
|---|---:|---:|---:|---:|
| **Last 90 Days** (`2026-09-08` – `2026-12-07`) | 40 | 2,826 | 1.42% | 25.1 |
| **Last 28 Days** (`2026-11-09` – `2026-12-07`) | 30 | 1,707 | 1.76% | 25.0 |

- **Momentum:** 75% of 90-day clicks (30/40) occurred in the last 28 days.
- **Geography (90d):** 92.1% Canada (39/40 clicks, 2,604/2,826 impressions).
- **Devices (90d):**
  - Desktop: 24 clicks / 1,948 impressions (1.23% CTR, avg. pos 26.2)
  - Mobile: 16 clicks / 860 impressions (1.86% CTR, avg. pos 22.5)
  - Tablet: 0 clicks / 18 impressions (avg. pos 30.2)
- **Registered Sitemaps in GSC:** `0` (none submitted).

### Top Pages in GSC (Last 90 Days)

| Indexed URL | Clicks | Impressions | CTR | Avg. Pos | Repo Cutover Target (`vercel.json`) |
|---|---:|---:|---:|---:|---|
| `/calculators` | 13 | 366 | 3.55% | 11.1 | `301` → `/#calculator` *(see P0 warning)* |
| `/guides/bc-public-tender-bonding-guide` | 11 | 372 | 2.96% | 5.6 | `301` → `/bid-bonds-bc` |
| `/guides/first-time-bonding-facility-bc` | 6 | 416 | 1.44% | 20.8 | `301` → `/first-time-contractor-bonding` |
| `/bid-bonds` | 4 | 258 | 1.55% | 23.5 | `301` → `/bid-bonds-bc` |
| `/guides/technical-safety-bc-bond` | 3 | 341 | 0.88% | 7.0 | `301` → `/bc-electrical-gas-contractor-bond` |
| `/supply-bonds` | 2 | 58 | 3.45% | 12.0 | `301` → `/performance-and-payment-bonds` |
| `/labor-material-bonds` | 1 | 126 | 0.79% | 27.7 | `301` → `/performance-and-payment-bonds` |
| `/bond-information` | 0 | 391 | 0.00% | 63.2 | `301` → `/#what-is-bonding` |
| `https://contractbonding.ca/` | 0 | 269 | 0.00% | 44.7 | `/` |
| `/bonding-facility` | 0 | 103 | 0.00% | 9.0 | `301` → `/first-time-contractor-bonding` |
| `http://contractbonding.ca/` | 0 | 94 | 0.00% | 58.8 | Redirects → `https://contractbonding.ca/` |
| `https://www.contractbonding.ca/` | 0 | 56 | 0.00% | 47.5 | Redirects → `https://contractbonding.ca/` |
| `/guides/subcontractor-bonding-vancouver` | 0 | 49 | 0.00% | 9.7 *(4.5 in 28d)* | `301` → `/burnaby-vancouver-surety-bonds` |
| `/terms-of-service` | 0 | 41 | 0.00% | 28.1 | `301` → `/terms` |
| `/license-and-permit-bonds` | 0 | 40 | 0.00% | 28.6 | `301` → `/bc-electrical-gas-contractor-bond` |
| `/privacy-policy` | 0 | 9 | 0.00% | 4.7 | `301` → `/privacy` |

### URL Inspection Spot-Check (`2026-12-07`)

- `https://contractbonding.ca/` — **PASS** (`Submitted and indexed`, last crawl `2026-12-02`)
- `http://contractbonding.ca/` & `https://www.contractbonding.ca/` — **NEUTRAL** (`Page with redirect`, canonical `https://contractbonding.ca/`)
- `/calculators`, `/guides/bc-public-tender-bonding-guide`, `/guides/technical-safety-bc-bond`, `/guides/first-time-bonding-facility-bc` — **PASS** (`Submitted and indexed`)
- `/bid-bonds-bc`, `/performance-and-payment-bonds` — **NEUTRAL** (`URL is unknown to Google` — expected pre-cutover)

---

## P0 — Critical Technical SEO & Cutover Risks

- [x] **Submit `https://contractbonding.ca/sitemap.xml` in Google Search Console**
  - Currently `0` sitemaps are registered in GSC even though `robots.txt` points to `https://contractbonding.ca/sitemap.xml`.
  - Submit immediately after DNS cutover (can be done via the `PUT` API snippet in [01-api-access-and-usage.md](file:///C:/Users/ChaseAddison/Documents/GitHub/Test-Contract-Bonding/notes/google-search-console/01-api-access-and-usage.md)).

- [x] **Reconsider redirecting `/calculators` → `/#calculator` in [vercel.json](file:///C:/Users/ChaseAddison/Documents/GitHub/Test-Contract-Bonding/vercel.json)**
  - `/calculators` is the **#1 click driver on the entire site** (13 clicks, 366 impressions, 3.55% CTR; ranking **pos 5.3** for `performance bond cost calculator` and **pos 11.3** for `surety bond cost calculator`).
  - Google ignores URL hash fragments (`/#calculator`) for standalone indexing. Redirecting a dedicated, ranking calculator URL to the homepage risks losing those top-10 calculator rankings.
  - **Action:** Build a dedicated `calculators.html` (`/calculators`) page in this repo (preserving the interactive calculator + adding rate tables/FAQs) and remove the `/calculators -> /#calculator` redirect from `vercel.json` (and add `/calculators` to `sitemap.xml`).

- [x] **Audit & verify all legacy-to-new 301 redirects in [vercel.json](file:///C:/Users/ChaseAddison/Documents/GitHub/Test-Contract-Bonding/vercel.json) before DNS cutover**
  - Ensure each destination page preserves the core topic, keywords, and depth of the indexed legacy URL:
    - `/guides/bc-public-tender-bonding-guide` (11 clk, 372 imp, pos 5.6) → `/bid-bonds-bc`
    - `/guides/first-time-bonding-facility-bc` (6 clk, 416 imp, pos 20.8) → `/first-time-contractor-bonding`
    - `/bid-bonds` (4 clk, 258 imp, pos 23.5) → `/bid-bonds-bc`
    - `/guides/technical-safety-bc-bond` (3 clk, 341 imp, pos 7.0) → `/bc-electrical-gas-contractor-bond`
    - `/supply-bonds` (2 clk, 58 imp, pos 12.0) → `/performance-and-payment-bonds` *(add a dedicated Supply Bonds H2 section on `performance-and-payment-bonds.html`)*
    - `/labor-material-bonds` (1 clk, 126 imp, pos 27.7) → `/performance-and-payment-bonds`
    - `/bonding-facility` (0 clk, 103 imp, pos 9.0) → `/first-time-contractor-bonding`
    - `/guides/subcontractor-bonding-vancouver` (0 clk, 49 imp, pos 4.5 in last 28d) → `/burnaby-vancouver-surety-bonds`
    - `/bond-information` (0 clk, 391 imp, pos 63.2) → `/#what-is-bonding`
    - `/license-and-permit-bonds` (0 clk, 40 imp, pos 28.6) → `/bc-electrical-gas-contractor-bond`
    - `/privacy-policy` → `/privacy`, `/terms-of-service` → `/terms`

- [x] **Keep HTTPS / non-WWW canonicalization locked in**
  - Over the last 90 days, homepage impressions were split across `https://contractbonding.ca/` (269 imp), `http://contractbonding.ca/` (94 imp), and `https://www.contractbonding.ca/` (56 imp).
  - URL Inspection confirms `http://` and `www.` currently return `Page with redirect` → `https://contractbonding.ca/`. After cutover, verify Vercel domain settings preserve single-hop 301 redirects to `https://contractbonding.ca/`.
  - **Verified (`2026-12-07`):** Updated `www.contractbonding.ca` in Vercel (`contract-bonding-site`) from `307` to `301` via `vercel api`. Live checks confirm `http://contractbonding.ca/` → `308 https://contractbonding.ca/` and `https://www.contractbonding.ca/` → `301 https://contractbonding.ca/`.

---

## P1 — Quick Wins: CTR & Metadata Optimization (Page-1 & Striking-Distance Pages)

- [x] **Shorten `<meta name="description">` (to 140–158 chars) and `<title>` (to ≤ 60 chars) across all 11 HTML files**
  - Every HTML file currently has a meta description of **192–236 characters** (truncated in Google SERPs), and several titles exceed 60 characters (`alberta-prepaid-contractor-bond.html` is 87 chars, `bc-electrical-gas-contractor-bond.html` is 82 chars, `index.html` is 73 chars).

- [x] **Fix 0.88% CTR on Technical Safety BC Bond (`bc-electrical-gas-contractor-bond.html`)**
  - Currently ranking **pos 7.0** with **341 impressions** but only **3 clicks** (0.88% CTR).
  - **Action:** Sharpen `<title>` and `<meta name="description">` to lead with `"$10,000 Technical Safety BC Electrical & Gas Bond"` and include clear value props (fast approval, BC-licensed broker, online application).

- [x] **Capture clicks on Page-1 `bonding facility` (pos 6.0) & `bond facility` (pos 6.3)**
  - `/bonding-facility` has **103 impressions and 0 clicks** at avg position **9.0** (`bonding facility` at pos 6.0, `bond facility` at pos 6.3).
  - **Action:** Feature `"Bonding Facility"` and `"Bonding Capacity"` prominently in the `<title>`, H1/H2, and FAQ of `first-time-contractor-bonding.html` so it wins clicks once the 301 takes effect.

- [x] **Capture clicks on Subcontractor Bonding Vancouver (`burnaby-vancouver-surety-bonds.html`)**
  - `/guides/subcontractor-bonding-vancouver` is ranking **pos 4.5** in the last 28 days (19 impressions, 0 clicks; 49 impressions over 90d).
  - **Action:** Explicitly target `"Subcontractor Bonding Vancouver & Burnaby"` in a dedicated H2, meta description, and FAQ on `burnaby-vancouver-surety-bonds.html`.

- [x] **Push Calculator queries into Top 3**
  - `performance bond cost calculator` (pos 5.3, 33.3% CTR) and `surety bond cost calculator` (pos 11.3, 12.5% CTR) convert well when seen.
  - **Action:** Add a surety rate reference table (0.5%–3%), worked cost examples ($100K, $500K, $2M projects), and FAQ schema to the calculator section/page.

---

## P2 — Keyword Cannibalization & High-Impression Content Improvements

- [x] **Fix Homepage (`https://contractbonding.ca/`) 0% CTR & Avg. Position 44.7**
  - 269 impressions and 0 clicks over 90 days.
  - **Action:** Align `<title>`, `<h1>`, and `<meta name="description">` in `index.html` around `"Contract Bonding & Surety Bonds (BC & Canada)"`, and strengthen contextual internal links from all landing pages back to `/`.

- [x] **Consolidate cannibalized keywords to a single canonical target page per topic:**
  - **`bonded contractor` (81 imp — #1 query, avg pos 27.0, 0 clicks):** Currently split between `/guides/first-time-bonding-facility-bc` (68 imp) and `/guides/subcontractor-bonding-vancouver` (13 imp).
    - *Target:* `first-time-contractor-bonding.html` — add a dedicated `"How to Become a Bonded Contractor in BC"` section.
  - **`bid bonds` (76 imp, pos 22.8) & `bid bond canada` (58 imp, pos 34.6):** Currently split across `/bid-bonds`, `/`, `www.`, and `/guides/bc-public-tender-bonding-guide`.
    - *Target:* `bid-bonds-bc.html` — consolidate internal links with `"bid bonds"` / `"bid bond Canada"` anchor text pointing to `/bid-bonds-bc`.
  - **`bonding rate` (28 imp, pos 48.8):** Currently split across `/guides/first-time-bonding-facility-bc` (15 imp) and `/calculators` (14 imp).
    - *Target:* `/calculators` — include a clear `"Typical Construction Bonding Rates in Canada"` breakdown.
  - **`bonding capacity` (7 imp, pos 14.3 — striking distance):**
    - *Target:* `first-time-contractor-bonding.html` — expand working-capital and 10x–20x bonding capacity calculation examples.

- [x] **Prevent legal pages from ranking for commercial queries**
  - `/terms-of-service` is currently receiving impressions for `bonding insurance ontario` (pos 24.2) and `bonding insurance broker` (pos 32.0).
  - **Action:** Strengthen commercial broker copy on `index.html` and consider adding `<meta name="robots" content="noindex, follow">` to `terms.html` and `privacy.html` if legal pages continue cannibalizing commercial terms post-cutover.

---

## P3 — Ongoing Monitoring & Analytics

- [x] **Investigate Desktop vs. Mobile CTR gap**
  - Mobile CTR is **1.86%** (avg pos 22.5) vs. Desktop **1.23%** (avg pos 26.2) over 90 days. Check desktop SERP snippet rendering and Core Web Vitals after cutover.
  - **Findings (`2026-12-07`):**
    - **GSC Device Mix:** `['page', 'device']` breakdown shows Desktop's lower CTR is primarily driven by Desktop receiving a higher share of deep-page, low-position impressions (`/bond-information` 257 desktop imp at pos 70.1 vs. 74 mobile; `https://contractbonding.ca/` 154 desktop imp at pos 52.3 vs. 53 mobile; `/guides/first-time-bonding-facility-bc` 151 desktop imp at pos 33.3 vs. 108 mobile at pos 24.7), plus `/calculators` (1.96% desktop CTR vs. 7.14% mobile CTR) and previously truncated 192–236 char meta descriptions / >60 char titles (fixed in P1).
    - **Core Web Vitals (Playwright on live `https://contractbonding.ca/`):** Both viewports are well within Google's "Good" thresholds — Desktop (`1440×900`): TTFB `12 ms`, FCP `428 ms`, LCP `428 ms`, CLS `0.0088`, Load `309 ms` (5 resources; 2 render-blocking CSS links: Google Fonts `52 ms`, `styles.css` `28 ms`); Mobile (`390×844`): TTFB `14 ms`, FCP `100 ms`, LCP `100 ms`, CLS `0`, Load `76 ms`. Performance is not causing the CTR gap.

- [ ] **Configure GA4 with an Internal Traffic IP filter**
  - GSC does not support IP filtering (and only counts Google Search clicks/impressions, not direct URL visits). When ready to filter team traffic, set up GA4 **Define internal traffic** + **Data filters**.
  - **Note:**
    - **(i) What went wrong:** Cannot configure GA4 Internal Traffic IP filters from this workspace—no GA4 Admin access/credentials or brokerage office IP list are available, and no GA4 measurement tag (`gtag.js` / `G-` ID) is currently installed in any of the 12 HTML files.
    - **(ii) What is needed to fix it:** Create/locate the GA4 property and add the `gtag.js` snippet to all public HTML templates, then in GA4 Admin → Data Streams → Web Stream → Configure tag settings → Define internal traffic (add office IP(s)), and activate the Internal Traffic filter under Admin → Data Settings → Data Filters.

- [ ] **Run Post-Cutover GSC Check-Ins (Day 14 & Day 30)**
  - Re-run the GSC API queries from [01-api-access-and-usage.md](file:///C:/Users/ChaseAddison/Documents/GitHub/Test-Contract-Bonding/notes/google-search-console/01-api-access-and-usage.md) to confirm:
    1. `sitemap.xml` is processed with `0` errors.
    2. Legacy `/guides/*` and `/bid-bonds` URLs transfer rankings cleanly via 301 to the new URLs.
    3. New URLs (`/bid-bonds-bc`, `/performance-and-payment-bonds`, `/bc-electrical-gas-contractor-bond`, `/first-time-contractor-bonding`, `/burnaby-vancouver-surety-bonds`) transition from `URL is unknown to Google` to `Submitted and indexed`.
  - **Note:**
    - **(i) What went wrong:** Day 14 (`2026-12-21`) and Day 30 (`2027-01-06`) post-cutover check-ins cannot be completed on `2026-12-07`, and today's local SEO edits (`calculators.html`, `sitemap.xml`, metadata/content updates) have not yet been deployed to Vercel. Day-0 (`2026-12-07`) baseline: `sitemap.xml` is now downloaded (`isPending: false`, `0` errors, `0` warnings, `9` submitted / `0` indexed); URL Inspection shows `/calculators` (`PASS`, last crawl `2026-11-16`), `/performance-and-payment-bonds`, `/first-time-contractor-bonding`, `/burnaby-vancouver-surety-bonds` (`NEUTRAL | Discovered - currently not indexed`), and `/bid-bonds-bc`, `/bc-electrical-gas-contractor-bond` (`NEUTRAL | URL is unknown to Google`).
    - **(ii) What is needed to fix it:** Deploy the updated repo to Vercel, then re-run the GSC API sitemap & URL Inspection scripts in [01-api-access-and-usage.md](file:///C:/Users/ChaseAddison/Documents/GitHub/Test-Contract-Bonding/notes/google-search-console/01-api-access-and-usage.md) on `2026-12-21` (Day 14) and `2027-01-06` (Day 30).
