#!/usr/bin/env node
/**
 * Toggle storage mode in .env without hand-editing.
 *   json     — remove DATABASE_URL → file storage (data/uhmm.json)
 *   postgres — ensure DATABASE_URL exists (placeholder if missing)
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env");
const PLACEHOLDER = "postgresql://USER:PASSWORD@localhost:5432/uhmm";

const mode = process.argv[2];
if (mode !== "json" && mode !== "postgres") {
  console.error("Usage: node scripts/storage-mode.mjs <json|postgres>");
  process.exit(1);
}

let content = "";
try {
  content = fs.readFileSync(envPath, "utf8");
} catch {
  content = "";
}

function stripDatabaseUrl(src) {
  const lines = src.split("\n").filter((line) => !/^\s*DATABASE_URL=/.test(line));
  let out = lines.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
  if (out.length) out += "\n";
  return out;
}

function hasDatabaseUrl(src) {
  return /^\s*DATABASE_URL=\s*\S+/m.test(src);
}

if (mode === "json") {
  if (!fs.existsSync(envPath)) {
    console.log("No .env file — nothing to change. (JSON storage is used when DATABASE_URL is unset.)");
    process.exit(0);
  }
  const next = stripDatabaseUrl(content);
  fs.writeFileSync(envPath, next);
  console.log("Updated .env — removed DATABASE_URL. Restart the server to use JSON file storage (data/uhmm.json).");
  process.exit(0);
}

if (hasDatabaseUrl(content)) {
  console.log(".env already defines DATABASE_URL — not overwriting. Edit the value if needed, then restart the server.");
  process.exit(0);
}

if (!fs.existsSync(envPath)) {
  if (!fs.existsSync(path.join(root, ".env.example"))) {
    console.error("No .env or .env.example — run from backend directory or create .env manually.");
    process.exit(1);
  }
  fs.copyFileSync(path.join(root, ".env.example"), envPath);
  content = fs.readFileSync(envPath, "utf8");
}

const base = stripDatabaseUrl(content);
const addition =
  "# Storage: PostgreSQL (edit USER, PASSWORD, db name)\n" + `DATABASE_URL=${PLACEHOLDER}\n`;
const next = base.length ? `${base.replace(/\n*$/, "\n")}\n${addition}` : addition;
fs.writeFileSync(envPath, next);
console.log(
  "Updated .env — added DATABASE_URL placeholder. Edit credentials for your Postgres instance, then restart the server."
);
