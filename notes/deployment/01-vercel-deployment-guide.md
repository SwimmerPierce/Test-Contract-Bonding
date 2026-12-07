# Website Deployment Guide (`contractbonding.ca`)

Reference for how deployments work for this repository, why pushes to `main` previously didn't update `contractbonding.ca`, and how to ensure every release goes live smoothly.

---

## 1. Hosting Architecture & Config Files

- **Live Production Host:** **Vercel** (Team `team_GTXN1005yrKKGRqKUUK3uHwV`, region `yul1` Montréal, `cleanUrls: true`).
- **Key Config Files:**
  - `vercel.json` — Clean URLs, legacy SEO `301` redirects, `/admin` → `/admin/index.html` rewrite, and security/noindex headers.
  - `.vercelignore` — Excludes `notes/`, `.secrets/`, `*.md`, etc. from Vercel builds.
  - `.vercel/project.json` — Locally links this directory to `contract-bonding-site` (`prj_1cKcldZbYOzyopKtY5SyHRswZPjK`).
- **Note on GCP Files:** `Dockerfile`, `cloudbuild.yaml`, and `deploy-gcp.ps1` exist in the repository for Cloud Run portability, but live DNS for `contractbonding.ca` points to **Vercel**.

---

## 2. The Two-Vercel-Project Gotcha (What Happened)

There are **two** Vercel projects connected to `SwimmerPierce/Test-Contract-Bonding`:

| Vercel Project | Project ID | Domains | Auto-deploys on `git push` to `main`? |
| :--- | :--- | :--- | :--- |
| **`contract-bonding-site`** *(Production)* | `prj_1cKcldZbYOzyopKtY5SyHRswZPjK` | `contractbonding.ca`, `www.contractbonding.ca` (`301` → apex), `contractbonding.com` (`301` → apex), `www.contractbonding.com` (`301` → apex) | **No** (did not trigger automatically on push) |
| **`test-contract-bonding`** *(Test/Staging)* | `prj_522S1iGpxkY86xMKJIC6x9itAogL` | `test-contract-bonding.vercel.app` only | **Yes** |

**Why this caused confusion:**
1. Pushing to `main` automatically deployed `test-contract-bonding` (`test-contract-bonding.vercel.app`), making it look like the push had deployed.
2. Meanwhile, `contract-bonding-site` (which serves `contractbonding.ca`) stayed on an older commit until a production deployment was explicitly triggered for `prj_1cKcldZbYOzyopKtY5SyHRswZPjK`.
3. **Redeploy API gotcha:** Triggering a redeploy by passing an old `deploymentId` (even with `withLatestCommit: true`) can still re-build the old commit SHA. Always deploy from **`gitSource`** (`type: "github"`, `org: "SwimmerPierce"`, `repo: "Test-Contract-Bonding"`, `ref: "main"`, `target: "production"`) or via `vercel --prod`.

---

## 3. Smooth Deployment Checklist

1. **Test locally:**
   ```powershell
   npm test
   ```
   Confirm `All end-to-end compliance, API, security, and auth tests passed!`.
2. **Commit and push to `main`:**
   ```powershell
   git push origin main
   ```
3. **Deploy to `contract-bonding-site` (Production):**
   - **Option A (Vercel CLI):** Run `vercel --prod` from the repo root (`.vercel/project.json` points to `contract-bonding-site`).
   - **Option B (Vercel Dashboard / MCP):** Trigger a deployment on **`contract-bonding-site`** (`prj_1cKcldZbYOzyopKtY5SyHRswZPjK`) from `SwimmerPierce/Test-Contract-Bonding` branch `main` with target `production`.
4. **Verify live on `https://contractbonding.ca/`:**
   - Check that the `Last-Modified` header and expected HTML/JS changes are live on `https://contractbonding.ca/` and `https://contractbonding.ca/app.js`.
   - Confirm `https://contractbonding.ca/admin` remains excluded from GA4 (`G-SZY3TB0SC1`) and keeps `X-Robots-Tag: noindex, nofollow`.
5. **Notes-only commits:** Changes limited to `notes/` are excluded by `.vercelignore` and do **not** require a Vercel redeploy.

---

## 4. Recommended Permanent Fix

In the **Vercel Dashboard → `contract-bonding-site` → Settings → Git**:
- Ensure `SwimmerPierce/Test-Contract-Bonding` (`main` branch) is connected so pushes to `main` automatically deploy to `contractbonding.ca`.
- Optionally disconnect or delete `test-contract-bonding` (`prj_522S1iGpxkY86xMKJIC6x9itAogL`) if you no longer need a separate staging project.
