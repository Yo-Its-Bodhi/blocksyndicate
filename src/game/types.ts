export type Category =
  | "food"
  | "retail"
  | "nightlife"
  | "service"
  | "culture"
  | "corporate"
  | "questionable";
export type Difficulty = "casual" | "sharp" | "ruthless";
export type MatchMode = "quick" | "standard" | "empire" | "rise";
export type Phase =
  | "planning"
  | "executing"
  | "settlement"
  | "roll"
  | "route"
  | "moving"
  | "property"
  | "action"
  | "ai"
  | "event"
  | "auction"
  | "finished";
export type OperatorRole =
  "trader" | "engineer" | "fixer" | "auditor" | "strategist" | "security";

export interface District {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  accent: string;
  affinity: Category[];
  baseMultiplier: number;
  description: string;
}

export interface BlockDefinition {
  id: string;
  name: string;
  districtId: string;
  price: number;
  baseIncome: number;
  prestige: number;
  slots: number;
  landmark?: boolean;
  landmarkName?: string;
}

export interface BusinessDefinition {
  id: string;
  name: string;
  category: Category;
  price: number;
  income: number;
  risk: number;
  description: string;
  affinities: string[];
  synergyTags: string[];
}

export interface OwnedBlock {
  blockId: string;
  ownerId: string;
  level: number;
  businessId?: string;
  mortgaged?: boolean;
}

export interface Player {
  id: string;
  factionId?: string;
  name: string;
  identity: string;
  color: string;
  symbol: string;
  cash: number;
  position: number;
  isAI: boolean;
  aiStyle?: string;
  difficulty?: Difficulty;
  bankrupt: boolean;
  actions: string[];
}

export interface EconomyState {
  id: string;
  name: string;
  description: string;
  category?: Category;
  districtId?: string;
  multiplier: number;
  turnsRemaining: number;
}

export interface GameLog {
  id: number;
  turn: number;
  kind: "move" | "money" | "build" | "event" | "control" | "system";
  text: string;
  playerId?: string;
}

export interface MatchStats {
  revenue: Record<string, number>;
  purchases: Record<string, number>;
  businesses: Record<string, number>;
  biggestPurchase: { playerId: string; name: string; value: number } | null;
  startingWorth: Record<string, number>;
}

export type VictoryPath =
  "liquidity" | "infrastructure" | "coalition" | "economic" | "survival";

export interface GameState {
  version: 1;
  seed: number;
  mode: MatchMode;
  turn: number;
  round: number;
  maxTurns: number;
  currentPlayerIndex: number;
  phase: Phase;
  roll: number | null;
  players: Player[];
  owned: Record<string, OwnedBlock>;
  economy: EconomyState;
  hotDistrictId: string;
  selectedBlockId: string | null;
  pendingBlockId: string | null;
  lastEvent: string | null;
  pendingEventId: string | null;
  logs: GameLog[];
  winnerId: string | null;
  victoryPath: VictoryPath | null;
  stats: MatchStats;
  tutorialStep: number;
  careerRecorded: boolean;
  liabilities: Record<string, number>;
  marketHistory: string[];
  advantages: Record<string, PlayerAdvantages>;
  blockValueBonus: Record<string, number>;
  auction: AuctionState | null;
  resources: Record<string, EmpireResources>;
  crew: CrewMember[];
  plannedOperation: PlannedOperation | null;
  epochReport: EpochReport | null;
  epoch: number;
  districtReach: Record<string, Record<string, number>>;
  organization: Record<string, OrganizationProgress>;
  campaignChapter: number;
  relations: Record<string, Record<string, number>>;
}

export interface PlayerAdvantages {
  permits: number;
  shields: number;
  rollBonus: number;
  bidCredit: number;
  sponsoredDistrictId?: string;
}
export interface AuctionState {
  blockId: string;
  initiatorId: string;
  aiLeaderId: string | null;
  currentBid: number;
}
export interface EmpireResources {
  liquidity: number;
  influence: number;
  compute: number;
  trust: number;
  heat: number;
}
export interface OrganizationProgress {
  xp: number;
}
export interface CrewMember {
  id: string;
  ownerId: string;
  name: string;
  callsign: string;
  role: OperatorRole;
  skill: number;
  loyalty: number;
  nerve: number;
  greed: number;
  status: "ready" | "working" | "compromised";
  operations: number;
  successes: number;
  scars: string[];
}
export interface PlannedOperation {
  playerId: string;
  operationId: string;
  operatorId: string;
  targetDistrictId: string;
}
export interface EpochReport {
  headline: string;
  summary: string;
  success: boolean;
  operatorId: string;
  operationId: string;
  targetDistrictId: string;
  changes: string[];
}
export interface OperationDefinition {
  id: string;
  name: string;
  category: "growth" | "influence" | "security" | "shadow";
  role: OperatorRole;
  cost: number;
  risk: number;
  description: string;
  successText: string;
  failureText: string;
  rewards: Partial<EmpireResources> & { cash?: number };
  failure: Partial<EmpireResources> & { cash?: number };
}

export type EventEffect =
  | { type: "cash"; amount: number; target: "current" | "all" | "richest" }
  | { type: "debt"; cash: number; debt: number }
  | { type: "economy"; economyId: string }
  | { type: "hot"; districtId: string | "current" | "random" }
  | { type: "action"; actionId: string }
  | { type: "tax-blocks"; amount: number; target: "all" | "current" };

export interface CityEventChoice {
  label: string;
  description: string;
  effects: EventEffect[];
}
export interface CityEventDefinition {
  id: string;
  eyebrow: string;
  headline: string;
  story: string;
  choices: [CityEventChoice, CityEventChoice];
}

export interface CareerStats {
  games: number;
  wins: number;
  lifetimeRevenue: number;
  blocksPurchased: number;
  businessesBuilt: number;
  landmarksBuilt: number;
  biggestEmpire: number;
  bankruptcies: number;
  districtCaptures: number;
  factionMastery: Record<string, FactionMastery>;
}

export interface FactionMastery {
  games: number;
  wins: number;
  bestEmpire: number;
  doctrines: VictoryPath[];
}
