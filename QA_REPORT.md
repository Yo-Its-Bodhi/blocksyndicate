# Block Syndicate — QA and Handoff Report

## Automated verification

- Production TypeScript/Vite build: passing.
- Engine suite: 11/11 passing.
- Deterministic same-seed movement: passing.
- Purchase accounting, business construction, upgrading, and operating income: passing.
- Full Quick match completion: passing.
- Twenty-four seeded all-AI tournaments: all complete, non-negative cash invariant preserved, varied winners.
- Consequential city-event choice: passing.
- Human participation in an AI-declined auction: passing.
- Asset escrow, zero-income suspension, redemption, liability repayment: passing.

## Live browser journey verified

1. Home screen and saved-match continuation.
2. Match format, six operator identities, starting edges, opponents, and pressure selection.
3. Match launch and contextual onboarding.
4. Route draw, destination decision, arrival, acquisition, and property inspection.
5. Portfolio opening, escrow, income suspension, and redemption state.
6. Automated rival turns and final-turn transition.
7. Final registry, standings, awards, market history, story chapters, and rematch.
8. Runtime console inspected after the journey: no application errors.

## Presentation/debug route

During development, use `http://127.0.0.1:4173/?debug=1` for studio controls that populate a developed city, trigger consequential and ambient events, add presentation cash, and jump near the final registry. These controls are gated to development builds.

## Intentional production boundaries

- Solo human-versus-AI and autonomous demo play are complete; online rooms require a server-authoritative service and are not faked in the UI.
- Visuals and audio are original procedural systems built from CSS, SVG, typography, and Web Audio; there are no hotlinked or unlicensed art assets.
- Career and leaderboard data are local-browser records. Sample registry rivals are labeled as presentation data.
