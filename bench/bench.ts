import { Bench } from "tinybench";
import type { Solver, Input } from "../src/types.ts";
import Hybrid from "../src/variants/hybrid.ts";
import v1 from "../src/variants/var01.ts";
import v2 from "../src/variants/var02.ts";
import v3 from "../src/variants/var03.ts";
import v4 from "../src/variants/var04.ts";
import v5 from "../src/variants/var05.ts";
import v6 from "../src/variants/var06.ts";
import v7 from "../src/variants/var07.ts";
import v8 from "../src/variants/var08.ts";
import v9 from "../src/variants/var09.ts";
import v10 from "../src/variants/var10.ts";
import v11 from "../src/variants/var11.ts";
import v12 from "../src/variants/var12.ts";

const all: Solver[] = [v1,v2,v3,v4,v5,v6,v7,v8,v9,v10,v11,v12,Hybrid];

function gen(size: number): Input { return { payload: "x".repeat(size) }; }

async function run(size: number) {
  const b = new Bench({ time: 200, warmup: 100 });
  const input = gen(size);
  for (const s of all) b.add(s.name, () => { s.solve(input); });
  await b.run();
  // eslint-disable-next-line no-console
  console.log(`\n=== Size ${size} ===`);
  // eslint-disable-next-line no-console
  console.table(b.table() as any);
}

for (const sz of [64, 256, 4096, 65536]) await run(sz);
