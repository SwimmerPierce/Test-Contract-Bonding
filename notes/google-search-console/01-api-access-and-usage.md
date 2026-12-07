# Google Search Console (GSC) API Access — `contractbonding.ca`

Reference guide for humans and AI assistants accessing Google Search Console data for `contractbonding.ca` via the local GCP service account.

---

## Configuration Summary

| Setting | Value |
|---|---|
| **GSC Property** | `sc-domain:contractbonding.ca` |
| **GSC Permission Level** | `siteFullUser` (Full User) |
| **GCP Project** | `gcloudprojects-contractbonding` (Project Number `161500992001`) |
| **Enabled API** | `searchconsole.googleapis.com` |
| **Service Account** | `gsc-reader@gcloudprojects-contractbonding.iam.gserviceaccount.com` |
| **Local Credentials File** | `.secrets/gsc-service-account.json` (gitignored via `.secrets/` in `.gitignore`) |

> [!CAUTION]
> Never commit `.secrets/gsc-service-account.json` or paste its private key into notes, code, or prompts.

---

## OAuth Scopes

- **Read-only** (Search Analytics, listing sites/sitemaps, URL Inspection):
  `https://www.googleapis.com/auth/webmasters.readonly`
- **Full** (includes submitting/deleting sitemaps):
  `https://www.googleapis.com/auth/webmasters`

---

## Ready-to-Run Node.js Examples

`google-auth-library` is already installed in `node_modules/` (as a transitive dependency of `@google-cloud/firestore`), so these scripts work directly from the repo root.

### 1. Verify Access & List Properties

```powershell
node -e "const {GoogleAuth}=require('google-auth-library'); (async()=>{ const auth=new GoogleAuth({keyFile:'.secrets/gsc-service-account.json', scopes:['https://www.googleapis.com/auth/webmasters.readonly']}); const client=await auth.getClient(); const res=await client.request({url:'https://www.googleapis.com/webmasters/v3/sites'}); console.log(JSON.stringify(res.data, null, 2)); })().catch(e=>{console.error(e.response?.data||e.message); process.exit(1);});"
```

### 2. Query Search Analytics (Top Pages & Queries — Last 28 Days)

Change `dimensions` to `['page']`, `['query']`, or `['query', 'page']`:

```powershell
node -e "const {GoogleAuth}=require('google-auth-library'); (async()=>{ const auth=new GoogleAuth({keyFile:'.secrets/gsc-service-account.json', scopes:['https://www.googleapis.com/auth/webmasters.readonly']}); const client=await auth.getClient(); const fmt=d=>d.toISOString().slice(0,10); const end=new Date(); const start=new Date(Date.now()-28*86400*1000); const res=await client.request({url:'https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Acontractbonding.ca/searchAnalytics/query', method:'POST', data:{startDate:fmt(start), endDate:fmt(end), dimensions:['query','page'], rowLimit:25}}); console.log(JSON.stringify(res.data, null, 2)); })().catch(e=>{console.error(e.response?.data||e.message); process.exit(1);});"
```

### 3. List or Submit Sitemaps

**List sitemaps:**

```powershell
node -e "const {GoogleAuth}=require('google-auth-library'); (async()=>{ const auth=new GoogleAuth({keyFile:'.secrets/gsc-service-account.json', scopes:['https://www.googleapis.com/auth/webmasters.readonly']}); const client=await auth.getClient(); const res=await client.request({url:'https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Acontractbonding.ca/sitemaps'}); console.log(JSON.stringify(res.data, null, 2)); })().catch(e=>{console.error(e.response?.data||e.message); process.exit(1);});"
```

**Submit `sitemap.xml`** (requires the `webmasters` scope):

```powershell
node -e "const {GoogleAuth}=require('google-auth-library'); (async()=>{ const auth=new GoogleAuth({keyFile:'.secrets/gsc-service-account.json', scopes:['https://www.googleapis.com/auth/webmasters']}); const client=await auth.getClient(); const feedpath=encodeURIComponent('https://contractbonding.ca/sitemap.xml'); const res=await client.request({url:'https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Acontractbonding.ca/sitemaps/'+feedpath, method:'PUT'}); console.log('STATUS:', res.status); })().catch(e=>{console.error(e.response?.data||e.message); process.exit(1);});"
```

### 4. URL Inspection API

Check indexing status, canonical URL, and last crawl time for a specific URL:

```powershell
node -e "const {GoogleAuth}=require('google-auth-library'); (async()=>{ const auth=new GoogleAuth({keyFile:'.secrets/gsc-service-account.json', scopes:['https://www.googleapis.com/auth/webmasters.readonly']}); const client=await auth.getClient(); const res=await client.request({url:'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', method:'POST', data:{inspectionUrl:'https://contractbonding.ca/', siteUrl:'sc-domain:contractbonding.ca'}}); console.log(JSON.stringify(res.data, null, 2)); })().catch(e=>{console.error(e.response?.data||e.message); process.exit(1);});"
```

---

## Setting Up on a New Machine / Key Rotation

If `.secrets/gsc-service-account.json` is missing on a new machine (or when rotating keys), generate a new key using `gcloud` (authenticated as `chasepaddison@gmail.com` or another project owner):

```powershell
New-Item -ItemType Directory -Force -Path .secrets | Out-Null
gcloud iam service-accounts keys create .secrets/gsc-service-account.json `
  --iam-account=gsc-reader@gcloudprojects-contractbonding.iam.gserviceaccount.com `
  --project=gcloudprojects-contractbonding
```

When rotating, list existing keys and delete the old key ID in GCP IAM so stale keys do not linger:

```powershell
gcloud iam service-accounts keys list `
  --iam-account=gsc-reader@gcloudprojects-contractbonding.iam.gserviceaccount.com `
  --project=gcloudprojects-contractbonding
```

---

## Operational Notes

- **No IP filtering in GSC:** Google Search Console does not support IP address filtering in either the UI or API. Direct URL/bookmark visits do not appear in GSC (only Google Search impressions and clicks are recorded). To exclude internal team traffic by IP, configure an **Internal Traffic** filter in Google Analytics 4 (GA4).
- **Sitemaps:** No sitemaps were registered in GSC as of initial API setup (`2026-12-07`).
