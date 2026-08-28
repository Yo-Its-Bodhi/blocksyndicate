# Block Syndicate

Block Syndicate is a crypto-noir organization strategy game set in the living miniature city of New Carthage. Command named operators, run weekly operations, manage Heat and trust, expand a district network, acquire fronts, and finish with the most valuable urban empire.

This repository contains a complete playable free browser game. It has no cryptocurrency, wallet, wagering, or paid competitive functionality.

## What is playable

- Eight playable Shido-network factions with distinct profiles, starting edges, AI doctrines, persistent rule-changing passives, colours, and portrait-ready identity slots
- Complete 2–4 player Quick, Standard, Empire, and authored five-act Rise matches, drawing rivals from the wider faction pool for match-to-match variety
- Seeded opposition draws are previewed exactly during setup and can be deliberately redrawn before committing a match
- Rise campaign chapters—The Quiet Cell, The First Front, The Glass Investigation, City Without Permission, and The Exit—with explicit objectives, progress, transition headlines, and capital/resource rewards
- Five organization ranks from Cell to Syndicate, earned through operations, acquisitions, fronts, and upgrades; rank improves reliability, reach, and Heat control
- A planning → live execution → settlement cadence built around named specialists
- Six operators per organization with role, skill, loyalty, nerve, progression, and compromise states
- Six repeatable operations spanning liquidity, validation, influence, audit, counter-intelligence, and shadow markets
- Liquidity, influence, compute, trust, Heat, and district-network resources with direct mechanical effects
- Enforcement seizures and damaged district reach when Heat crosses the red line
- A reactive New Carthage operating picture: day cycle, economy grading, development density, contested-district pressure, live fronts, and visible enforcement lockdown
- Five victory doctrines: liquidity hegemony, protocol sovereignty, civic coalition, economic supremacy, and last network standing
- Visible doctrine progress during planning and early strategic victories when a network becomes genuinely unavoidable
- Cross-role specialist assignments, competitive district operations, rival-network displacement, and AI targeting of contested districts
- Persistent rival sentiment: hostile takeovers create grudges, relationships change negotiated prices and AI priorities, and rival dossiers expose intent with a costly stand-down option
- Persistent in-match operator service records, success counts, scars, skill, loyalty, and nerve development
- Immediate solo play against one to three autonomous opponents
- Five AI strategies across Casual, Sharp, and Ruthless pressure levels
- A 32-block city spanning eight distinct districts
- Thirty businesses with district affinities, upgrade levels, and synergy tags
- Recurring operating income, property rent, district control, liquidation, and bankruptcy
- Street-versus-express route decisions, open property auctions, and a live deal desk
- Eight rotating economic cycles, 12 consequential choice events, and 48 ambient city-wire stories
- Twenty fully mechanical tactical actions, private credit, asset escrow, and deliberate recovery
- Animated route tracking, ownership lighting, varied growing buildings, transit, pedestrians, traffic, skyline, time, and city activity
- Adaptive procedural score and city ambience that respond to the current economy
- Persistent active-match autosave with an at-a-glance resume dossier, settings, career statistics, and local leaderboard
- Persistent faction mastery tracks campaigns, wins, record empire value, and victory doctrines across all eight networks
- Autonomous Watch Demo mode
- Resolution-aware large-screen command center and camera zoom controls
- Installable mobile web app with offline shell, touch-pannable board, swipeable command cards, safe-area controls, and native-style bottom sheets
- Reduced-motion and sound-independent feedback support
- Persistent Standard, Large, and XL interface text modes independent of browser zoom
- Keyboard city commands and controller-first focus navigation with visible focus treatment across menus, planning, modals, and play

## Stack

- Vite
- React
- TypeScript
- Zustand with versioned local persistence
- Vitest
- CSS/SVG-style procedural presentation; no copyrighted or hotlinked art assets
- Web Audio API for policy-safe, interaction-triggered sound cues

## Run locally

```bash
npm install
npm run dev
```

Open the local address printed by Vite. The default is `http://127.0.0.1:4173/`.

## Production build

```bash
npm run build
npm run preview
```

## Tests

```bash
npm test
```

For the complete studio gate—types, tests, production build, and enforceable bundle budgets—run:

```bash
npm run verify
```

The 31-test suite verifies the eight-faction roster, exact seeded rival previews and redraws, unique strategic edges, persistent faction mechanics and mastery, a 160-match faction balance tournament, title-to-setup and autosave-resume journeys, complete operation cadence, Rise campaign advancement and finale gating, organization ranking, keyboard city commands, cash-constrained recovery, specialist records, cross-role assignments, rival displacement and diplomacy, the rival dossier, doctrine victories, persistent text scaling, deterministic movement, route decisions, acquisition accounting, construction and upgrading, operating income, tactical actions, district reach, enforcement, city choices, auctions, financing and redemption, net worth, complete match resolution, cash invariants, and winner variety.

## Architecture

```text
src/game/content.ts   City, district, block, business, event, and action data
src/game/engine.ts    Pure deterministic rules and AI decisions
src/game/rng.ts       Seeded random-number generation
src/game/types.ts     Versioned game-state and content contracts
src/store.ts          UI commands and persisted application state
src/components/       Rendering and interaction surfaces
src/audio.ts          Browser-safe procedural sound architecture
```

Game rules do not depend on React. Rendering reads state and issues typed commands; persistence stores a versioned snapshot. A future city can be added through content definitions without rewriting the match engine.

During local development, append `?debug=1` to the game URL to expose studio-only controls for cash, late-game setup, city development, and event triggering. These controls are excluded from production builds.

## Studio and publishing handoff

- [Studio handoff](STUDIO_HANDOFF.md): product statement, architecture, verification, provenance, controls, boundaries, and recommended work packages.
- [Publishing readiness](PUBLISHING_READINESS.md): requirement-by-requirement evidence matrix separating proven repository work from external QA, certification, legal, localization, and native-platform gates.
- [Premium production plan](AAA_PRODUCTION_PLAN.md): milestone vision, current implementation status, and honest scope limits.
- [Gangsters benchmark audit](GANGSTERS_BENCHMARK_AUDIT.md): source-backed design benchmark and modernization strategy.
- [Faction balance report](FACTION_BALANCE_REPORT.md): reproducible tournament method, exact faction results, enforced bounds, tuning history, and limitations.
- [Responsive QA](RESPONSIVE_QA.md): live viewport measurements, initial failures, implemented corrections, and the remaining refreshed-capture gate.

## Controls

### Desktop

- Click **Draw the route**, then choose the free street line or pay ¤30 to take the express two blocks farther.
- At the start of each epoch, choose an operation, eligible specialist, and target district—or stay dark to preserve capital.
- Click city blocks to inspect ownership, income, and development.
- Use **Acquire**, **Build**, **Upgrade**, tactical cards, or **End turn** from the turn console.
- Open **Your Empire** for liabilities, repayment, asset escrow, redemption, and portfolio performance.
- Select 1×, 2×, or 3× speed for AI turns.
- Keyboard: `R` draws a route, `1`/`2` chooses street/express, `A` acquires, `P` passes, `E` ends the turn, `O` opens the portfolio, and `Esc` closes layered surfaces.

### Controller

- D-pad navigates visible interactive controls and adjusts focused sliders, A activates the focused control, and B backs out of dialogs, drawers, and menus.
- Controller focus receives a high-contrast orange treatment without changing mouse or touch presentation.

### Mobile

- Drag the city board to inspect districts.
- Swipe operation, specialist, district, and rival strips; the primary commitment control stays above the device safe area.
- Tap a block to open its native-style bottom sheet.
- Swipe horizontal player and identity strips.
- All essential turn controls remain anchored above the device safe area.
- Install from the browser to launch in a standalone, app-like window; the last loaded shell remains available offline.

## Multiplayer notes

The current production build deliberately protects the complete human-versus-AI game. Game rules, rendering, and persistence are already separated so a server-authoritative room layer can submit commands to the same deterministic engine later. No incomplete or misleading room UI is exposed in this build.

## Content authoring

Districts, blocks, businesses, market conditions, events, actions, identities, and AI archetypes live in `src/game/content.ts`. Balance values are centralized alongside those definitions. New content should be added through the typed schemas rather than embedded in UI components.
