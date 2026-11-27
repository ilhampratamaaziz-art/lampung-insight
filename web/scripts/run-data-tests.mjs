#!/usr/bin/env node
/**
 * Zero-extra-dependency test runner for Lampung Insight Wave 4C.
 * Uses the already-installed TypeScript compiler API to transpile web/lib/data/*.ts
 * into an isolated OS temp directory so the actual TypeScript DAL and 8-gate
 * validation engine are executed directly under Node's built-in `node:test`.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_ROOT = path.resolve(__dirname, "..");
const LIB_DATA_DIR = path.join(WEB_ROOT, "lib", "data");
const GENERATED_DIR = path.join(LIB_DATA_DIR, "generated");

function transpileDataLayerToTemp() {
  const tmpDir = fs.mkdtempSync(
    path.join(os.tmpdir(), "lampung-insight-dal-test-")
  );
  const outLibDir = path.join(tmpDir, "lib", "data");
  const outGenDir = path.join(outLibDir, "generated");
  fs.mkdirSync(outGenDir, { recursive: true });

  // Copy generated JSON payloads into temp module mirror
  for (const file of fs.readdirSync(GENERATED_DIR)) {
    if (file.endsWith(".json")) {
      fs.copyFileSync(
        path.join(GENERATED_DIR, file),
        path.join(outGenDir, file)
      );
    }
  }

  // Transpile every .ts file in web/lib/data/ to ESM .mjs
  const tsFiles = fs
    .readdirSync(LIB_DATA_DIR)
    .filter((f) => f.endsWith(".ts"));

  for (const file of tsFiles) {
    const srcPath = path.join(LIB_DATA_DIR, file);
    const sourceText = fs.readFileSync(srcPath, "utf8");
    const result = ts.transpileModule(sourceText, {
      fileName: srcPath,
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        resolveJsonModule: true,
        esModuleInterop: true,
        isolatedModules: true,
      },
    });

    // Rewrite "@/lib/data/generated/*.json" and "@/lib/data/*" imports for Node ESM
    const rewritten = result.outputText
      .replace(
        /from\s+["']@\/lib\/data\/generated\/([^"']+\.json)["']/g,
        'from "./generated/$1" with { type: "json" }'
      )
      .replace(
        /from\s+["']@\/lib\/data\/([^"']+)["']/g,
        'from "./$1.mjs"'
      );

    const outName = file.replace(/\.ts$/, ".mjs");
    fs.writeFileSync(path.join(outLibDir, outName), rewritten, "utf8");
  }

  return { tmpDir, outLibDir };
}

const { tmpDir, outLibDir } = transpileDataLayerToTemp();

try {
  const testFile = path.join(WEB_ROOT, "tests", "data-integration.test.mjs");
  const run = spawnSync(process.execPath, ["--test", testFile], {
    cwd: WEB_ROOT,
    stdio: "inherit",
    env: {
      ...process.env,
      LAMPUNG_DAL_DIST: outLibDir,
      LAMPUNG_WEB_ROOT: WEB_ROOT,
    },
  });
  process.exitCode = run.status ?? 1;
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
