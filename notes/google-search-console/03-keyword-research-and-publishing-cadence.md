# Keyword Research & Publishing Cadence (`contractbonding.ca`)

> **Operated by:** Nexus Insurance Brokers Ltd.  
> **Last Updated:** 2026-12-07

---

## 1. Publishing Cadence & Why We Avoid Multiple Revisions Per Day

Pushing multiple live revisions to the same pages in a single day creates unnecessary SEO and Google Search Console (GSC) friction:

- **Ranking Volatility & Delayed Stabilization:** Repeatedly changing `<title>`, `<meta name="description">`, `<h1>`, or core page copy within hours forces Googlebot to re-process the page multiple times, extending ranking fluctuations before positions settle.
- **Lost Attribution:** If you make several live SEO edits in one day (or across consecutive days), it becomes impossible to tell which change improved or hurt impressions, CTR, or average position in GSC.
- **Crawl Budget & Indexing Quota Waste:** Repeatedly triggering deployments and manual GSC *Request Indexing* submissions can hit daily GSC inspection/indexing quotas and signal unstable page content.
- **Spam/Manipulation Risk on Rapid Metadata Churn:** Frequent rapid-fire title/keyword tweaks on commercial landing pages can trigger quality re-evaluations or temporary suppression until the page stabilizes.

### Team Publishing Rule
1. **Batch edits in local Git commits** — iterate and test locally (`node test-suite.js` + JSON-LD validation) without pushing every small tweak to production.
2. **Push at most once per scheduled release window** (e.g., max 1 batched deploy per day, or 1–2 SEO batches per week).
3. **Wait 2–4 weeks of GSC data** before modifying the same page's `<title>`, `<h1>`, or primary keyword targeting again, so impressions and CTR have time to stabilize.

---

## 2. Keyword Research

### (i) Current Status (as of 2026-12-07)

- **Dataset Analyzed:** Merged 4 Google Keyword Planner CSV exports (`1,027` unique clean surety/bond keywords; `54` with live CAD CPC bid data).
- **Google Ads Account Limitation:** Without active ad spend on the Google Ads account, Keyword Planner returns rounded search-volume buckets (`50`, `500`, `5000`) and blank monthly breakdown columns. We therefore use **Top of Page Bid (CAD CPC)** and **Competition (indexed value)** as our primary indicators of commercial buyer intent.
- **On-Page Implementation Completed (Local Commit `d10bbe2`, Unpushed):**
  - `index.html` — Targeted `construction bonds`, `contractor bonding`, `surety bond insurance`, `surety bond broker`, and `licensed, bonded, and insured`; added 3-card broker value-prop grid (`surety companies in Canada`, bundled CGL/Builders Risk + bonding, commercial & licence bonds).
  - `burnaby-vancouver-surety-bonds.html` — Refocused title, meta description, and `<h1>` to lead with `Surety Bonds Vancouver & Burnaby` and `Surety Bond BC`.
  - `calgary-edmonton-surety-bonds.html` — Reinforced `Surety Bonds Alberta`, `Edmonton`, and `Calgary` construction bonding terms.
  - `bid-bonds-bc.html` — Targeted `10% bid bond`, `bid bond cost`, `bid bond canada`, and `bid bond surety`; added a 10% Bid Bond cost FAQ card and matching `FAQPage` JSON-LD.
  - `performance-and-payment-bonds.html` — Added a `#maintenance-completion-bonds` section covering **Maintenance Bonds**, **Construction Completion Bonds**, and **CCDC 221 Performance Bond Cost & Rates**.
  - `calculators.html` — Added a **$10K–$1M Estimated Surety Bond Cost** reference table and a `"How much does it cost to get bonded and insured as a contractor?"` FAQ card + `FAQPage` JSON-LD (referencing partner brokerages for bundled commercial insurance).
  - `first-time-contractor-bonding.html` — Updated title, meta description, and hero copy for `get licensed, bonded, and insured` and `contractor bonding and insurance`; confirmed `/assets/first-time-bonding-readiness-checklist.pdf` is live and downloadable via `#checklist-modal`.
- **Verification:** `node test-suite.js` and JSON-LD validation passed across all 7 edited pages. Changes are intentionally held locally on `main` (`d10bbe2`) until the next scheduled push window.

---

### (ii) How to Do Keyword Research (Repeatable Process)

1. **In Google Keyword Planner (`Tools -> Planning -> Keyword Planner`):**
   - Select **Discover new keywords** -> **Start with keywords** (do **not** use *Start with a website*, which pulls generic auto/ICBC/personal insurance noise).
   - Never use single broad words like `insurance`, `contract`, or `gas` as standalone seeds.
   - Set **Location** to **Canada** (or **British Columbia + Alberta** combined) so niche B2B bond queries have enough auction volume to show CPC bids and competition scores.
   - Set **Date range** to **Last 12 months**.

2. **Use Focused 10-Seed Batches:**
   - **Batch 1 (Contract Bonding):** `bid bond`, `performance bond`, `labour and material payment bond`, `contract surety bond`, `construction bond`, `contractor bonding`, `first time contractor bonding`, `subdivision bond`, `maintenance bond`, `surety bond broker`
   - **Batch 2 (Licence & Local):** `alberta prepaid contractor bond`, `bc electrical contractor bond`, `gas contractor bond bc`, `surety bond bc`, `surety bond alberta`, `surety bond vancouver`, `surety bond calgary`, `surety bond edmonton`, `contractor license bond canada`, `surety bond cost`

3. **Export & Clean:**
   - Click **Download -> `.csv`** without re-saving in Excel (preserves Google's UTF-16 TSV structure).
   - Filter to keywords containing `bond` or `surety`, and exclude unrelated terms (`bail`, `james`, `savings`, `treasury`, `government bond`, `municipal bond`, `corporate bond`, `fidelity`, `employee dishonesty`, `notary`, `chemical`, `hair`, `adhesive`, etc.).
   - Rank candidates by **Avg. monthly searches** -> **Top of page bid (high range, CAD)** -> **Competition (indexed value)**.

4. **Optional Future Automation:**
   - If live programmatic keyword lookups are needed later, connect the **DataForSEO MCP** (`dataforseo-mcp-server`, pay-as-you-go credits) or **Google Ads API / MCP** (requires Google Cloud project with **Explorer** or higher production access; Test access cannot pull live Keyword Planner data).

---

### (iii) Goals and Planning

- **Primary Goal:** Generate high-converting commercial surety and construction bonding leads for Nexus Insurance Brokers Ltd. by prioritizing high-CPC transactional terms over broad informational traffic.
- **Core Validated Keyword Clusters:**
  - **Head & Construction Terms:** `construction bond` ($5.94–$22.98 CPC, 500/mo), `surety bonds` ($5.80–$16.18, 500/mo), `contractor bonding` ($0.86–$14.82), `contractor bonding and insurance company` (Comp 100).
  - **"Bonding & Insurance" Crossover (Highest CPCs):** `license and bond insurance` / `licensed bonded and insured` ($8.58–$37.26), `bonding insurance` ($8.19–$31.69), `business bonding` ($6.11–$31.24), `surety bond insurance` ($5.78–$25.64), `commercial bond insurance` ($6.13–$22.21).
  - **Local Geo Intent:** `surety bond alberta` ($6.03–$26.97), `surety bond bc` ($5.34–$21.22), `surety bond edmonton` ($11.10–$20.35), `surety bond vancouver` (50/mo), `construction bonding alberta` (Comp 57).
  - **Bottom-of-Funnel Product & Cost Terms:** `10% bid bond` (Comp 71), `bid bond cost` (Comp 43), `maintenance bond` ($4.94–$14.40), `construction completion bond` (Comp 86), `surety bond cost` ($2.77–$10.75), `$50000 surety bond` (Comp 50), `75000 surety bond cost` (Comp 43).
- **Planned Next Steps:**
  1. **Scheduled Deploy:** Push commit `d10bbe2` in the next single batched release window.
  2. **2–4 Week GSC Monitoring:** Track impressions, CTR, and average position on the 7 updated pages via GSC before making further title/H1 adjustments.
  3. **New Hub Page Evaluation:** Consider building a dedicated **Commercial & Licence Bonds Hub** page to capture `license and bond insurance` ($37.26) and `commercial bond insurance` ($22.21), linking into `bc-electrical-gas-contractor-bond.html` and `alberta-prepaid-contractor-bond.html`.
  4. **Alberta Sitemap Un-gating:** Once Alberta AIC licensing/routing is cleared, un-comment `alberta-prepaid-contractor-bond` and `calgary-edmonton-surety-bonds` in `sitemap.xml`.
  5. **Exact Volume Refresh:** Once Google Ads campaigns have active spend, re-run the Batch 1 & Batch 2 exports to replace bucketed volumes (`50`/`500`) with exact monthly search counts.
