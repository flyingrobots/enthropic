import type { Solver, Input, Output } from "../types.ts";
export const v5: Solver = {
  name: "v5",
  solve(input: Input): Output {
    try {
      const size = typeof input.payload === "string" ? input.payload.length : input.payload.byteLength;
      const result = size + (size % 5);
      return { ok: true, result };
    } catch (e) { return { ok: false, error: (e as Error).message }; }
  }
};
export default v5;
