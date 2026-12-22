#!/usr/bin/env node
/* Taste loop · read a Send link.
   node tools/votes.mjs "<link or ?ui= value>"          prints every vote and note, by round, with item names
   node tools/votes.mjs "<link>" --save                 also appends it to taste/votes.jsonl (the history the AI learns from)
   node tools/votes.mjs --history                       prints everything in taste/votes.jsonl, newest link winning
   node tools/votes.mjs --status                        every focus: its rounds, items, what's voted, when last sent
   Rounds are grouped by focus (components, backgrounds, one component…). Knobs left on an item (tint, strength,
   the option it was left on) print under it. Calibration items carry { axis, pole }, so their result is also
   printed as a taste profile (one per focus). */
import fs from "node:fs";
import path from "node:path";
import { ROOT, parse, whoOf, loadRounds, focusName, knobText } from "./lib.mjs";

const LOG = path.join(ROOT, "taste", "votes.jsonl");

function report(data, rounds) {
  const out = [];
  const axes = {};
  let lastFocus = null;
  data = data.slice().sort((a, b) => {
    const fa = (rounds[a.r] || {}).focus || "ui", fb = (rounds[b.r] || {}).focus || "ui";
    return fa === fb ? a.r - b.r : (fa === "ui" ? -1 : fb === "ui" ? 1 : fa.localeCompare(fb));
  });
  for (const o of data) {
    const foc = (rounds[o.r] || {}).focus || "ui";
    if (foc !== lastFocus) { out.push(`\n━━ Focus: ${focusName(foc)} (${foc})`); lastFocus = foc; }
    const R = rounds[o.r], name = (id) => {
      const it = R && R.items.find((x) => x.id === +id);
      if (it && it.axis) (axes[(foc === "ui" ? "" : foc + " · ") + it.axis] ||= []).push([it.pole, o.y.includes(+id) ? "keep" : o.n.includes(+id) ? "remove" : "note", (o.t || {})[id] || ""]);
      return it ? it.name : "(unknown item)";
    };
    const total = R ? R.items.length : "?";
    out.push(`\nRound ${o.r}${R && R.title ? ` · ${R.title}` : ""}: ${o.y.length} kept, ${o.n.length} removed of ${total}`);
    const ids = [...new Set([...o.y, ...o.n, ...Object.keys(o.t || {}).map(Number), ...Object.keys(o.k || {}).map(Number), ...Object.keys(o.s || {}).map(Number)])].sort((a, b) => a - b);
    for (const id of ids) {
      const v = o.y.includes(id) ? "KEEP  " : o.n.includes(id) ? "REMOVE" : (o.t || {})[id] ? "NOTE  " : (o.s || {})[id] ? "SHOT  " : "KNOBS ";
      const note = (o.t || {})[id], kn = knobText((o.k || {})[id]), sn = +((o.s || {})[id] || 0);
      /* screenshots travel beside the link as files: taste-r<round>-<item>-<n>.jpg */
      const shots = sn ? Array.from({ length: sn }, (_, i) => `taste-r${o.r}-${String(id).padStart(2, "0")}-${i + 1}.jpg`).join(", ") : "";
      out.push(`  ${v} ${String(id).padStart(2, "0")} ${name(id)}${kn ? `\n         [${kn}]` : ""}${note ? `\n         "${note}"` : ""}${shots ? `\n         screenshot${sn > 1 ? "s" : ""}: ${shots}` : ""}`);
    }
    if (R) {
      const unvoted = R.items.filter((x) => !o.y.includes(x.id) && !o.n.includes(x.id)).map((x) => x.id);
      if (unvoted.length) out.push(`  (not voted yet: ${unvoted.join(", ")})`);
    }
    if (o.note) out.push(`  Round note: "${o.note}"`);
    if (o.a && Object.keys(o.a).length) {
      /* Tune: axes the person dragged at the end of the round (0 = first pole, 1 = second). Their own read: it wins
         over what the calibration votes imply. */
      const poles = {};
      for (const r of Object.values(rounds)) for (const it of r.items || []) if (it.axis && it.pole) (poles[it.axis] ||= []).includes(it.pole) || poles[it.axis].push(it.pole);
      out.push("  Tune (set by hand, wins over the votes):");
      for (const [ax, v] of Object.entries(o.a)) {
        const p = poles[ax] || ["0", "1"], read = v < .4 ? p[0] : v > .6 ? p[1] : "either";
        out.push(`    ${ax.padEnd(10)} ${read}  (${Math.round(v * 100)} of 100 toward ${p[1]})`);
      }
    }
  }
  const ax = Object.keys(axes);
  if (ax.length) {
    out.push("\nCalibration profile");
    for (const a of ax) {
      const keep = axes[a].filter((x) => x[1] === "keep").map((x) => x[0]);
      const drop = axes[a].filter((x) => x[1] === "remove").map((x) => x[0]);
      const read = keep.length === 1 ? keep[0] : keep.length > 1 ? `either (${keep.join(" / ")})` : drop.length > 1 ? "neither" : drop.length ? `not ${drop[0]}` : "no vote";
      const notes = axes[a].filter((x) => x[2]).map((x) => `${x[0]}: "${x[2]}"`).join("; ");
      out.push(`  ${a.padEnd(10)} ${read}${notes ? `   ${notes}` : ""}`);
    }
  }
  return out.join("\n");
}

const args = process.argv.slice(2);
const rounds = loadRounds();
if (args.includes("--status")) {
  /* A hub view: every focus, its rounds, how much is voted (from everything sent so far), when it was last sent. */
  const merged = {}, sentAt = {};
  if (fs.existsSync(LOG)) for (const line of fs.readFileSync(LOG, "utf8").split("\n").filter(Boolean)) {
    const { at, data } = JSON.parse(line);
    for (const o of data) { merged[o.r] = o; sentAt[o.r] = at; }
  }
  const byFocus = {};
  for (const r of Object.values(rounds).sort((a, b) => a.id - b.id)) (byFocus[r.focus] ||= []).push(r);
  if (!Object.keys(byFocus).length) { console.log("No rounds yet."); process.exit(0); }
  for (const [f, rs] of Object.entries(byFocus)) {
    console.log(`\n${focusName(f)} (${f}) · ${rs.length} round${rs.length === 1 ? "" : "s"}`);
    for (const r of rs) {
      const o = merged[r.id], n = r.items.length, v = o ? o.y.length + o.n.length : 0;
      const state = !o ? "not sent yet" : v >= n ? `all voted · ${o.y.length} kept` : `${v} of ${n} voted · ${o.y.length} kept`;
      console.log(`  R${r.id} ${r.title || ""}`.padEnd(40) + ` ${n} items · ${state}${sentAt[r.id] ? ` · sent ${sentAt[r.id].slice(0, 10)}` : ""}`);
    }
  }
  process.exit(0);
}
if (args.includes("--history")) {
  if (!fs.existsSync(LOG)) { console.log("No history yet (taste/votes.jsonl)."); process.exit(0); }
  const merged = {};
  for (const line of fs.readFileSync(LOG, "utf8").split("\n").filter(Boolean)) {
    const { data } = JSON.parse(line);
    for (const o of data) merged[o.r] = o; // a later Send carries everything the browser had, so it replaces the round
  }
  console.log(report(Object.values(merged).sort((a, b) => a.r - b.r), rounds));
  process.exit(0);
}
const link = args.find((a) => !a.startsWith("--"));
if (!link) { console.log('Usage: node tools/votes.mjs "<link>" [--save] | --history | --status'); process.exit(1); }
const data = parse(link);
if (whoOf(link)) console.log(`From ${whoOf(link)} (a team round link: run node tools/team.mjs with everyone's links)`);
console.log(report(data, rounds));
if (args.includes("--save")) {
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), data }) + "\n");
  console.log(`\nSaved to ${path.relative(process.cwd(), LOG)}`);
}
