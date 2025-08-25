import type { Solver, Input, Output } from "../types.ts";
import v1 from "./var01.ts";
import v2 from "./var02.ts";
import v3 from "./var03.ts";
import v4 from "./var04.ts";
import v5 from "./var05.ts";
import v6 from "./var06.ts";
import v7 from "./var07.ts";
import v8 from "./var08.ts";
import v9 from "./var09.ts";
import v10 from "./var10.ts";
import v11 from "./var11.ts";
import v12 from "./var12.ts";

const candidates: Solver[] = [v1,v2,v3,v4,v5,v6,v7,v8,v9,v10,v11,v12];

const BREAKPOINTS = {
  smallBytes: 256,
  mediumBytes: 4096
};

function size(i: Input): number {
  return typeof i.payload === "string" ? i.payload.length : i.payload.byteLength;
}

const ROUTE: Array<{ pred: (i: Input)=>boolean; pick: Solver }> = [
  { pred: i => size(i) <= BREAKPOINTS.smallBytes,  pick: v1 },
  { pred: i => size(i) <= BREAKPOINTS.mediumBytes, pick: v2 },
  { pred: _ => true,                                pick: v3 }
];

export const Hybrid: Solver = {
  name: "hybrid",
  solve(input: Input): Output {
    const lane = ROUTE.find(r => r.pred(input))!.pick;
    const out = lane.solve(input);
    if (!out.ok) {
      const safe = v1; // patched later by synth
      return safe.solve(input);
    }
    return out;
  },
  warm(samples: Input[]) {
    for (const v of candidates) v.warm?.(samples);
  }
};

export default Hybrid;