#!/usr/bin/env node
/* Taste loop · read a Send link.
   node tools/votes.mjs "<link or ?ui= value>"          prints every vote and note, by round, with item names
   node tools/votes.mjs "<link>" --save                 also appends it to taste/votes.jsonl (the history the AI learns from)
   node tools/votes.mjs --history                       prints everything in taste/votes.jsonl, newest link winning
   Calibration items (round 1) carry { axis, pole }, so their result is also printed as a taste profile. */
import fs from "node:fs";
import path from "node:path";
import { ROOT, parse, whoOf, loadRounds } from "./lib.mjs";

const LOG = path.join(ROOT, "taste", "votes.jsonl");

function report(data, rounds) {
  const out = [];
  const axes = {};
  for (const o of data) {
    const R = rounds[o.r], name = (id) => {
      const it = R && R.items.find((x) => x.id === +id);
      if (it && it.axis) (axes[it.axis] ||= []).push([it.pole, o.y.includes(+id) ? "keep" : o.n.includes(+id) ? "remove" : "note", (o.t || {})[id] || ""]);
      return it ? it.name : "(unknown item)";
    };
    const total = R ? R.items.length : "?";
    out.push(`\nRound ${o.r}${R && R.title ? ` · ${R.title}` : ""}: ${o.y.length} kept, ${o.n.length} removed of ${total}`);
    const ids = [...new Set([...o.y, ...o.n, ...Object.keys(o.t || {}).map(Number)])].sort((a, b) => a - b);
    for (const id of ids) {
      const v = o.y.includes(id) ? "KEEP  " : o.n.includes(id) ? "REMOVE" : "NOTE  ";
      const note = (o.t || {})[id];
      out.push(`  ${v} ${String(id).padStart(2, "0")} ${name(id)}${note ? `\n         "${note}"` : ""}`);
    }
    if (R) {
      const unvoted = R.items.filter((x) => !o.y.includes(x.id) && !o.n.includes(x.id)).map((x) => x.id);
      if (unvoted.length) out.push(`  (not voted yet: ${unvoted.join(", ")})`);
    }
    if (o.note) out.push(`  Round note: "${o.note}"`);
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
if (!link) { console.log('Usage: node tools/votes.mjs "<link>" [--save] | --history'); process.exit(1); }
const data = parse(link);
if (whoOf(link)) console.log(`From ${whoOf(link)} (a team round link: run node tools/team.mjs with everyone's links)`);
console.log(report(data, rounds));
if (args.includes("--save")) {
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), data }) + "\n");
  console.log(`\nSaved to ${path.relative(process.cwd(), LOG)}`);
}
