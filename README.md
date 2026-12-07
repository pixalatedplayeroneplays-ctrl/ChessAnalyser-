# ChessAnalyser

A zero-budget, browser-based chess game analysis workspace. The initial starter establishes a typed React/Vite application, a legal-move board powered by `chess.js`, and an architecture ready for local Stockfish analysis.

## Requirements

- Node.js 20.19+ or 22.12+ recommended (Vite 6-compatible baseline; see installed Vite 5 requirements if using Node 18)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173). Build and type-check with:

```bash
npm run typecheck
npm run build
npm run preview
```

The repository currently has no automated test suite. No test or build has been run as part of this initial file creation.

## What works in this starter

- Interactive 8×8 board with click-to-select and drag/drop moves.
- Legal move enforcement through `chess.js`, including castling, en passant, and promotions (choose Q/R/B/N).
- Board flip, move navigation, restart, and a clickable move list.
- Responsive dark analysis workspace and explicit empty engine state; there are no fabricated evaluations.

PGN importing, engine analysis, move labels, graph, reports, and persistence are planned, not implemented yet. See [the roadmap](docs/ROADMAP.md).

## Project map

- `src/features/board`: board component and accessible square/promotion interactions.
- `src/features/game`: game state and move history.
- `src/features/analysis`: future engine worker boundary and analysis panel.
- `src/features/pgn`: future import service/UI boundary.
- `src/features/evaluation`: future evaluation graph/classification boundary.
- `src/components`: shared layout and navigation controls.
- `docs/`, `team/`, `tasks/`, `reports/`, `decisions/`: project governance and handover documents.

## Chess-engine boundary

The planned engine is Stockfish distributed as an open-source WebAssembly build and run locally in a Web Worker. The worker must speak UCI and report evaluations from the engine; language models are not a source of chess analysis. See [the architecture](docs/ARCHITECTURE.md) for the planned engine boundary.

## Contributing and AI-assisted work

Read `team/TEAM_PROTOCOL.md`, `docs/CODING_STANDARDS.md`, and update the applicable task/report documents when handing work between collaborators. Manual handovers are intentional; no paid API or automated AI-agent orchestration is planned.

## Team Documentation

- [Team protocol](team/TEAM_PROTOCOL.md) — source of truth for roles, workflow, approvals, and development rules.
- [Claude — Lead Developer](team/CLAUDE.md)
- [GitHub Copilot — Repository Implementation Assistant](team/COPILOT.md)
- [Gemini — Independent QA Engineer](team/GEMINI.md)
- [DeepSeek — Specialist Engineer](team/DEEPSEEK.md)
