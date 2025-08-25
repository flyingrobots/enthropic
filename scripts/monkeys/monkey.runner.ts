import { Bench } from "tinybench";
import * as vm from "node:vm";

export type BenchCfg = { timeout_ms: number; regimes: number[] };

function safeEvalVariant(code: string, cfg: BenchCfg) {
  const sandbox: any = { exports: {}, console, performance, setTimeout, clearTimeout, globalThis: {} };
  vm.createContext(sandbox, { name: "monkey" });
  vm.runInContext(code, sandbox, { timeout: cfg.timeout_ms });
  if (!sandbox.exports?.solver) throw new Error("Variant didn’t export { solver }");
  return sandbox.exports.solver;
}

async function benchVariant(solver: any, size: number) {
  const input = { payload: "x".repeat(size) };
  const b = new Bench({ time: 150, warmup: 50 });
  b.add("run", () => solver.solve(input));
  await b.run();
  const s = b.tasks[0].result!;
  return { mean: s.mean, stdev: Math.sqrt(s.variance ?? 0), rss: 0, ok: true };
}

export async function evaluate(codes: string[], cfg: BenchCfg) {
  const results: any[] = [];
  for (const code of codes) {
    try {
      const solver = safeEvalVariant(code, cfg);
      const row: any = { name: solver?.name ?? "monkey", regimes: {} };
      for (const sz of cfg.regimes) row.regimes[sz] = await benchVariant(solver, sz);
      results.push(row);
    } catch {
      // skip broken variants
    }
  }
  return results;
}

export function pickWinners(rows: any[], topK: number, cfg: BenchCfg) {
  const winners: Record<number, any[]> = {};
  for (const sz of cfg.regimes) {
    winners[sz] = [...rows]
      .filter(r => r.regimes?.[sz]?.ok)
      .sort((a,b) => a.regimes[sz].mean - b.regimes[sz].mean)
      .slice(0, topK);
  }
  return winners;
}
