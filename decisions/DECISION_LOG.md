# Decision log

## 2026-12-07 — Browser-first React/Vite foundation
**Decision:** Use React, TypeScript, Vite, and chess.js; avoid backend and paid services for MVP. Implement a small custom board initially.
**Reasoning:** Meets requested stack and keeps rules validation local while minimizing dependencies and operational cost.
**Status:** Implemented as initial starter; requires local verification and QA.

## 2026-12-07 — Defer Stockfish package selection
**Decision:** Do not add a remote engine endpoint or unreviewed engine binary yet. Establish a documented Worker/UCI integration boundary and request owner approval for a vetted WASM distribution.
**Reasoning:** Engine source, version, license, attribution, bundle size, and worker compatibility need review. Avoids a surprise licensing/deployment choice and ensures no fake analysis appears.
**Status:** Planned boundary documented; no engine integrated.

## 2026-12-07 — Honest empty analysis state
**Decision:** Show engine analysis as not connected rather than display sample evaluation or suggested moves.
**Reasoning:** Prevents misleading users and preserves the engine as the sole source of chess evaluation.
