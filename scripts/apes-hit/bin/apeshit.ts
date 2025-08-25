#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import cfgDefault from "../../monkeys/monkey.config.ts";
import { monkeyFactory } from "../../monkeys/generate.ts";
import { evaluate, pickWinners } from "../../monkeys/runner.ts";

type Cfg = typeof cfgDefault;

function parseArgs(argv: string[]): { mode: string; cfg: Partial<Cfg> } {
  const [mode = "help", ...pairs] = argv.slice(2);
  const cfg: any = {};
  for (const p of pairs) {
    const [k, v] = p.split("=");
    if (!k || v === undefined) continue;
    if (v.includes(",")) cfg[k] = v.split(",").map(Number);
    else if (/^\d+$/.test(v)) cfg[k] = Number(v);
    else cfg[k] = v;
  }
  return { mode, cfg };
}

function mergeCfg(base: Cfg, partial: Partial<Cfg>): Cfg {
  return { ...base, ...partial, regimes: (partial as any).regimes ?? base.regimes };
}

function ensureOut() { mkdirSync("out", { recursive: true }); }

function inferThresholds(_winners: any, regimes: number[]) {
  const cuts: number[] = [];
  for (let i = 0; i < regimes.length - 1; i++) cuts.push(Math.floor((regimes[i] + regimes[i + 1]) / 2));
  return { regimes, breakpoints: cuts };
}

async function main() {
  const { mode, cfg: overrides } = parseArgs(process.argv);
  const cfg = mergeCfg(cfgDefault, overrides as any);
  ensureOut();

  switch (mode) {
    case "help":
      console.log(`/apeshit <mode> key=value ...
modes: generate | runner | synth
examples:
  /apeshit generate banana_budget=100
  /apeshit runner timeout_ms=400 top_k=7
  /apeshit synth
`);
      break;

    case "generate": {
      const pool = monkeyFactory(cfg.banana_budget, (cfg as any).mut_rate ?? cfgDefault.mut_rate);
      writeFileSync("out/monkeys.gen.jsl", pool.map(s => JSON.stringify({ code: s })).join("\n"));
      console.log(JSON.stringify({ ok: true, generated: pool.length, out: "out/monkeys.gen.jsl" }, null, 2));
      break;
    }

    case "runner": {
      const jsl = readFileSync("out/monkeys.gen.jsl", "utf8").trim().split("\n").map(l => JSON.parse(l).code);
      const results = await evaluate(jsl, { timeout_ms: cfg.timeout_ms, regimes: cfg.regimes });
      writeFileSync("out/monkeys.results.json", JSON.stringify(results, null, 2));
      const winners = pickWinners(results, cfg.top_k, { timeout_ms: cfg.timeout_ms, regimes: cfg.regimes });
      writeFileSync("out/monkeys.winners.json", JSON.stringify(winners, null, 2));
      console.log(JSON.stringify({ ok: true, results: "out/monkeys.results.json", winners: "out/monkeys.winners.json" }, null, 2));
      break;
    }

    case "synth": {
      const winners = JSON.parse(readFileSync("out/monkeys.winners.json", "utf8"));
      const thresholds = inferThresholds(winners, cfg.regimes);
      writeFileSync("out/monkeys.thresholds.json", JSON.stringify(thresholds, null, 2));
      console.log(JSON.stringify({ ok: true, thresholds: "out/monkeys.thresholds.json" }, null, 2));
      break;
    }

    default:
      console.error(`Unknown mode: ${mode}`);
      process.exit(2);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });