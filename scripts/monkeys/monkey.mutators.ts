export type Mutator = (code: string) => string;

// 1) Guarded early-return
export const toggleEarlyReturn: Mutator = (s) =>
  s.replace(/if\s*\(([^)]+)\)\s*\{([^}]+)\}/g,
    (_m, cond, body) => `if (!(${cond})) return { ok: true, result: null };\n${body}`);

// 2) Inline trivial functions
export const inlineSmallFns: Mutator = (s) =>
  s.replace(/function\s+([a-zA-Z0-9_]+)\(\)\s*\{\s*return\s+([^;]+);\s*\}\s*/g,
    (_m, _name, expr) => `const _inlined = (${expr});\n`);

// 3) Unroll very small loops
export const unrollTinyLoops: Mutator = (s) =>
  s.replace(/for\s*\(let\s+i\s*=\s*0;\s*i\s*<\s*(\d{1,2});\s*i\+\+\)\s*\{([^}]+)\}/g,
    (_m, n, body) => Array.from({ length: Number(n) }, (_,_i) =>
      body.replaceAll(/\bi\b/g, String(_i))).join("\n"));

// 4) if/else → switch(true)
export const swapIfElseToSwitch: Mutator = (s) =>
  s.replace(/if\s*\(([^)]+)\)\s*\{([^}]+)\}\s*else\s*\{([^}]+)\}/g,
    (_m, cond, t, f) => `switch (true) { case (${cond}): { ${t} break; } default: { ${f} } }`);

export const MUTATORS: Mutator[] = [
  toggleEarlyReturn, inlineSmallFns, unrollTinyLoops, swapIfElseToSwitch
];
