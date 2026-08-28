# Faction Balance Report

## Automated tournament

- Build: current local production source
- Format: 160 seeded Quick matches
- Field: four autonomous Sharp-difficulty factions per match
- Selection: rotating exclusion plus dispersed deterministic seeds
- Completion guard: 220 simulation steps
- Enforced bounds: every match completes; every faction appears at least 65 times, wins at least three matches, and remains between 4% and 48% win rate while present

| Faction | Appearances | Wins | Win rate while present |
|---|---:|---:|---:|
| Crazy Chicken Clan | 94 | 33 | 35.1% |
| Blue Clan | 81 | 12 | 14.8% |
| dogwifsuit | 75 | 7 | 9.3% |
| Red Clan | 74 | 22 | 29.7% |
| BPL | 86 | 7 | 8.1% |
| HODLJeets | 75 | 32 | 42.7% |
| Shidoshi Ninjas | 81 | 33 | 40.7% |
| GOGs | 74 | 14 | 18.9% |

## Changes produced by the audit

The first representative run exposed HODLJeets at a 64% conditional win rate and GOGs at 2.2%. The production values were changed rather than weakening the test: HODLJeets lost an excessive opening liquidity injection and received a sharper risk/reward curve; GOG income, dogwifsuit mobility usage, BPL counter-intelligence, and conservative AI reserves were corrected. The final run above satisfies the enforced competitive bounds.

## Interpretation and limits

This proves deterministic rule stability and detects extreme autonomous-faction dominance. It does not prove human competitive balance. Before publication, the studio should add difficulty-separated samples, Standard and Rise simulations, human telemetry, matchup matrices, first-pick advantage analysis, and structured external playtests. Balance must remain a monitored production process, not a one-time certification.
