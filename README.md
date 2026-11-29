# contractbonding.ca — Construction & Surety Bonds Website (Google Cloud Canada)

Full-stack website for **contractbonding.ca** with Trusted Broker Partner **Nexus Insurance Brokers Ltd.** (Burnaby, BC), hosted on **Google Cloud Run** (`northamerica-northeast1` — Montréal, Canada) with **Google Cloud Firestore** (Native Mode, `northamerica-northeast1`) and a password-protected `/admin` lead dashboard.

## Architecture & Files

- [server.js](server.js) — Production Node.js HTTP server for Cloud Run (`0.0.0.0:8080`), enforcing security headers, `/admin` `noindex`/`no-store`, clean URLs, `/healthz`, graceful `SIGTERM` shutdown, and `404` blocking for internal/backend files.
- [dev-server.js](dev-server.js) — Local development server wrapper delegating to [server.js](server.js) on port `3000`.
- [Dockerfile](Dockerfile) & [.dockerignore](.dockerignore) — Alpine Node.js 20 container image for Cloud Run.
- [index.html](index.html), [styles.css](styles.css), [app.js](app.js) — Public website, Surety Bond Rate Calculator, and **Contact Us**, **Apply Now**, and **Checklist** modal forms submitting to `POST /api/leads`.
- [admin/index.html](admin/index.html), [admin/admin.css](admin/admin.css), [admin/admin.js](admin/admin.js) — Password-protected `/admin` dashboard displaying KPI metrics, search/filtering, pipeline status updates, broker supervision sign-off, manual lead entry, and CSV export.
- [api/leads.js](api/leads.js) — API handler for `POST`, `GET`, `PATCH`, and `DELETE` operations on leads.
- [api/auth.js](api/auth.js) — API handler for `/admin` credential verification and signed `HttpOnly` session cookies.
- [lib/db.js](lib/db.js) — Google Cloud Firestore client (`surety_leads` collection with atomic numeric ID counter) plus an automatic `.local-leads.json` fallback when running offline.
- [lib/auth.js](lib/auth.js) — Constant-time password verification, HMAC-SHA256 session token signing, and Firestore-backed IP brute-force rate limiting (`auth_attempts`).
- [lib/email.js](lib/email.js) — Transactional email notifications via Resend (`RESEND_API_KEY`).
- [deploy-gcp.ps1](deploy-gcp.ps1) & [cloudbuild.yaml](cloudbuild.yaml) — Regional deployment automation pinned to `northamerica-northeast1` (Montréal, Canada).
- [vercel.json](vercel.json) — Vercel routing, clean URLs, security headers, `/admin` rewrite, and legacy `contractbonding.ca` 301 SEO redirects.

## Environment Variables & Secrets (Google Cloud Secret Manager)

All production secrets should be stored in **Google Cloud Secret Manager** using **User-Managed Replication pinned strictly to `northamerica-northeast1`**:

| Variable | Description |
| :--- | :--- |
| `ADMIN_PASSWORD` | Master fallback password for `/admin`. |
| `ADMIN_PASSWORD_CHASE`, `ADMIN_PASSWORD_KEN`, `ADMIN_PASSWORD_NATHAN` | Individual broker passwords for `/admin`. |
| `SESSION_SECRET` | Secret key used to sign `/admin` HMAC-SHA256 session cookies. |
| `RESEND_API_KEY` | Resend API key for internal lead alerts & applicant confirmations. |
| `ALERT_FROM_EMAIL` | Verified sender address (e.g., `alerts@contractbonding.ca`). |
| `ALERT_TO_EMAILS` | Comma-separated internal alert recipients. |
| `GCP_REGION` | Set to `northamerica-northeast1`. |
| `GOOGLE_APPLICATION_CREDENTIALS_JSON` | Optional raw or base64-encoded GCP service account JSON key for Firestore persistence on Vercel serverless deployments. |

## Local Development & Testing

Copy [.env.example](.env.example) to `.env` (gitignored) and set your local `ADMIN_PASSWORD`:

```powershell
Copy-Item .env.example .env
npm install
npm start
```

- Public website: `http://localhost:3000/`
- Admin dashboard: `http://localhost:3000/admin`

Run the automated end-to-end API, security header, and authentication test suite (uses local JSON fallback via `USE_LOCAL_STORE=true`):

```powershell
npm test
```

Test the production Docker container locally:

```powershell
docker build -t contractbonding-gcp .
docker run --rm -p 8080:8080 -e ADMIN_PASSWORD=local-test-password contractbonding-gcp
```

## Deploying to Google Cloud (Montréal, Canada)

Run the provisioning & deployment script from PowerShell after authenticating with `gcloud auth login`:

```powershell
.\deploy-gcp.ps1 -ProjectId <YOUR_GCP_PROJECT_ID>
```

On first run, the script enables the required APIs, creates the `northamerica-northeast1` Firestore Native database and Artifact Registry repository, and prints the exact `gcloud secrets create` commands to store your secrets in Montréal before deploying Cloud Run.
