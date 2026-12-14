#!/usr/bin/env node
/**
 * Create backend/.env from .env.example if .env does not exist.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env");
const examplePath = path.join(root, ".env.example");

if (fs.existsSync(envPath)) {
  console.log(".env already exists — leaving it unchanged.");
  process.exit(0);
}
if (!fs.existsSync(examplePath)) {
  console.error("Missing .env.example — cannot init.");
  process.exit(1);
}
fs.copyFileSync(examplePath, envPath);
console.log("Created .env from .env.example — edit DATABASE_URL or leave unset for JSON storage.");
