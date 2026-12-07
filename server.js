/**
 * File: server.js
 * Description: Production Node.js HTTP server for contractbonding.ca on Google Cloud Run
 *              (northamerica-northeast1, Montréal, Canada). Serves static HTML/CSS/JS/PDF
 *              assets with clean URLs, enforces security and /admin headers, blocks internal
 *              backend/config files, exposes /healthz, and routes /api/leads and /api/auth.
 * Dependencies: Node.js built-ins (http, fs, path), ./api/leads, ./api/auth.
 * Role: Primary production entrypoint (CMD ["node", "server.js"]) and shared HTTP server
 *       used by dev-server.js and test-suite.js.
 */

"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const leadsHandler = require("./api/leads");
const authHandler = require("./api/auth");

const PORT = Number(process.env.PORT || 8080);
const HOST = "0.0.0.0";
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

const LEGACY_REDIRECTS = new Map([
  ["/bid-bonds", "/bid-bonds-bc"],
  ["/performance-bonds", "/performance-and-payment-bonds"],
  ["/labor-material-bonds", "/performance-and-payment-bonds"],
  ["/maintenance-bonds", "/performance-and-payment-bonds"],
  ["/supply-bonds", "/performance-and-payment-bonds"],
  ["/subdivision-bonds", "/developer-subdivision-bonds"],
  ["/bonding-facility", "/first-time-contractor-bonding"],
  ["/license-and-permit-bonds", "/bc-electrical-gas-contractor-bond"],
  ["/guides", "/first-time-contractor-bonding"],
  ["/guides/bc-public-tender-bonding-guide", "/bid-bonds-bc"],
  ["/guides/first-time-bonding-facility-bc", "/first-time-contractor-bonding"],
  ["/guides/technical-safety-bc-bond", "/bc-electrical-gas-contractor-bond"],
  ["/guides/subcontractor-bonding-vancouver", "/burnaby-vancouver-surety-bonds"],
  ["/bond-information", "/#what-is-bonding"],
  ["/calculators", "/#calculator"],
  ["/contact", "/"],
  ["/privacy-policy", "/privacy"],
  ["/terms-of-service", "/terms"],
]);

const BLOCKED_PREFIXES = ["/api", "/lib", "/notes", "/node_modules", "/scripts"];
const BLOCKED_EXACT_PATHS = new Set([
  "/package.json",
  "/package-lock.json",
  "/server.js",
  "/dev-server.js",
  "/test-suite.js",
  "/Dockerfile",
  "/vercel.json",
  "/cloudbuild.yaml",
  "/deploy-gcp.ps1",
]);

function applySecurityHeaders(req, res, pathname) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  if (req.headers["x-forwarded-proto"] === "https") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  }
}

function isBlockedPath(pathname) {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.some((seg) => seg.startsWith("."))) {
    return true;
  }

  const lower = pathname.toLowerCase();
  if (lower.endsWith(".md")) {
    return true;
  }

  if (BLOCKED_EXACT_PATHS.has(pathname) || BLOCKED_EXACT_PATHS.has(lower)) {
    return true;
  }

  for (const prefix of BLOCKED_PREFIXES) {
    if (lower === prefix || lower.startsWith(`${prefix}/`)) {
      return true;
    }
  }

  return false;
}

function createServer() {
  return http.createServer(async (req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(parsedUrl.pathname);

    applySecurityHeaders(req, res, pathname);

    if (pathname === "/healthz") {
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      return res.end(
        JSON.stringify({
          ok: true,
          status: "healthy",
          region: process.env.GCP_REGION || "northamerica-northeast1",
        })
      );
    }

    if (pathname === "/api/leads") {
      return leadsHandler(req, res);
    }
    if (pathname === "/api/auth") {
      return authHandler(req, res);
    }

    const normalizedRedirectKey = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const redirectTarget = LEGACY_REDIRECTS.get(normalizedRedirectKey);
    if (redirectTarget) {
      res.statusCode = 301;
      res.setHeader("Location", redirectTarget);
      return res.end();
    }

    if (isBlockedPath(pathname)) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      return res.end("Not Found");
    }

    let relativePath = pathname;
    if (relativePath === "/") {
      relativePath = "/index.html";
    } else if (relativePath === "/admin" || relativePath === "/admin/") {
      relativePath = "/admin/index.html";
    }

    const safePath = path.normalize(path.join(ROOT, relativePath));
    if (!safePath.startsWith(ROOT + path.sep) && safePath !== ROOT) {
      res.statusCode = 403;
      return res.end("Forbidden");
    }

    let resolvedPath = safePath;
    if (!fs.existsSync(resolvedPath) && !path.extname(resolvedPath)) {
      const htmlCandidate = `${resolvedPath}.html`;
      if (fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
        resolvedPath = htmlCandidate;
      }
    }

    if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isFile()) {
      const ext = path.extname(resolvedPath).toLowerCase();
      res.statusCode = 200;
      res.setHeader("Content-Type", MIME_TYPES[ext] || "application/octet-stream");
      return fs.createReadStream(resolvedPath).pipe(res);
    }

    res.statusCode = 404;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Not Found");
  });
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

module.exports = { createServer };
