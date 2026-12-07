# Product specification

## Purpose

ChessAnalyser is a local-first browser application for importing chess games, replaying moves, understanding engine evaluations, and learning from decisions. The long-term experience is inspired by the category of chess game analysis products, not a reproduction of proprietary algorithms or UI.

## Product principles

1. Chess rules and position evaluations come from established chess software (`chess.js` and Stockfish), never a language model.
2. A user can use core features without an account, backend, paid service, or billing details.
3. Analysis must be clearly sourced, reproducible where practical, and honest about depth and limitations.
4. Feature development is incremental; a reliable board precedes engine-backed claims.
5. Never display invented analysis, accuracy values, or move classifications as real results.

## Intended users

Players who want to replay their own games, find critical decisions, and receive concrete, engine-grounded feedback.

## MVP scope

- Interactive legal chessboard with orientation, selection/destination hints, castling, en passant, and promotion choice.
- PGN text/file import with parse errors and navigation through loaded games.
- First/previous/next/last/restart controls and clickable move notation.
- Local Stockfish WebAssembly analysis in a Worker; configurable depth, centipawn/mate reporting, and principal variation when available.
- Move labels using documented, configurable evaluation-loss thresholds; labels are not represented as Chess.com's proprietary classifications.
- Evaluation graph connected to the selected ply and a concise, evidence-based report.
- Responsive, keyboard-conscious dark interface; optional local persistence only after privacy implications are reviewed.

## Out of scope for initial release

Accounts, cloud sync, paid engine services, social features, opening databases requiring hosted services, model-generated chess evaluations, and automated AI-agent orchestration.

## Acceptance criteria

- A clean install can run with the documented commands without secrets or a backend.
- Board moves are validated by chess.js; invalid moves never alter game state.
- PGN errors are surfaced without crashing or silently presenting a partial game as complete.
- Engine-dependent output is absent until engine results exist and is attributed to the actual engine settings.
- Reports and classifications disclose their calculation method and unknowns.
- Keyboard, small-screen, and performance checks are covered before release.
