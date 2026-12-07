# Coding standards

- Use TypeScript strict mode. Prefer explicit domain types and narrow unions over `any` or unchecked casts.
- Keep components focused; put rule/state transitions and parsing in feature hooks/services, and keep pure calculations testable.
- `chess.js` is the authority for legal moves. Never implement chess rules by hand.
- Do not fabricate evaluations, best moves, accuracy, engine output, or test results. Represent unavailable data explicitly.
- Use semantic buttons/labels, visible focus states, and keyboard-accessible controls. Do not rely on color alone to convey meaning.
- Handle expected user errors (invalid PGN, unsupported files, worker failure) with clear messages.
- Avoid introducing a backend, paid service, secret, or unnecessary dependency. Ask the owner before major architecture/licensing changes.
- Document public service contracts and non-obvious algorithms. Keep formatting consistent with the surrounding code.
- Before handover, inspect the diff, run relevant commands when available, and report exact commands/results. If not run, say so plainly.
