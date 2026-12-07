# Google Analytics 4 (GA4) Setup & MCP Reference

Reference documentation for the `contractbonding.ca` GA4 property, frontend tagging, conversion events, custom dimensions, and workspace MCP integration.

---

## 1. GA4 Account & Property Identifiers

| Setting | Value |
| :--- | :--- |
| **Account** | Contract Bonding (`accounts/395387930`) |
| **Property** | ContractBonding.ca (`properties/538449159`) |
| **Web Data Stream** | `14916086812` (`ContractBonding.ca`) |
| **Measurement ID** | `G-SZY3TB0SC1` |
| **Stream Default URI** | `https://www.contractbonding.ca` |
| **Time Zone / Currency** | `America/Vancouver` / `CAD` |
| **Rollout Annotation** | `GA4 Production Tag & Lead Tracking Rollout` (`2026-12-07`, `GREEN`) |

---

## 2. Frontend Tagging & Production Gating

The GA4 loader snippet is installed right before `</head>` in all **12 public HTML files**:

- `index.html`
- `alberta-prepaid-contractor-bond.html`
- `bc-electrical-gas-contractor-bond.html`
- `bid-bonds-bc.html`
- `burnaby-vancouver-surety-bonds.html`
- `calculators.html`
- `calgary-edmonton-surety-bonds.html`
- `developer-subdivision-bonds.html`
- `first-time-contractor-bonding.html`
- `performance-and-payment-bonds.html`
- `privacy.html`
- `terms.html`

**Exclusions & Gating:**
- **Production-only hostname gate:** `gtag.js` (`G-SZY3TB0SC1`) only loads and initializes when `window.location.hostname` is `contractbonding.ca` or `www.contractbonding.ca`. Traffic on `localhost` and Vercel preview URLs is blocked automatically.
- **Admin portal excluded:** `admin/index.html` intentionally has **no** GA4 tag.

---

## 3. Tracked Events & Custom Dimensions

All custom events are wired in `app.js` using a safe `trackEvent()` helper (which no-ops when `window.gtag` is not loaded).

### Key Events (Conversions)

| Event Name | Counting Method | Trigger in `app.js` |
| :--- | :--- | :--- |
| `generate_lead` | `ONCE_PER_EVENT` | Successful `/api/leads` submission from **Contact Us** (`form_type: "contact"`) or **Apply Now** (`form_type: "apply"`) |
| `checklist_download` | `ONCE_PER_EVENT` | Successful `/api/leads` submission from **Readiness Checklist** (`form_type: "checklist"`) |
| `click_to_call` | `ONCE_PER_SESSION` | Clicks on any `a[href^="tel:"]` link (`phone_number` + `cta_location`) |
| `qualify_lead` | `ONCE_PER_EVENT` | *(Preserved)* Reserved for future CRM offline conversions |
| `close_convert_lead` | `ONCE_PER_EVENT` | *(Preserved)* Reserved for future CRM offline conversions |

### Engagement Events

| Event Name | Trigger in `app.js` |
| :--- | :--- |
| `calculator_complete` | Rate calculator form submit (`#rate-calculator-form`) and **Get Firm Quote** CTA click (`#calc-quote-cta`) |

### Event-Scoped Custom Dimensions

| Parameter Name | Display Name | Values / Notes |
| :--- | :--- | :--- |
| `bond_type` | Bond Type | Selected surety bond category (e.g., `Contract`, `Bid`, `Administrative`, `Other`, `Checklist`) |
| `form_type` | Form Type | `apply`, `contact`, or `checklist` |
| `contract_value_tier` | Contract Value Tier | `<$100k`, `$100k-$500k`, `$500k-$2M`, `$2M+`, or `not_specified` |
| `cta_location` | CTA Location | `top_bar`, `header`, `hero`, `calculator`, `footer`, closest `section[id]`, or `page_body` |

---

## 4. MCP Server & GCP Credentials Reference (Workspace-Only)

| Component | Location / Value |
| :--- | :--- |
| **GCP Project** | `gcloudprojects-contractbonding` |
| **Enabled GCP APIs** | `analyticsadmin.googleapis.com`, `analyticsdata.googleapis.com` |
| **Service Account** | `ga-mcp-editor@gcloudprojects-contractbonding.iam.gserviceaccount.com` (GA4 **Editor** role) |
| **Service Account Key** | `.secrets/ga-mcp-service-account.json` (gitignored via `.gitignore` — **never commit**) |
| **Antigravity Plugin** | `.agents/plugins/google-analytics/plugin.json` & `.agents/plugins/google-analytics/mcp_config.json` |
| **MCP Executable** | `analytics-mcp.exe --allow-write` (`analytics-mcp` v1.1.1) |

---

## 5. Maintenance & Future Reminders

- **New public pages:** Whenever adding a new public `.html` page, copy the production-gated GA4 `<script>` snippet right before `</head>`.
- **Internal Traffic IP filter:** To exclude office/home IPs in GA4, go to **Admin → Data Streams → ContractBonding.ca → Configure tag settings → Show more → Define internal traffic**, add the IP rules, and activate the **Internal Traffic** data filter under **Admin → Data Settings → Data Filters**.
