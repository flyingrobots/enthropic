#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";

const hybridPath = "src/variants/hybrid.ts";
const adrPath = "ADR.md";

type Winners = Record<string, Array<{ name: string }>>;
type Thresholds = { regimes: number[]; breakpoints: number[] };

const winners: Winners = JSON.parse(readFileSync("out/monkeys.winners.json","utf8"));
const th: Thresholds = JSON.parse(readFileSync("out/monkeys.thresholds.json","utf8"));

function pickFor(size: number) {
  const rows = winners[String(size)];
  if (!rows?.length) throw new Error(`No winners for regime ${size}`);
  return rows[0].name;
}

const small = th.regimes[0];
const mid   = th.regimes[1];
const large = th.regimes[th.regimes.length-1];

const smallPick = pickFor(small);
const midPick   = pickFor(mid);
const bigPick   = pickFor(large);

let hybrid = readFileSync(hybridPath,"utf8");

// Update BREAKPOINTS
hybrid = hybrid.replace(
  /const BREAKPOINTS\s*=\s*\{[^}]+\};/s,
  `const BREAKPOINTS = {\n  smallBytes: ${Math.max(1, th.breakpoints[0] || 256)},\n  mediumBytes: ${th.breakpoints[1] || 4096}\n};`
);

// Update ROUTE picks
hybrid = hybrid.replace(
  /const ROUTE:[\s\S]*?\];/s,
  `const ROUTE: Array<{ pred: (i: Input)=>boolean; pick: Solver }> = [
  { pred: i => size(i) <= BREAKPOINTS.smallBytes,  pick: candidates.find(c => c.name === "${smallPick}")! },
  { pred: i => size(i) <= BREAKPOINTS.mediumBytes, pick: candidates.find(c => c.name === "${midPick}")! },
  { pred: _ => true,                                pick: candidates.find(c => c.name === "${bigPick}")! }
];`
);

// Ensure fallback is safest small winner
hybrid = hybrid.replace(
  /const safe = v1;[\s\S]*?return safe\.solve\(input\);/s,
  `const safe = candidates.find(c => c.name === "${smallPick}")!;\n      return safe.solve(input);`
);

writeFileSync(hybridPath, hybrid);

// ADR note
const adr = readFileSync(adrPath,"utf8");
const stamp = new Date().toISOString().slice(0,10);
const note = `\n- **${stamp}:** Updated thresholds → small≤${th.breakpoints[0]||256}, medium≤${th.breakpoints[1]||4096}. Picks: small=${smallPick}, mid=${midPick}, large=${bigPick}.`;
writeFileSync(adrPath, adr + note + "\n");

console.log(JSON.stringify({ ok: true, smallPick, midPick, bigPick, thresholds: th }, null, 2));