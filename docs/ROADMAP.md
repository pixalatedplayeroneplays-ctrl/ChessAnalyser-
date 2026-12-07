# Roadmap

## Milestone 1 — Setup and working chessboard (current)
- [x] React + TypeScript + Vite foundation.
- [x] chess.js-backed legal board, orientation, selection, promotion, and move navigation.
- [ ] Verify clean install, typecheck, production build, keyboard behavior, and mobile layout in an actual development environment.

## Milestone 2 — PGN import and navigation
- [ ] Add paste and `.pgn` file import with clear validation and game metadata.
- [ ] Preserve comments/headers as supported by parser; gracefully handle malformed input.
- [ ] Add tests for PGN edge cases and navigation/branch behavior.

## Milestone 3 — Stockfish integration
- [ ] Select and document a versioned, licensed local Stockfish WASM distribution.
- [ ] Add Worker/UCI client, readiness/error/cancellation handling, and depth setting.
- [ ] Analyse positions, expose engine recommendations, centipawn/mate scores, and PV.

## Milestone 4 — Move classification and evaluation graph
- [ ] Establish score perspective/normalization and missing-data behavior.
- [ ] Implement user-visible configurable loss thresholds; avoid claims of proprietary equivalence.
- [ ] Render interactive graph with clear side/evaluation polarity.

## Milestone 5 — Reports and interface refinement
- [ ] Add data-backed game summaries and turning points.
- [ ] Define a defensible accuracy estimate or omit it; document methodology.
- [ ] Review accessibility, responsive layouts, and optional local persistence/privacy.

## Milestone 6 — Test, optimize, release
- [ ] Add unit/component/e2e coverage where useful; test legal rules and worker failures.
- [ ] Profile large PGNs and mobile memory/CPU; optimize based on evidence.
- [ ] Review dependency and Stockfish licenses, security, and release checklist.

### Definition of done for every milestone
Code is reviewed, checks that were actually run are recorded with their results, documentation reflects delivered behavior, unsupported claims are removed, and the project owner approves major feature or architecture changes.
