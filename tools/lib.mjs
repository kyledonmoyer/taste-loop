/* Taste loop · shared helpers for tools/votes.mjs and tools/team.mjs. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROUNDS_DIR = path.join(ROOT, "app", "rounds");

export function b64d(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Buffer.from(s, "base64").toString("utf8");
}
/* A Send link (or just its ui= value) → [{ r, y, n, t, note }]. */
export function parse(arg) {
  let v = String(arg || "").trim();
  const m = v.match(/[?&]ui=([^&#\s]+)/);
  if (m) v = m[1];
  const data = JSON.parse(b64d(decodeURIComponent(v)));
  if (!Array.isArray(data)) throw new Error("Not a taste loop link");
  return data;
}
/* The voter name a team link carries (&who=Sam), or "". */
export function whoOf(link) {
  const m = String(link || "").match(/[?&]who=([^&#\s|>]+)/);
  if (!m) return "";
  try { return decodeURIComponent(m[1].replace(/\+/g, " ")).trim(); } catch { return m[1]; }
}

/* Load the round files in a sandbox with a stub registry, to get item names (no DOM needed: items only touch the
   DOM inside init, which never runs here). */
export function loadRounds() {
  const rounds = {};
  const idx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROUNDS_DIR, "index.js"), "utf8"), idx);
  const list = idx.window.TL_ROUNDS || [];
  const reg = { round: (r) => { rounds[r.id] = r; }, icon: () => "", rounds: [] };
  for (const n of list) {
    const f = path.join(ROUNDS_DIR, `round-${n}.js`);
    if (!fs.existsSync(f)) continue;
    const win = { TL: reg, UIR: reg, matchMedia: () => ({ matches: false }) };
    const ctx = { window: win, TL: reg, UIR: reg, matchMedia: win.matchMedia, document: { fonts: null }, console };
    win.window = win;
    try { vm.runInNewContext(fs.readFileSync(f, "utf8"), ctx); } catch (e) { console.error(`(round ${n} didn't load: ${e.message})`); }
  }
  return rounds;
}

