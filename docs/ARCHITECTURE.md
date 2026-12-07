# Architecture

## Current structure

The application is a Vite SPA. React owns presentation and user interaction; chess.js owns chess legality and move state. `useChessGame` stores an initial FEN plus replayable SAN/FEN records, which makes board navigation deterministic without mutating an engine object during render. Components receive explicit values and callbacks.

```text
src/
  components/          shared application chrome and controls
  features/board/      board rendering, user input, promotion picker
  features/game/       game state hook and move history types
  features/pgn/        future PGN parsing/import UI boundary
  features/analysis/   future worker client, UCI types, panel
  features/evaluation/ future loss calculation, graph, report
  services/            cross-feature service boundaries
  types/               shared domain types
  utils/               pure helpers
```

## State and rules

`chess.js` is the authoritative rules implementation. UI selection state stays inside the board; committed moves are passed to the game hook. The hook reconstructs a position from the recorded FEN at the selected ply, applies a legal move, and truncates future moves when a new variation is made from the middle of a line. Promotion is explicitly selected before applying a move.

## Planned engine boundary

- Bundle or otherwise source a vetted, open-source Stockfish WASM distribution under a documented license; do not fetch executable engine code from an unreviewed runtime URL.
- Create a dedicated Web Worker and a typed UCI message client. Never run search on the UI thread.
- Treat worker lifecycle, cancellation, `uci`/`isready` synchronization, analysis depth, and engine version as explicit state.
- Parse `info` lines conservatively; distinguish centipawn scores, mate scores, side-to-move/engine score perspective, and principal variation.
- Run engine work only on actual positions and surface waiting/error states. No placeholder evaluation numbers.
- Obtain project-owner approval before adding a large engine binary or changing the distribution/licensing strategy.

## Planned PGN and evaluation boundaries

PGN parsing uses chess.js in a service and returns validated game metadata plus replayable moves. Parse errors should be actionable, and file size/encoding must be guarded. Classification consumes engine evaluations before and after a move from a consistent player's perspective; thresholds are configurable and documented. Graph/report components consume typed analysis data and do not infer missing evaluations.

## Privacy and operations

The MVP has no backend. Imported games remain in memory unless a later, user-approved local storage feature is added. No analytics, account system, or paid cloud dependency is planned.

## Key trade-offs

- A small custom board avoids an extra UI dependency and gives the project control over responsive behavior and legal interaction. It must receive accessibility and interaction testing.
- FEN snapshots are simple and reliable for MVP navigation; very long games may warrant a more memory-efficient representation later.
- Stockfish packaging and licensing are an explicit milestone decision rather than an unreviewed dependency addition.
