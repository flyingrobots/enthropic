#!/usr/bin/env bash
npm i
scripts/apes-hit/bin/apeshit generate banana_budget=200 timeout_ms=400
scripts/apes-hit/bin/apeshit runner top_k=7
scripts/apes-hit/bin/apeshit synth
npx tsx scripts/enthropic-pipeline/patch-hybrid.ts
npm run bench   # optional, see Hybrid + variants timing
npm run test    # quick contract sanity
