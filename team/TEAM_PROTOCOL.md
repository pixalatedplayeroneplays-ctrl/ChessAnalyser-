# Team protocol — manual AI collaboration

## Purpose and authority
The user is project owner and final decision-maker. The named assistants have complementary responsibilities; they are not autonomous agents and do not evaluate chess positions. Manual copy/paste handovers are the initial workflow. Do not add paid API integrations or automated multi-agent orchestration.

## Task assignment
1. The project manager records one task, outcome, scope, acceptance criteria, dependencies, and owner in `tasks/TASK_BOARD.md`.
2. Assign one primary implementer. QA is assigned independently and should not rely solely on the implementer's self-review.
3. Specialist review is requested for difficult algorithms, performance, or disputed technical choices.
4. The project owner approves major features and architectural, dependency, privacy, licensing, or cost changes before implementation.

## Structured handovers
Every handover names task/status and contains: summary; files actually changed; design decisions; exact commands run and results (or explicitly “not run”); known limitations/risks; proposed follow-up; and questions for the next collaborator. Update the relevant file in `reports/`. Separate completed work from suggestions and unverified assumptions.

## Independent QA
Gemini (or another separately assigned reviewer) checks acceptance criteria and edge cases independently, records reproducible findings and severity in `reports/QA_REPORT.md`, and distinguishes confirmed defects from hypotheses. The author addresses findings or documents an evidence-based reason not to. QA must not claim tests were run unless run.

## Disagreements and evidence
Record material disagreements in `decisions/DISPUTES.md` with the question, competing options, evidence/constraints, risks, and a recommended experiment. Prefer reproducible tests, upstream documentation, benchmarks, and licensing facts over model confidence. The owner resolves consequential disagreements; do not bury rejected alternatives.

## Honest reporting
- State what is implemented versus planned.
- No model may claim to have run a test, inspected a file, modified GitHub, or deployed unless it actually performed that action and has evidence.
- Do not present generated code or unverified reasoning as tested behavior.
- A proposed change is not complete until it is applied, reviewed, and reported.

## Completion and integration
The lead developer provides a handover; QA reports separately; the project manager records integration status and unresolved risks in `reports/INTEGRATION_REPORT.md`. Update task state and decision logs. Owner approval is required for scope/architecture changes, not routine reversible implementation details.
