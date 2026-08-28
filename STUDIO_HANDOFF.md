# Block Syndicate — Studio Handoff

## Product statement

Block Syndicate is a fictional crypto-noir organization strategy game set in New Carthage. The player commands named specialists, commits weekly operations, manages trust and Heat, fights rivals for district reach, builds fronts and infrastructure, grows a headquarters, and pursues one of five victory doctrines.

The creative benchmark is the organizational fantasy and planning/execution cadence of *Gangsters: Organized Crime*, modernized with clear forecasts, concise consequence reporting, faster execution, accessible inputs, responsive presentation, and fictional systems that do not teach real financial exploitation.

## Current playable slice

- Eight fully portrayed Shido-network factions with distinct identities, starting cards, persistent rule-changing passives, colours, and AI strategic doctrines; standard matches draw from the wider roster rather than crowding every faction onto one board.
- Quick, Standard, Empire, and five-act Rise formats.
- Planning → execution → settlement → city-route cadence.
- Six named specialists per organization with distinct role portraits visible across planning, execution, and settlement, plus service records, scars, skill, loyalty, nerve, greed, and compromise states.
- Six operation families, five empire resources, competitive district reach, persistent rival relations and stand-down negotiations, enforcement, economic cycles, auctions, asset negotiations, credit, recovery, and 30 crypto-noir fronts.
- Five victory doctrines and five organization ranks.
- Autonomous opponents with style, difficulty, property strategy, operation priorities, and contested-district targeting.
- Desktop, tablet, mobile, keyboard, touch, and controller-first navigation.
- Reactive New Carthage presentation communicates its day cycle, market mood, business density, contested districts, network activity, and enforcement state directly on the board.
- Versioned local autosave (schema 13) with an at-a-glance resume dossier, faction migration and mastery archive, career record, settings, reduced motion, three interface-text scales, procedural audio, installable manifest, and offline shell.

## Technical architecture

| Area | Authority |
|---|---|
| Deterministic rules, progression, victory, AI | `src/game/engine.ts` |
| Typed state and content contracts | `src/game/types.ts` |
| Districts, properties, fronts, economies, actions | `src/game/content.ts` |
| Operations and specialist roster generation | `src/game/operations.ts` |
| Consequential city choices | `src/game/events.ts` |
| Persisted commands and migration | `src/store.ts` |
| Rendering and interaction | `src/components/` |
| Procedural soundscape | `src/audio.ts` |
| Responsive presentation | `src/styles.css` |

Rules are independent of React. Seeded simulation, UI commands, rendering, and persistence remain separable for future server-authoritative multiplayer or native-shell work.

## Production verification

Run:

```bash
npm install
npm run verify
```

The command enforces static type checks, all deterministic and interface tests, the production build, and bundle budgets. Current automated coverage includes the title-to-command journey, operation cadence, campaign transition/finale gating, rank progression, doctrine victory, enforcement, auctions, financing, keyboard movement, full match completion, and a 160-match faction tournament.

`npm run balance` runs the dedicated faction tournament. Exact participation, wins, tuning history, enforced bounds, and limitations are recorded in [FACTION_BALANCE_REPORT.md](FACTION_BALANCE_REPORT.md).

## Asset provenance

- UI, city board, icons, motion, and procedural visual systems are repository-native CSS/React/SVG work.
- Fonts are locally bundled open-source Fontsource packages.
- `public/world/new-carthage-panorama.webp` is original generated environment art created for this project and used as the full-bleed title/setup world anchor.
- `public/districts/*.webp` contains original generated environment art for all eight New Carthage districts; the images contain no text, logos, cryptocurrency marks, or borrowed game imagery.
- `public/factions/*.webp` and `public/operators/*.webp` are original generated faction and specialist portraits created for this project, compressed for the shipped interface, and contain no real logos or cryptocurrency marks.
- No real-money token, wallet, wagering, or paid competitive system exists in the core game.

## Platform/input map

- Mouse/touch: complete interaction path.
- Keyboard: R route, 1/2 street/express, A acquire, P pass, E end turn, O portfolio, Escape close.
- Controller: D-pad navigate/adjust sliders, A activate, B back.
- Mobile: safe-area turn controls, horizontal command decks, pannable/zoomable city, bottom sheets, standalone install, offline shell.

## Known production boundaries

The repository is a premium vertical slice and technical foundation, not a certified console submission. The following require external production:

- Refreshed after-captures across the full target device matrix. Large-desktop, 1440×900 laptop, and 390×844 planning/execution/settlement corrections are now proven live in `RESPONSIVE_QA.md`; full 1080p, 1440p, 4K, and physical-device sign-off remain.
- Bespoke city/character asset expansion, authored animation, final score, voice, localization, and cinematic content.
- External accessibility audit, usability playtests, long-session QA, crash telemetry, and balance telemetry.
- Platform SDK integration, native packaging, cloud saves, achievements, compliance, age/content rating, legal review, privacy review, and certification.
- Publisher positioning, market testing, production budget, staffing plan, and milestone schedule.

## Recommended next studio work packages

1. Approve one final district as the next asset-quality target; the eight faction and six specialist portrait sets are now integrated targets.
2. Run structured phone, laptop, 1080p, 1440p, 4K, keyboard, and controller usability sessions.
3. Expand Rise into authored encounters and relationship decisions between acts.
4. Add localization infrastructure, remapping, screen-reader pass, telemetry abstraction, and crash recovery.
5. Package a native PC vertical slice, capture trailer footage, and conduct publisher playtests before console scope.
