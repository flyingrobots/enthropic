export const cfg = {
  banana_budget: 256,
  max_generations: 2,
  timeout_ms: 250,
  top_k: 5,
  mut_rate: 0.35,
  regimes: [64, 256, 4096, 65536]
} as const;
export default cfg;
