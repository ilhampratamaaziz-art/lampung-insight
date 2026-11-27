#!/usr/bin/env node
/**
 * Local production static-export HTTP server for Wave 4G E2E, WCAG, CSP,
 * and Lighthouse verification against `web/out/`.
 * Supports injecting Cloudflare Pages `web/out/_headers` rules when `--with-headers` is set.
 */

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(WEB_ROOT, "out");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".geojson": "application/geo+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".csv": "text/csv; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

const COMPRESSIBLE_EXTS = new Set([
  ".html",
  ".js",
  ".css",
  ".json",
  ".geojson",
  ".svg",
  ".csv",
  ".md",
  ".txt",
  ".xml",
]);

function parseHeadersFile(headersPath) {
  if (!fs.existsSync(headersPath)) return [];
  const rules = [];
  let current = null;
  const lines = fs.readFileSync(headersPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    if (!/^\s/.test(rawLine)) {
      current = { pattern: trimmed, headers: {} };
      rules.push(current);
    } else if (current) {
      const idx = trimmed.indexOf(":");
      if (idx > 0) {
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed.slice(idx + 1).trim();
        current.headers[key] = val;
      }
    }
  }
  return rules;
}

function matchHeaderPattern(pattern, reqPathname) {
  if (pattern === "/*") return true;
  if (pattern.endsWith("/*")) {
    const prefix = pattern.slice(0, -1);
    return reqPathname.startsWith(prefix);
  }
  if (pattern.startsWith("/*.")) {
    const ext = pattern.slice(2);
    return reqPathname.endsWith(ext);
  }
  return reqPathname === pattern;
}

function resolveHeaders(rules, reqPathname, filePath) {
  const out = {};
  const effectivePath = filePath.endsWith(".html") && reqPathname.endsWith("/")
    ? `${reqPathname}index.html`
    : reqPathname;
  for (const rule of rules) {
    if (
      matchHeaderPattern(rule.pattern, reqPathname) ||
      matchHeaderPattern(rule.pattern, effectivePath)
    ) {
      Object.assign(out, rule.headers);
    }
  }
  // Never emit upgrade-insecure-requests on local http://127.0.0.1 loopback server
  // so local Chrome/Lighthouse tests do not rewrite http://127.0.0.1 to https://127.0.0.1
  if (out["Content-Security-Policy"]) {
    out["Content-Security-Policy"] = out["Content-Security-Policy"]
      .replace(/;\s*upgrade-insecure-requests\b/gi, "")
      .replace(/\bupgrade-insecure-requests\s*;?/gi, "")
      .trim();
  }
  return out;
}

const args = process.argv.slice(2);
const portIdx = args.indexOf("--port");
const port = portIdx >= 0 ? Number(args[portIdx + 1]) : 4173;
const withHeaders = args.includes("--with-headers");
const withCompression = args.includes("--compress");

if (!fs.existsSync(OUT_DIR)) {
  console.error(`Static export directory missing: ${OUT_DIR}. Run npm run build first.`);
  process.exit(1);
}

const headerRules = withHeaders
  ? parseHeadersFile(path.join(OUT_DIR, "_headers"))
  : [];

const server = http.createServer((req, res) => {
  try {
    const urlObj = new URL(req.url || "/", `http://127.0.0.1:${port}`);
    let reqPathname = decodeURIComponent(urlObj.pathname);
    let relPath = reqPathname;
    if (relPath.endsWith("/")) relPath += "index.html";
    let filePath = path.join(OUT_DIR, relPath);

    if (!filePath.startsWith(OUT_DIR)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }

    let statusCode = 200;
    if (!fs.existsSync(filePath)) {
      const notFoundPath = path.join(OUT_DIR, "404.html");
      if (fs.existsSync(notFoundPath)) {
        statusCode = 404;
        filePath = notFoundPath;
      } else {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    const extraHeaders = withHeaders
      ? resolveHeaders(headerRules, reqPathname, filePath)
      : {};
    const headers = {
      ...extraHeaders,
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    };

    const rawBuf = fs.readFileSync(filePath);
    const acceptEnc = String(req.headers["accept-encoding"] || "");
    if (withCompression && COMPRESSIBLE_EXTS.has(ext) && rawBuf.length > 1024) {
      if (acceptEnc.includes("br")) {
        const compressed = zlib.brotliCompressSync(rawBuf, {
          params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 },
        });
        headers["Content-Encoding"] = "br";
        headers["Vary"] = "Accept-Encoding";
        res.writeHead(statusCode, headers);
        res.end(compressed);
        return;
      }
      if (acceptEnc.includes("gzip")) {
        const compressed = zlib.gzipSync(rawBuf, { level: 6 });
        headers["Content-Encoding"] = "gzip";
        headers["Vary"] = "Accept-Encoding";
        res.writeHead(statusCode, headers);
        res.end(compressed);
        return;
      }
    }

    res.writeHead(statusCode, headers);
    res.end(rawBuf);
  } catch (err) {
    res.writeHead(500);
    res.end(String(err));
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(
    `[serve-static-out] Serving ${OUT_DIR} at http://127.0.0.1:${port} (headers=${withHeaders}, compress=${withCompression})`
  );
});
