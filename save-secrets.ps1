<#
.SYNOPSIS
  Interactive helper to store contractbonding.ca secret values in Google Cloud Secret Manager.
.DESCRIPTION
  Prompts for each required secret value (ADMIN_PASSWORD, ADMIN_PASSWORD_CHASE,
  ADMIN_PASSWORD_KEN, ADMIN_PASSWORD_NATHAN, RESEND_API_KEY) and uploads non-empty
  values directly to Google Cloud Secret Manager for project gcloudprojects-contractbonding.
  Never reads or writes .env files.
#>

param(
  [string]$ProjectId = "gcloudprojects-contractbonding"
)

$ErrorActionPreference = "Stop"

$secrets = @(
  "ADMIN_PASSWORD",
  "ADMIN_PASSWORD_CHASE",
  "ADMIN_PASSWORD_KEN",
  "ADMIN_PASSWORD_NATHAN",
  "RESEND_API_KEY"
)

foreach ($name in $secrets) {
  $val = Read-Host "Enter $name (or press Enter to skip)"
  $trimmed = $val.Trim()
  if ($trimmed) {
    $trimmed | gcloud secrets versions add $name --data-file=- --project=$ProjectId
    Write-Host "Saved $name." -ForegroundColor Green
  } else {
    Write-Host "Skipped $name." -ForegroundColor Yellow
  }
}

Write-Host "Done! Tell your assistant when you are ready to deploy." -ForegroundColor Cyan
