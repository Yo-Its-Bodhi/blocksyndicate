# Responsive Visual QA

## Live inspection evidence

The setup journey was inspected in the in-app browser against the running production preview.

| Viewport | Page width | Horizontal overflow | Page height | Result |
|---|---:|---:|---:|---|
| 1925 × 1272 | 1925 | None | 1272 | Failed initial legibility gate |
| 390 × 844 | 375 excluding scrollbar | None | 1404 scrollable | Failed initial type/touch gate |

## Refreshed operation-journey evidence

The corrected build was subsequently reloaded and exercised through planning → execution → settlement.

| Viewport | Journey surfaces | Page-level overflow | Result |
|---|---|---:|---|
| Large desktop | Planning, live execution, settlement | None observed | Passed; high-resolution execution and report surfaces now use a larger physical footprint and readable type |
| 1920 × 1080 | Redesigned title, setup, command center, Foundry dossier | None (`1920px` client and scroll widths) | Passed; the full-bleed world composition fills the canvas, setup fits without vertical spill, and closed/open property dossiers no longer enlarge the document |
| 1440 × 900 laptop | Weekly planner | None | Passed after the planner-fit pass; operation, operator, all eight district targets, doctrine progress, command read, and both commitment actions remain visible together without an internal vertical scroll |
| 390 × 844 | Planning, live execution, settlement | None (`390px` client and scroll widths) | Passed; specialist art remains legible, controls stay in reach, and settlement becomes a bottom sheet |

Operation, operator, district, doctrine, and settlement-change decks intentionally swipe horizontally on phone. Their browser-native scrollbars are suppressed while touch and trackpad scrolling remain available; the document itself does not overflow.

## Findings

- The large-screen composition was clean but constrained to 1200px, leaving excessive unused space.
- Faction descriptions, match descriptions, and rival intelligence remained visually too small on a high-resolution display.
- The setup heading reported a small vertical overflow because its condensed line box was too tight.
- Phone layout had no horizontal page overflow and correctly became a scrollable single column.
- The phone Back control and difficulty segments were below the 44px touch-target requirement.
- The range control exposed only a 16px-high box even though its visual track was usable.
- The safe-area launch control remained anchored and the faction strip remained horizontally swipeable.

## Corrections implemented

- Expanded setup content to 1480px on large displays.
- Increased card spacing and all essential setup, faction, mode, rival, and control typography.
- Enlarged faction portraits and cards at desktop scale.
- Corrected heading line height.
- Enforced 44px phone Back, difficulty, and range controls.
- Increased mobile match/faction descriptions and retained bottom safe-area padding.
- Reflowed the laptop-height weekly planner into a fixed command surface with compact operator rows, four-column district targeting, and an always-visible commitment footer.
- Removed browser-native horizontal scrollbar chrome from the phone command decks and settlement changes without removing swipe access.

## Remaining proof

The corrected production build and its redesigned core journey now pass live full-HD desktop, 1440×900 laptop, and phone after-capture checks. Final release sign-off still requires dedicated 1440p and 4K captures plus a physical touch-device pass.
