import fs from "node:fs";
import path from "node:path";

export function readWorkbook(inputPath) {
  return JSON.parse(fs.readFileSync(inputPath, "utf8"));
}

export function getSheetRows(workbook, sheetName) {
  const sheet = workbook?.sheets?.[sheetName];
  if (!sheet) return [];
  if (Array.isArray(sheet)) return sheet;
  if (Array.isArray(sheet.rows)) return sheet.rows;
  return [];
}

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

export function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function slug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function listify(value) {
  return String(value || "")
    .split(/[;,|]+/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function normalizeActId(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^ACT-\d+$/i.test(raw)) {
    const n = raw.match(/\d+/)?.[0] || "1";
    return `ACT-${n.padStart(2, "0")}`;
  }
  const m = raw.match(/act\s*(\d+)/i);
  if (m) return `ACT-${String(m[1]).padStart(2, "0")}`;
  return raw;
}

export function uniqueBy(items, key) {
  const seen = new Set();
  const out = [];
  for (const item of items || []) {
    const val = item?.[key];
    if (!val || seen.has(val)) continue;
    seen.add(val);
    out.push(item);
  }
  return out;
}
