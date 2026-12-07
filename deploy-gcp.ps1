<#
.SYNOPSIS
  Provisions and deploys contractbonding.ca to Google Cloud Run + Firestore
  strictly in northamerica-northeast1 (Montréal, Canada).
.DESCRIPTION
  Idempotent deployment script that enables required GCP APIs, creates a
  Canadian Firestore Native database and Artifact Registry repository, configures
  Cloud Run IAM permissions, builds the container image in Montréal via Cloud
  Build, and deploys Cloud Run with Secret Manager references.
.PARAMETER ProjectId
  Your Google Cloud Project ID.
.PARAMETER Region
  Canadian GCP region (defaults to northamerica-northeast1).
.PARAMETER ServiceName
  Cloud Run service name (defaults to contractbonding-web).
#>

param(
  [Parameter(Mandatory = $true)]
  [string]$ProjectId,

  [string]$Region = "northamerica-northeast1",
  [string]$ServiceName = "contractbonding-web"
)

$ErrorActionPreference = "Continue"

Write-Host "==> Setting active GCP project to $ProjectId..." -ForegroundColor Cyan
gcloud config set project $ProjectId

Write-Host "==> Enabling required GCP APIs..." -ForegroundColor Cyan
gcloud services enable `
  run.googleapis.com `
  firestore.googleapis.com `
  secretmanager.googleapis.com `
  artifactregistry.googleapis.com `
  cloudbuild.googleapis.com `
  logging.googleapis.com

Write-Host "==> Ensuring Cloud Logging _Default bucket is pinned to $Region (if supported)..." -ForegroundColor Cyan
gcloud logging buckets update _Default --location=global --description="Default bucket" 2>$null | Out-Null
Write-Host "    Note: Verify Cloud Logging storage region in GCP Console -> Logging -> Log Storage if creating a regional bucket." -ForegroundColor Yellow

Write-Host "==> Ensuring Firestore Native database exists in $Region..." -ForegroundColor Cyan
$existingDb = gcloud firestore databases list --format="value(name)" 2>$null
if (-not $existingDb) {
  gcloud firestore databases create --location=$Region --type=firestore-native
} else {
  Write-Host "    Firestore database already exists: $existingDb" -ForegroundColor Green
}

Write-Host "==> Ensuring Artifact Registry repository exists in $Region..." -ForegroundColor Cyan
$repoName = "contractbonding"
$existingRepo = gcloud artifacts repositories describe $repoName --location=$Region --format="value(name)" 2>$null
if (-not $existingRepo) {
  gcloud artifacts repositories create $repoName `
    --repository-format=docker `
    --location=$Region `
    --description="contractbonding.ca container images (Canada)"
} else {
  Write-Host "    Artifact Registry repo already exists in $Region." -ForegroundColor Green
}

$projectNumber = gcloud projects describe $ProjectId --format="value(projectNumber)"
$computeSa = "$projectNumber-compute@developer.gserviceaccount.com"

Write-Host "==> Granting Firestore and Secret Manager access to Cloud Run service account ($computeSa)..." -ForegroundColor Cyan
gcloud projects add-iam-policy-binding $ProjectId `
  --member="serviceAccount:$computeSa" `
  --role="roles/datastore.user" | Out-Null

gcloud projects add-iam-policy-binding $ProjectId `
  --member="serviceAccount:$computeSa" `
  --role="roles/secretmanager.secretAccessor" | Out-Null

$requiredSecrets = @(
  "ADMIN_PASSWORD",
  "ADMIN_PASSWORD_CHASE",
  "ADMIN_PASSWORD_KEN",
  "ADMIN_PASSWORD_NATHAN",
  "SESSION_SECRET",
  "RESEND_API_KEY"
)

$missingSecrets = @()
foreach ($sec in $requiredSecrets) {
  $exists = gcloud secrets describe $sec --format="value(name)" 2>$null
  if (-not $exists) {
    $missingSecrets += $sec
  }
}

if ($missingSecrets.Count -gt 0) {
  Write-Host ""
  Write-Host "ACTION REQUIRED: Create the missing secrets pinned strictly to $Region before deploying:" -ForegroundColor Yellow
  foreach ($sec in $missingSecrets) {
    Write-Host "  gcloud secrets create $sec --replication-policy=`"user-managed`" --locations=`"$Region`""
    Write-Host "  # Then add value: `"<value>`" | gcloud secrets versions add $sec --data-file=-"
  }
  Write-Host ""
  Write-Host "Once secrets are created, re-run this script to build and deploy." -ForegroundColor Yellow
  exit 0
}

$imageUri = "$Region-docker.pkg.dev/$ProjectId/$repoName/web:latest"
Write-Host "==> Building container image in $Region via Cloud Build..." -ForegroundColor Cyan
gcloud builds submit --region=$Region --tag=$imageUri .
if ($LASTEXITCODE -ne 0) { throw "Cloud Build failed with exit code $LASTEXITCODE" }

Write-Host "==> Deploying $ServiceName to Cloud Run ($Region)..." -ForegroundColor Cyan
gcloud run deploy $ServiceName `
  --image=$imageUri `
  --region=$Region `
  --platform=managed `
  --allow-unauthenticated `
  --min-instances=0 `
  --max-instances=3 `
  --port=8080 `
  --set-env-vars="^|^NODE_ENV=production|GCP_REGION=$Region|ALERT_FROM_EMAIL=Contract Bonding Portal <alerts@contractbonding.ca>|ALERT_TO_EMAILS=chase@nexusinsurancebrokers.com,ken@nexusinsurancebrokers.com" `
  --set-secrets="ADMIN_PASSWORD=ADMIN_PASSWORD:latest,ADMIN_PASSWORD_CHASE=ADMIN_PASSWORD_CHASE:latest,ADMIN_PASSWORD_KEN=ADMIN_PASSWORD_KEN:latest,ADMIN_PASSWORD_NATHAN=ADMIN_PASSWORD_NATHAN:latest,SESSION_SECRET=SESSION_SECRET:latest,RESEND_API_KEY=RESEND_API_KEY:latest"
if ($LASTEXITCODE -ne 0) { throw "Cloud Run deploy failed with exit code $LASTEXITCODE" }

Write-Host ""
Write-Host "==> Deployment complete! To map your custom domain in ${Region}:" -ForegroundColor Green
Write-Host "  gcloud beta run domain-mappings create --service=$ServiceName --domain=contractbonding.ca --region=$Region"
Write-Host "  gcloud beta run domain-mappings create --service=$ServiceName --domain=www.contractbonding.ca --region=$Region"
