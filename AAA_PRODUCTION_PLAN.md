# Block Syndicate — Premium Production Plan

## Honest starting point

The existing build is a functional, branded browser strategy prototype. It is not an AAA game and is not ready for a Game Pass pitch as a shipping product.

The immediate screenshot audit at a 1944×1286 viewport found 158 visible elements below 10px, 172 below 12px, and some decorative/information text at 3–6px. The city was capped at 850px inside a much larger play space, creating a distant-board composition and large dead zones.

## Execution status — current repository

- Implemented: large-resolution command-center composition, larger readable surfaces, expanded city board, desktop/mobile camera controls, and an explicit mobile legibility pass.
- Implemented: reactive city presentation driven by day cycle, market state, development density, contested reach, player Heat, and an always-visible operating strip.
- Implemented: six named specialists per organization with distinct original role portraits carried through planning, live execution, and settlement; six crypto-noir operations; district network reach; operator progression and compromise recovery.
- Implemented: a full-game New Carthage visual-system pass across title, setup, command center, city board, weekly operations, property dossiers, negotiation, auction, portfolio, execution, and settlement; a new 16:9 master panorama plus original environment art for all eight districts.
- Implemented: liquidity, influence, compute, trust, and Heat mechanics; Heat enforcement consequences; resource-driven operation odds, negotiations, and business returns.
- Implemented: five distinct victory doctrines with visible progress; cross-role assignments; competitive district reach; persistent rival sentiment, grudges, relationship-weighted deals and AI targeting, inspectable rival dossiers, and brokered stand-downs; operator service records and scars.
- Implemented: five organization ranks with mechanical progression and a selectable five-act Rise campaign with authored objectives, rewards, transition headlines, and a doctrine-driven finale.
- Implemented: eight Shido-network factions—CCC, Blue Clan, dogwifsuit, Red Clan, BPL, HODLJeets, Shidoshi Ninjas, and the GOGs—with unique strategic edges, persistent simulation passives, AI doctrines, faction copy, colours, and final in-game portraits.
- Implemented: swipeable mobile command decks, safe-area commitment controls, bottom sheets, installable standalone manifest, and offline shell.
- Implemented: player-controlled Standard, Large, and XL interface text modes that persist independently of browser zoom.
- Implemented: keyboard gameplay shortcuts and controller-first D-pad/A/B focus navigation with high-contrast focus treatment.
- Implemented: an explicit autosave resume dossier showing mode, campaign act or organization rank, turn, and current empire value before re-entry.
- Implemented: persistent eight-faction mastery recording campaigns, wins, best empire, and completed victory doctrines to reward varied replays without timers or coercive retention mechanics.
- Verified: production build, static type checks, 31 rules/interface tests, eight-faction uniqueness, exact seeded opposition previews/redraws, starting edges, persistent mechanics and mastery recording, a 160-match enforced faction tournament, title-to-command and autosave-resume journeys, Rise campaign transition/finale gating, organization rank, rival diplomacy/dossier, keyboard travel flow, text-scale persistence, doctrine victory, and complete-match simulation.
- Visual QA in progress: the redesigned full-HD title, setup, command center, and district dossier plus the 390×844 title, setup, planner, and city now pass without page-level overflow. The laptop planner keeps its complete weekly decision and commitment controls visible together, and phone swipe decks no longer expose browser-default scrollbar chrome. Full 1440p/4K device-matrix sign-off plus physical-device testing remain. See `RESPONSIVE_QA.md` and `AAA_VISUAL_REDESIGN.md`.

## Product vision

Block Syndicate is a single-player crypto-noir empire simulation about people, power, liquidity, loyalty, and contagion in the fictional city of New Carthage.

The player should feel brilliant when a coordinated epoch succeeds, responsible when leverage cascades through the city, and personally betrayed when a trusted operator defects with access to the treasury.

## Milestone 1 — Readable command center

**Deliverables**

- Resolution-aware interface composition from 375×667 through 2560×1440.
- Minimum readable interface scale; no essential gameplay text below 11px at desktop resolutions.
- City occupies the play field instead of floating in a dead zone.
- Larger character, property, feed, market, and turn surfaces.
- Camera zoom/focus controls and an intentional large-screen composition.

**Gate**

At 1920×1080, the player can read all essential UI at normal browser zoom and the city is the dominant visual object.

## Milestone 2 — Organization and epochs

**Deliverables**

- Capital, liquidity, influence, compute, trust, and heat resources.
- Recruitable named operators with role, skill, loyalty, nerve, greed, and hidden pressure.
- Planning phase with team and operation assignments.
- Live execution phase with visible travel, operation beats, collisions, and limited interventions.
- Settlement report explaining outcome, cause, revenue, risk, injuries/defections, and rival intent.

**Gate**

A ten-minute session produces a story involving a named operator that could not be described as a property-board turn.

## Milestone 3 — Crypto-noir city simulation

**Deliverables**

- District demand, population, regulatory posture, sentiment, security, and infrastructure.
- Fronts, protocols, validator networks, liquidity pools, custody, media, and political operations.
- Visible capital/information flows and state changes on the city.
- Regulatory investigations, enforcement, bank runs, security incidents, and market contagion.
- Rival factions with goals, alliances, grudges, concessions, and distinct operating models.

**Gate**

The city visibly tells the state of the economy without requiring the player to open a ledger.

## Milestone 4 — Campaign, progression, and endings

**Deliverables**

- Authored rise campaign plus procedural sandbox.
- Headquarters and organization progression.
- Multiple victory paths: liquidity dominance, infrastructure control, governance coalition, institutional exit, or last network standing.
- Defeat/recovery arcs and post-victory legacy play.
- Persistent operator history, city chronology, and career profile.

**Gate**

Finishing one objective opens a meaningful new phase rather than abruptly ending the player's relationship with the city.

## Milestone 5 — Premium presentation

**Deliverables**

- Final visual target for one district before citywide asset expansion.
- Character art direction, portraits, reactions, and authored encounter framing.
- Cinematic camera director, construction, crowds, transit, weather, crises, and skyline evolution.
- Adaptive score, district soundscape, operation audio, settlement stingers, and accessibility captions.
- Controller, keyboard, mouse, touch, reduced-motion, text-scale, and color-accessible support.

**Gate**

Screenshots communicate a distinctive game fantasy without explanatory copy.

## Milestone 6 — Platform-quality release candidate

**Deliverables**

- Performance budgets, telemetry hooks, crash recovery, safe migrations, and long-session testing.
- Automated rule, save, input, responsive, visual-regression, and full-journey coverage.
- Balance data from thousands of simulations and structured external playtests.
- Platform services abstraction for achievements, cloud saves, controller, and packaging.
- Store/publisher build, accessibility statement, content review, and legal review.

**Gate**

The build survives external players, multiple machines, long campaigns, patch migrations, and platform certification preparation.

## Scope truth

“AAA grade” is a quality target, not something one local browser pass can honestly certify. Bespoke production art, animation, voice, console packaging, platform certification, server infrastructure, legal review, and external QA require a funded multidisciplinary team. This repository can become an exceptional, publisher-worthy vertical slice and technical foundation; it must not falsely claim completed Game Pass certification.
