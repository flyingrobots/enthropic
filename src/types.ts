export type Input = { payload: Uint8Array | string; mode?: "fast" | "tight" };
export type Output =
  | { ok: true; result: unknown }
  | { ok: false; error: string };

export interface Solver {
  name: string;
  solve(input: Input): Output;
  warm?: (samples: Input[]) => void;
}
