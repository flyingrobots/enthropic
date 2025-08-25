import { randomInt } from "node:crypto";
import { MUTATORS } from "./mutators.ts";
import cfg from "./monkey.config.ts";

/**
 * Base **JS** template so variants can run inside Node's `vm` directly.
 * We mutate this string and write code that does: `exports.solver = { ... }`.
 */
const baseTemplate = (name: string) => `
exports.solver = {
  name: "${name}",
  solve(input) {
    const payload = input.payload;
    const size = typeof payload === "string" ? payload.length : payload.byteLength;
    // toy workload: sum with block + unroll thresholds
    const BLOCK = __BLOCK__;
    const UNROLL = __UNROLL__;
    let acc = 0;
    for (let i=0;i<size;i+=BLOCK){
      const end = i + BLOCK <= size ? i + BLOCK : size;
      for (let j=i;j<end;j+=UNROLL){
        let k=j;
        if (k < end) { acc += (k & 255); k++; }
        if (UNROLL>1 && k < end) { acc += (k & 255); k++; }
        if (UNROLL>2 && k < end) { acc += (k & 255); k++; }
        if (UNROLL>3 && k < end) { acc += (k & 255); k++; }
      }
    }
    return { ok: true, result: acc };
  }
};
`;

export function paramSweep(base: string, params: Record<string, number[]>) {
  const combos: string[] = [];
  const keys = Object.keys(params);
  const dfs = (i: number, cur: Record<string, number>) => {
    if (i === keys.length) {
      let code = base;
      for (const [k,v] of Object.entries(cur)) code = code.replaceAll(`__${k}__`, String(v));
      combos.push(code);
      return;
    }
    for (const v of params[keys[i]]) dfs(i+1, {...cur, [keys[i]]: v});
  };
  dfs(0,{});
  return combos;
}

export function mutate(code: string, mutRate = 0.35) {
  let out = code;
  for (const m of MUTATORS) if (Math.random() < mutRate) out = m(out);
  return out;
}

export function monkeyFactory(count: number, mutRate = cfg.mut_rate) {
  const params = { BLOCK: [16,32,64,128], UNROLL: [1,2,4] };
  const seeds = paramSweep(baseTemplate("monkey-seed"), params);
  const pool: string[] = [];
  while (pool.length < count) {
    const pick = seeds[randomInt(0, seeds.length)];
    const named = pick.replace("monkey-seed", "monkey-"+String(pool.length).padStart(3,"0"));
    pool.push(mutate(named, mutRate));
  }
  return pool;
}