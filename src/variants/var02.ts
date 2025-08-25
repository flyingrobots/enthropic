import type { Solver, Input, Output } from "../types.ts";
export const v2: Solver = {
  name: "v2",
  solve(input: Input): Output {
    try {
      const size = typeof input.payload === "string" ? input.payload.length : input.payload.byteLength;
      const result = size + 1;
      return { ok: true, result };
    } catch (e) { return { ok: false, error: (e as Error).message }; }
  }
};
export default v2;
