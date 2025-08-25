import type { Solver, Input, Output } from "../types.ts";
export const v4: Solver = {
  name: "v4",
  solve(input: Input): Output {
    try {
      const size = typeof input.payload === "string" ? input.payload.length : input.payload.byteLength;
      const result = size + (size % 3);
      return { ok: true, result };
    } catch (e) { return { ok: false, error: (e as Error).message }; }
  }
};
export default v4;
