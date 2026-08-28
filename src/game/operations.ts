import type { CrewMember, OperationDefinition, OperatorRole } from "./types";

export const OPERATIONS: OperationDefinition[] = [
  {
    id: "liquidity-drive",
    name: "Route Liquidity",
    category: "growth",
    role: "trader",
    cost: 55,
    risk: 18,
    description:
      "Move market depth into a district before rivals recognize the demand.",
    successText:
      "The books deepen and larger clients begin routing through your network.",
    failureText: "The market detects the push and counterparties pull back.",
    rewards: { liquidity: 16, trust: 4, cash: 80 },
    failure: { liquidity: -7, heat: 5, cash: -25 },
  },
  {
    id: "validator-deploy",
    name: "Deploy Validator Grid",
    category: "growth",
    role: "engineer",
    cost: 70,
    risk: 14,
    description:
      "Install fictional validation infrastructure and secure district throughput.",
    successText: "New infrastructure comes online without interruption.",
    failureText:
      "Deployment slips and emergency contractors consume the budget.",
    rewards: { compute: 18, trust: 5, cash: 45 },
    failure: { compute: 3, trust: -4, cash: -35 },
  },
  {
    id: "capital-dinner",
    name: "Court the Capital Table",
    category: "influence",
    role: "fixer",
    cost: 45,
    risk: 22,
    description:
      "Bring investors, media, and district power brokers into one private room.",
    successText: "The room leaves repeating your version of the future.",
    failureText:
      "A rival controls the conversation and your invitation list leaks.",
    rewards: { influence: 17, liquidity: 7, trust: 3 },
    failure: { influence: -6, heat: 5, trust: -3 },
  },
  {
    id: "protocol-audit",
    name: "Commission Deep Audit",
    category: "security",
    role: "auditor",
    cost: 60,
    risk: 10,
    description:
      "Stress-test the network and expose weak obligations before the city does.",
    successText:
      "The audit closes risk and produces a rare public vote of confidence.",
    failureText:
      "The audit discovers more exposure than the market can comfortably ignore.",
    rewards: { trust: 15, heat: -9, compute: 5 },
    failure: { trust: -7, heat: 8, cash: -20 },
  },
  {
    id: "counter-intel",
    name: "Run Counter-Intelligence",
    category: "security",
    role: "strategist",
    cost: 40,
    risk: 20,
    description:
      "Map rival intent, planted narratives, and regulatory attention around one district.",
    successText:
      "The fog clears. Rival routes and enforcement pressure become legible.",
    failureText: "The source was cultivated by somebody else.",
    rewards: { influence: 10, trust: 5, heat: -4 },
    failure: { influence: -4, heat: 6 },
  },
  {
    id: "shadow-listing",
    name: "Open Shadow Listing",
    category: "shadow",
    role: "security",
    cost: 35,
    risk: 46,
    description:
      "Use a fictional grey-market desk to capture fees before formal approval arrives.",
    successText:
      "Volume floods the private desk and the treasury records an exceptional week.",
    failureText: "Surveillance traces the desk and counterparties disappear.",
    rewards: { cash: 170, liquidity: 10, heat: 12, trust: -4 },
    failure: { cash: -80, heat: 18, trust: -12 },
  },
];

const NAMES = [
  ["Anika Rao", "Lattice"],
  ["Marcus Flint", "Gravel"],
  ["June Park", "Proxy"],
  ["Darius Cole", "Switch"],
  ["Leila Sayeed", "Sable"],
  ["Owen March", "Vox"],
  ["Inez Ward", "Cipher"],
  ["Cal Mercer", "North"],
  ["Priya Knox", "Halo"],
  ["Rafe Okoro", "Ledger"],
  ["Mina Vale", "Relay"],
  ["Theo Brass", "Lock"],
  ["Yara Quinn", "Static"],
  ["Sol Rook", "Atlas"],
  ["Nadia Voss", "Echo"],
  ["Eli Rowe", "Kite"],
  ["Sora Keene", "Index"],
  ["Nico Park", "Kernel"],
] as const;
const ROLES: OperatorRole[] = [
  "trader",
  "engineer",
  "fixer",
  "auditor",
  "strategist",
  "security",
];

export function createCrew(playerIds: string[]): CrewMember[] {
  let offset = 0;
  return playerIds.flatMap((ownerId, seat) =>
    ROLES.map((role, index) => {
      const identity = NAMES[(offset++ + seat * 2) % NAMES.length]!;
      return {
        id: `${ownerId}-op-${index}`,
        ownerId,
        name: identity[0],
        callsign: identity[1],
        role,
        skill: 58 + ((seat * 13 + index * 9) % 31),
        loyalty: 56 + ((seat * 7 + index * 11) % 37),
        nerve: 50 + ((seat * 17 + index * 8) % 42),
        greed: 25 + ((seat * 19 + index * 12) % 61),
        status: "ready" as const,
        operations: 0,
        successes: 0,
        scars: [],
      };
    }),
  );
}
