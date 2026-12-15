#!/usr/bin/env node
/* Taste loop · team rounds: Alignment and consensus.
   Everyone votes the same round on their own computer and taps Send; their link carries their name (&who=Sam).
   They paste it in one shared place (a Slack thread, a GitHub issue, a doc). The lead hands every link to this:

   node tools/team.mjs "<link>" "<link>" …          links as arguments
   node tools/team.mjs --file links.txt             any text with links in it (a pasted Slack thread is fine)
   node tools/team.mjs --issue owner/repo#12        every link in a GitHub issue's body and comments
   pbpaste | node tools/team.mjs                    links on stdin

   --round N        which round (default: the newest round anyone voted in; rounds of every focus count)
   --expect 5       or --expect "Sam,Ana,Lee": holds the results back until everyone is in (stays blind)
   --now            show results even if someone's missing
   --no-write       print only; otherwise also writes taste/team/round-N-alignment.md + .html

   The same person sending twice: their later link wins. A link without &who= is named after the issue comment's
   author, or "Voter N". Nothing here writes to taste/profile.md: team calls go in only after the team agrees. */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, parse, whoOf, loadRounds } from "./lib.mjs";

const argv = process.argv.slice(2);
const flag = (k) => argv.includes(k);
const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const TAKES = new Set(["--round", "--expect", "--file", "--issue"]);
const positional = argv.filter((a, i) => !a.startsWith("--") && !TAKES.has(argv[i - 1]));

/* ───── Collect links ───── */
const LINK = /(?:https?:\/\/\S*?)?[?&]ui=[A-Za-z0-9_\-%]+(?:[&][^\s<>|)\]"'`]*)?/g;
function linksIn(text, author) {
  const out = [];
  for (const m of String(text || "").matchAll(LINK)) out.push({ link: m[0], author });
  return out;
}

async function issueComments(ref) {
  const m = String(ref).match(/^(?:https?:\/\/github\.com\/)?([\w.-]+)\/([\w.-]+)(?:#|\/issues\/|\/pull\/)(\d+)/);
  if (!m) throw new Error(`Can't read "${ref}". Use owner/repo#12 or the issue's URL.`);
  const [, owner, repo, num] = m;
  const base = `repos/${owner}/${repo}/issues/${num}`;
  const get = async (p) => {
    try { return JSON.parse(execFileSync("gh", ["api", p], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); }
    catch {
      const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
      const res = await fetch(`https://api.github.com/${p}`, { headers: { Accept: "application/vnd.github+json", ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
      if (!res.ok) throw new Error(`GitHub said ${res.status} for ${owner}/${repo}#${num}. Private repo? Install gh and sign in, or set GITHUB_TOKEN.`);
      return res.json();
    }
  };
  const issue = await get(base);
  const out = [{ author: issue.user && issue.user.login, body: issue.body }];
  for (let page = 1; page < 50; page++) {
    const batch = await get(`${base}/comments?per_page=100&page=${page}`);
    out.push(...batch.map((c) => ({ author: c.user && c.user.login, body: c.body })));
    if (batch.length < 100) break;
  }
  return out;
}

const found = [];
for (const a of positional) found.push(...linksIn(a));
if (opt("--file")) found.push(...linksIn(fs.readFileSync(opt("--file"), "utf8")));
if (opt("--issue")) for (const c of await issueComments(opt("--issue"))) found.push(...linksIn(c.body, c.author));
if (!positional.length && !opt("--file") && !opt("--issue") && !process.stdin.isTTY) {
  try { found.push(...linksIn(fs.readFileSync(0, "utf8"))); } catch { /* no stdin */ }
}
if (!found.length) {
  console.log('No taste loop links found. Usage: node tools/team.mjs "<link>" "<link>" … | --file links.txt | --issue owner/repo#12');
  process.exit(1);
}

/* ───── One entry per voter (a later link from the same person replaces their earlier rounds) ───── */
const voters = new Map(); // key → { name, rounds: { r: o } }
let anon = 0;
for (const { link, author } of found) {
  let data;
  try { data = parse(link); } catch { console.error(`(skipped a link that didn't read: ${link.slice(0, 60)}…)`); continue; }
  const name = whoOf(link) || author || `Voter ${++anon}`;
  const key = name.toLowerCase();
  const v = voters.get(key) || { name, rounds: {} };
  for (const o of data) v.rounds[o.r] = o;
  voters.set(key, v);
}
const all = [...voters.values()];
const rounds = loadRounds();
const voted = (o) => o && ((o.y || []).length + (o.n || []).length) > 0; // a round with only knobs or notes isn't the round
const roundId = +opt("--round") || Math.max(...all.flatMap((v) => Object.keys(v.rounds).filter((r) => voted(v.rounds[r])).map(Number)), ...(all.some((v) => Object.values(v.rounds).some(voted)) ? [] : all.flatMap((v) => Object.keys(v.rounds).map(Number))));
const R = rounds[roundId];
const people = all.filter((v) => v.rounds[roundId]);
const without = all.filter((v) => !v.rounds[roundId]).map((v) => v.name);

/* ───── Blind until everyone's in ───── */
const exp = opt("--expect");
let missing = [];
if (exp) {
  if (/^\d+$/.test(exp)) { if (people.length < +exp) missing = [`${+exp - people.length} more`]; }
  else {
    const have = new Set(people.map((p) => p.name.toLowerCase()));
    missing = exp.split(",").map((s) => s.trim()).filter((s) => s && !have.has(s.toLowerCase()));
  }
}
console.log(`Round ${roundId}${R && R.title ? ` · ${R.title}` : ""}: in from ${people.map((p) => p.name).join(", ") || "nobody"}${without.length ? ` (no round ${roundId} from ${without.join(", ")})` : ""}`);
if (missing.length && !flag("--now")) {
  console.log(`Still waiting on: ${missing.join(", ")}. Results stay hidden until everyone's in (--now to show them anyway).`);
  process.exit(2);
}
if (people.length < 2) { console.log("Need at least two people's links for this round."); process.exit(1); }

/* ───── Tally every item ───── */
const ids = R ? R.items.map((x) => x.id)
  : [...new Set(people.flatMap((p) => { const o = p.rounds[roundId]; return [...o.y, ...o.n, ...Object.keys(o.t || {}).map(Number)]; }))].sort((a, b) => a - b);
const itemOf = (id) => (R && R.items.find((x) => x.id === id)) || { id, name: "(unknown item)" };
const rows = ids.map((id) => {
  const it = itemOf(id), row = { id, name: it.name, kind: it.kind || "", axis: it.axis, pole: it.pole, keep: [], remove: [], skip: [], notes: [] };
  for (const p of people) {
    const o = p.rounds[roundId], note = (o.t || {})[id];
    if (o.y.includes(id)) row.keep.push(p.name); else if (o.n.includes(id)) row.remove.push(p.name); else row.skip.push(p.name);
    if (note) row.notes.push({ who: p.name, side: o.y.includes(id) ? "keep" : o.n.includes(id) ? "remove" : "note", note });
  }
  const k = row.keep.length, d = row.remove.length;
  row.voted = k + d;
  row.gap = k && d ? 1 - Math.abs(k - d) / (k + d) : 0; // 1 = an even split, 0 = everyone agrees
  row.weight = row.gap * (row.voted / people.length); // an even split among everyone outranks one among two
  return row;
});
const enough = rows.filter((r) => r.voted >= 2);
const thin = rows.filter((r) => r.voted < 2);
const ship = enough.filter((r) => !r.remove.length);
const kill = enough.filter((r) => !r.keep.length);
const split = enough.filter((r) => r.keep.length && r.remove.length)
  .sort((a, b) => b.weight - a.weight || b.voted - a.voted || b.notes.length - a.notes.length || a.id - b.id);
const reconcile = ship.filter((r) => r.notes.length >= 2);
const pct = enough.length ? Math.round(((ship.length + kill.length) / enough.length) * 100) : 0;

/* Calibration: each person's read of each axis (same reading as votes.mjs). */
const axes = {};
for (const r of rows) if (r.axis) (axes[r.axis] ||= []).push(r);
const readAxis = (list, who) => {
  const keep = list.filter((r) => r.keep.includes(who)).map((r) => r.pole);
  const drop = list.filter((r) => r.remove.includes(who)).map((r) => r.pole);
  return keep.length === 1 ? keep[0] : keep.length > 1 ? "either" : drop.length > 1 ? "neither" : drop.length ? `not ${drop[0]}` : "–";
};
const axisRows = Object.entries(axes).map(([axis, list]) => {
  const reads = people.map((p) => readAxis(list, p.name));
  const voted = reads.filter((x) => x !== "–");
  return { axis, reads, aligned: voted.length >= 2 && new Set(voted).size === 1 };
});

/* Lone votes: someone alone on their side while at least two others went the other way. */
const lone = people.map((p) => ({
  name: p.name,
  items: split.filter((r) => (r.keep.length === 1 && r.keep[0] === p.name && r.remove.length >= 2) || (r.remove.length === 1 && r.remove[0] === p.name && r.keep.length >= 2))
    .map((r) => ({ r, side: r.keep.includes(p.name) ? "kept" : "removed" })),
})).filter((x) => x.items.length);
const roundNotes = people.map((p) => ({ who: p.name, note: p.rounds[roundId].note })).filter((x) => x.note);
const unfinished = people.map((p) => ({ who: p.name, n: rows.filter((r) => r.skip.includes(p.name)).length })).filter((x) => x.n);

/* ───── Markdown ───── */
const pad = (n) => String(n).padStart(2, "0");
const tag = (r) => `${pad(r.id)} ${r.name}`;
const tally = (r) => `${r.keep.length} keep · ${r.remove.length} remove${r.skip.length ? ` · ${r.skip.length} didn't vote` : ""}`;
const md = [];
md.push(`# Alignment and consensus · Round ${roundId}${R && R.title ? `: ${R.title}` : ""}`, "");
md.push(`${people.length} people: ${people.map((p) => p.name).join(", ")}. ${ship.length + kill.length} of ${enough.length} pieces have consensus (${pct}%). ${split.length} to talk about.`, "");
md.push(`## Consensus: keep (${ship.length})`, "");
for (const r of ship) md.push(`- **${tag(r)}**${r.skip.length ? ` (${r.skip.join(", ")} didn't vote)` : ""}${r.notes.length ? "\n" + r.notes.map((n) => `  - ${n.who}: "${n.note}"`).join("\n") : ""}`);
md.push("", `## Consensus: remove (${kill.length})`, "");
for (const r of kill) md.push(`- **${tag(r)}**${r.notes.length ? "\n" + r.notes.map((n) => `  - ${n.who}: "${n.note}"`).join("\n") : ""}`);
md.push("", `## Alignment gaps: the agenda (${split.length}, most split first)`, "");
split.forEach((r, i) => {
  md.push(`${i + 1}. **${tag(r)}**: ${tally(r)}`, `   - Kept: ${r.keep.join(", ")}`, `   - Removed: ${r.remove.join(", ")}`);
  for (const n of r.notes) md.push(`   - ${n.who} (${n.side}): "${n.note}"`);
});
if (reconcile.length) {
  md.push("", `## Everyone kept it, but the notes may pull different ways (${reconcile.length})`, "");
  for (const r of reconcile) { md.push(`- **${tag(r)}**`); for (const n of r.notes) md.push(`  - ${n.who}: "${n.note}"`); }
}
if (axisRows.length) {
  md.push("", "## Calibration: where the team's taste sits", "", `| Axis | ${people.map((p) => p.name).join(" | ")} | |`, `|---|${people.map(() => "---").join("|")}|---|`);
  for (const a of axisRows) md.push(`| ${a.axis} | ${a.reads.join(" | ")} | ${a.aligned ? "aligned" : "differs"} |`);
}
if (lone.length) {
  md.push("", "## Lone votes (worth hearing why)", "");
  for (const l of lone) md.push(`- **${l.name}**: ${l.items.map((x) => `${x.side} ${tag(x.r)}`).join("; ")}`);
}
if (roundNotes.length) { md.push("", "## Round notes", ""); for (const n of roundNotes) md.push(`- **${n.who}**: "${n.note}"`); }
if (thin.length || unfinished.length) {
  md.push("", "## Not enough votes", "");
  if (thin.length) md.push(`- Fewer than two votes: ${thin.map(tag).join(", ")}`);
  for (const u of unfinished) md.push(`- ${u.who} left ${u.n} unvoted`);
}
const text = md.join("\n") + "\n";
console.log("\n" + text);

/* ───── HTML page ───── */
if (!flag("--no-write")) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const names = (list) => list.map(esc).join(", ");
  const notesHtml = (r) => r.notes.length ? `<ul class="nt">${r.notes.map((n) => `<li><b>${esc(n.who)}</b><span class="sd ${n.side}">${n.side}</span><q>${esc(n.note)}</q></li>`).join("")}</ul>` : "";
  const bar = (r) => { const t = r.keep.length + r.remove.length + r.skip.length; return `<span class="bar" aria-hidden="true"><i class="k" style="flex:${r.keep.length}"></i><i class="d" style="flex:${r.remove.length}"></i><i class="s" style="flex:${r.skip.length}"></i></span><span class="ct">${r.keep.length}–${r.remove.length}${r.skip.length ? ` <em>+${r.skip.length}</em>` : ""}</span>`; };
  const simple = (list) => list.length ? `<ul class="rows">${list.map((r) => `<li><div class="hd"><span class="id">${pad(r.id)}</span><span class="nm">${esc(r.name)}</span>${bar(r)}</div>${notesHtml(r)}</li>`).join("")}</ul>` : `<p class="none">None.</p>`;
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Alignment and consensus · Round ${roundId}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:opsz,wght@9..40,300..600&family=Azeret+Mono:wght@300..500&display=swap">
<style>
:root{--bg:#0f0e0b;--ink:#ece6dd;--muted:rgba(236,230,221,.58);--line:rgba(236,230,221,.12);--acc:#c7a27a;--up:#4ade80;--down:#f87171;--upT:rgba(74,222,128,.12);--downT:rgba(248,113,113,.12);color-scheme:dark}
@media (prefers-color-scheme:light){:root{--bg:#f2f1ed;--ink:#26251e;--muted:rgba(38,37,30,.6);--line:rgba(38,37,30,.12);--acc:#6a5640;--up:#15803d;--down:#b91c1c;--upT:rgba(21,128,61,.1);--downT:rgba(185,28,28,.09);color-scheme:light}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 15px/1.5 'DM Sans',system-ui,sans-serif}
main{max-width:860px;margin:0 auto;padding:56px 20px 80px}
.lbl{font:400 11px/1 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.06em;color:var(--acc)}
h1{font-weight:300;font-size:clamp(26px,4vw,36px);line-height:1.15;margin:14px 0 10px;letter-spacing:-.01em}
.lede{color:var(--muted);margin:0 0 28px;max-width:620px}
.stats{display:flex;gap:28px;flex-wrap:wrap;padding:18px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin-bottom:8px}
.stats div{display:grid;gap:6px}.stats p{margin:0;color:var(--muted);font-size:12px}.stats b{font:400 26px/1 'Azeret Mono',monospace}
h2{display:flex;align-items:baseline;gap:10px;font:500 13px/1 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.05em;margin:44px 0 6px;padding-bottom:12px;border-bottom:1px solid var(--line)}
h2 span{color:var(--muted);font-weight:400}h2 + .sub{margin:-2px 0 6px;color:var(--muted);font-size:13px}
ul{list-style:none;margin:0;padding:0}.rows>li{padding:14px 0;border-bottom:1px solid var(--line)}
.hd{display:grid;grid-template-columns:28px 1fr 120px 56px;gap:12px;align-items:center}
.id{font:400 12px 'Azeret Mono',monospace;color:var(--muted)}.nm{font-weight:400}.rk{font:400 12px 'Azeret Mono',monospace;color:var(--acc)}
.bar{display:flex;height:4px;border-radius:2px;overflow:hidden;gap:2px}.bar i{display:block}.bar .k{background:var(--up)}.bar .d{background:var(--down)}.bar .s{background:var(--line)}
.ct{font:400 12px 'Azeret Mono',monospace;text-align:right}.ct em{font-style:normal;color:var(--muted)}
.who{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0 0 40px}
.side{padding:10px 12px;border-radius:10px;font-size:13px}.side.k{background:var(--upT)}.side.d{background:var(--downT)}
.side b{display:block;font:500 10.5px/1 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px}.side.k b{color:var(--up)}.side.d b{color:var(--down)}
.side q{display:block;margin-top:8px;color:var(--ink)}.side q::before{content:none}.side q::after{content:none}.side .by{color:var(--muted);font-size:12px}
.nt{margin:10px 0 0 40px;display:grid;gap:6px}.nt li{display:grid;grid-template-columns:auto auto 1fr;gap:10px;font-size:13px;align-items:baseline}
.nt b{font-weight:500}.sd{font:400 10.5px 'DM Mono',monospace;text-transform:uppercase;color:var(--muted)}.sd.keep{color:var(--up)}.sd.remove{color:var(--down)}
.nt q{color:var(--muted)}.nt q::before,.nt q::after{content:'"'}
table{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}th,td{text-align:left;padding:9px 8px 9px 0;border-bottom:1px solid var(--line)}th{font:400 11px 'DM Mono',monospace;text-transform:uppercase;color:var(--muted)}
td.al{color:var(--muted)}td.df{color:var(--acc)}.none{color:var(--muted);margin:14px 0}
.plain>li{padding:10px 0;border-bottom:1px solid var(--line);font-size:14px}.plain b{font-weight:500}.plain span{color:var(--muted)}
@media (max-width:600px){.hd{grid-template-columns:24px 1fr 46px}.hd .bar{display:none}.who{grid-template-columns:1fr;margin-left:0}.nt{margin-left:0}.nt li{grid-template-columns:auto 1fr}.nt .sd{display:none}}
</style></head><body><main>
<p class="lbl">Team round · Round ${roundId}${R && R.title ? ` · ${esc(R.title)}` : ""}</p>
<h1>Alignment and consensus</h1>
<p class="lede">${names(people.map((p) => p.name))} voted on their own. Consensus pieces are settled; the alignment gaps are the meeting, most split first.</p>
<div class="stats"><div><p>People</p><b>${people.length}</b></div><div><p>Consensus</p><b>${pct}%</b></div><div><p>Keep</p><b>${ship.length}</b></div><div><p>Remove</p><b>${kill.length}</b></div><div><p>To discuss</p><b>${split.length}</b></div></div>
<h2>Alignment gaps <span>${split.length}</span></h2><p class="sub">The agenda. Most split first; each side's notes next to each other.</p>
${split.length ? `<ul class="rows">${split.map((r, i) => `<li><div class="hd"><span class="rk">${i + 1}</span><span class="nm">${esc(r.name)} <span class="id">${pad(r.id)}</span></span>${bar(r)}</div>
<div class="who"><div class="side k"><b>Kept · ${r.keep.length}</b><span class="by">${names(r.keep)}</span>${r.notes.filter((n) => n.side === "keep").map((n) => `<q>${esc(n.note)} <span class="by">· ${esc(n.who)}</span></q>`).join("")}</div>
<div class="side d"><b>Removed · ${r.remove.length}</b><span class="by">${names(r.remove)}</span>${r.notes.filter((n) => n.side === "remove").map((n) => `<q>${esc(n.note)} <span class="by">· ${esc(n.who)}</span></q>`).join("")}</div></div></li>`).join("")}</ul>` : `<p class="none">None. Everyone agrees on every piece.</p>`}
${reconcile.length ? `<h2>Kept by everyone, notes to reconcile <span>${reconcile.length}</span></h2><p class="sub">Same call, maybe different reasons. Read the notes side by side.</p>${simple(reconcile)}` : ""}
<h2>Consensus: keep <span>${ship.length}</span></h2>${simple(ship)}
<h2>Consensus: remove <span>${kill.length}</span></h2>${simple(kill)}
${axisRows.length ? `<h2>Where the team's taste sits</h2><table><tr><th>Axis</th>${people.map((p) => `<th>${esc(p.name)}</th>`).join("")}<th></th></tr>${axisRows.map((a) => `<tr><td>${esc(a.axis)}</td>${a.reads.map((x) => `<td>${esc(x)}</td>`).join("")}<td class="${a.aligned ? "al" : "df"}">${a.aligned ? "aligned" : "differs"}</td></tr>`).join("")}</table>` : ""}
${lone.length ? `<h2>Lone votes</h2><p class="sub">Alone on their side. Worth hearing why.</p><ul class="plain">${lone.map((l) => `<li><b>${esc(l.name)}</b> <span>${l.items.map((x) => `${x.side} ${pad(x.r.id)} ${esc(x.r.name)}`).join(" · ")}</span></li>`).join("")}</ul>` : ""}
${roundNotes.length ? `<h2>Round notes</h2><ul class="plain">${roundNotes.map((n) => `<li><b>${esc(n.who)}</b> <span>${esc(n.note)}</span></li>`).join("")}</ul>` : ""}
${thin.length || unfinished.length ? `<h2>Not enough votes</h2><ul class="plain">${thin.length ? `<li><span>Fewer than two votes: ${thin.map((r) => `${pad(r.id)} ${esc(r.name)}`).join(" · ")}</span></li>` : ""}${unfinished.map((u) => `<li><b>${esc(u.who)}</b> <span>left ${u.n} unvoted</span></li>`).join("")}</ul>` : ""}
</main></body></html>
`;
  const dir = path.join(ROOT, "taste", "team");
  fs.mkdirSync(dir, { recursive: true });
  const base = path.join(dir, `round-${roundId}-alignment`);
  fs.writeFileSync(base + ".md", text);
  fs.writeFileSync(base + ".html", html);
  console.log(`Wrote ${path.relative(process.cwd(), base)}.md and .html`);
}
