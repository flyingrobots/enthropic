import { describe, it, expect } from "vitest";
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

const cases: Input[] = [
  { payload: "" },
  { payload: "abc" },
  { payload: new Uint8Array([0,1,2,3,4,5]) }
];

describe("Contract parity", () => {
  it("all variants return ok on examples", () => {
    for (const s of all) for (const c of cases) {
      const out = s.solve(c);
      expect(out.ok).toBe(true);
    }
  });
});
