import {
  ACTIONS,
  AI_STYLES,
  BLOCKS,
  BUSINESSES,
  DISTRICTS,
  ECONOMIES,
  IDENTITIES,
} from "./content";
import { CITY_EVENTS } from "./events";
import { createCrew, OPERATIONS } from "./operations";
import { pick, random } from "./rng";
import type {
  BusinessDefinition,
  CareerStats,
  Difficulty,
  GameState,
  MatchMode,
  OwnedBlock,
  Player,
} from "./types";

export const MODE_RULES: Record<
  MatchMode,
  { label: string; rounds: number; cash: number; description: string }
> = {
  quick: {
    label: "Quick",
    rounds: 12,
    cash: 950,
    description: "12 turns each · highest Empire Value wins.",
  },
  standard: {
    label: "Standard",
    rounds: 20,
    cash: 1150,
    description: "20 turns each · a fuller city economy.",
  },
  empire: {
    label: "Empire",
    rounds: 30,
    cash: 1450,
    description: "30 turns each · long-form district warfare.",
  },
  rise: {
    label: "The Rise",
    rounds: 24,
    cash: 825,
    description: "24 turns each · five-act objective campaign.",
  },
};

export const EMPTY_CAREER: CareerStats = {
  games: 0,
  wins: 0,
  lifetimeRevenue: 0,
  blocksPurchased: 0,
  businessesBuilt: 0,
  landmarksBuilt: 0,
  biggestEmpire: 0,
  bankruptcies: 0,
  districtCaptures: 0,
  factionMastery: {},
};

const freshAdvantage = () => ({
  permits: 0,
  shields: 0,
  rollBonus: 0,
  bidCredit: 0,
});
const freshResources = () => ({
  liquidity: 35,
  influence: 22,
  compute: 28,
  trust: 58,
  heat: 4,
});
const freshOrganization = () => ({ xp: 0 });
const factionFor = (player: Player) =>
  IDENTITIES.find(
    (faction) =>
      faction.id === player.factionId || faction.name === player.name,
  );
const ORGANIZATION_RANKS = [
  { level: 1, name: "Cell", threshold: 0, next: 40 },
  { level: 2, name: "Desk", threshold: 40, next: 100 },
  { level: 3, name: "Network", threshold: 100, next: 180 },
  { level: 4, name: "Consortium", threshold: 180, next: 280 },
  { level: 5, name: "Syndicate", threshold: 280, next: null },
] as const;

export function organizationRank(game: GameState, playerId: string) {
  const xp = game.organization?.[playerId]?.xp ?? 0;
  const rank =
    [...ORGANIZATION_RANKS]
      .reverse()
      .find((candidate) => xp >= candidate.threshold) ?? ORGANIZATION_RANKS[0];
  const span = rank.next === null ? 1 : rank.next - rank.threshold;
  return {
    ...rank,
    xp,
    progress:
      rank.next === null
        ? 100
        : Math.min(100, Math.floor(((xp - rank.threshold) / span) * 100)),
  };
}

const RISE_ACTS = [
  {
    title: "The Quiet Cell",
    goal: "Run two operations and establish 30 total district reach.",
  },
  {
    title: "The First Front",
    goal: "Open three fronts and advance the organization to Desk.",
  },
  {
    title: "The Glass Investigation",
    goal: "Reach 65 trust and 45 compute while holding Heat at 30 or less.",
  },
  {
    title: "City Without Permission",
    goal: "Build 100 total district reach and advance to Network.",
  },
  {
    title: "The Exit",
    goal: "Complete a victory doctrine before the final registry closes.",
  },
] as const;

export function campaignDirective(game: GameState, playerId: string) {
  const chapter = Math.max(1, Math.min(5, game.campaignChapter || 1));
  const resources = game.resources[playerId] ?? freshResources();
  const totalReach = Object.values(game.districtReach[playerId] ?? {}).reduce(
    (sum, value) => sum + value,
    0,
  );
  const operations = game.crew
    .filter((member) => member.ownerId === playerId)
    .reduce((sum, member) => sum + member.operations, 0);
  const developed = Object.values(game.owned).filter(
    (owned) => owned.ownerId === playerId && owned.level > 0,
  ).length;
  const rank = organizationRank(game, playerId);
  const doctrine = Math.max(
    ...victoryDoctrineProgress(game, playerId).map((route) => route.progress),
  );
  const progress =
    chapter === 1
      ? Math.min(operations / 2, totalReach / 30)
      : chapter === 2
        ? Math.min(developed / 3, rank.level / 2)
        : chapter === 3
          ? Math.min(
              resources.trust / 65,
              resources.compute / 45,
              resources.heat <= 30 ? 1 : 30 / resources.heat,
            )
          : chapter === 4
            ? Math.min(totalReach / 100, rank.level / 3)
            : doctrine / 100;
  return {
    chapter,
    ...RISE_ACTS[chapter - 1]!,
    progress: Math.min(100, Math.floor(progress * 100)),
    complete: progress >= 1,
  };
}

function advanceRiseCampaign(game: GameState) {
  if (game.mode !== "rise" || game.campaignChapter >= 5) return;
  const human = game.players.find((player) => !player.isAI && !player.bankrupt);
  if (!human) return;
  const directive = campaignDirective(game, human.id);
  if (!directive.complete) return;
  game.campaignChapter++;
  const capital = 100 + directive.chapter * 25;
  human.cash += capital;
  const resources = game.resources[human.id];
  resources.influence = Math.min(100, resources.influence + 6);
  resources.compute = Math.min(100, resources.compute + 6);
  resources.trust = Math.min(100, resources.trust + 4);
  resources.heat = Math.max(0, resources.heat - 8);
  const next = RISE_ACTS[game.campaignChapter - 1]!;
  game.lastEvent = `RISE ACT ${game.campaignChapter} — ${next.title}`;
  log(
    game,
    `${game.lastEvent}. The organization receives ¤${capital} in committed capital. ${next.goal}`,
    "event",
    human.id,
  );
}

function gainOrganizationXp(game: GameState, playerId: string, amount: number) {
  const before = organizationRank(game, playerId);
  const progress = game.organization[playerId] ?? freshOrganization();
  progress.xp += amount;
  game.organization[playerId] = progress;
  const after = organizationRank(game, playerId);
  if (after.level > before.level) {
    log(
      game,
      `ORGANIZATION ASCENDANT — ${game.players.find((player) => player.id === playerId)!.name} advances from ${before.name} to ${after.name}.`,
      "control",
      playerId,
    );
  }
}

export function relationScore(game: GameState, playerId: string, rivalId: string) {
  return game.relations?.[playerId]?.[rivalId] ?? 0;
}

export function relationLabel(score: number) {
  if (score >= 60) return "ACCORD";
  if (score >= 25) return "OPEN CHANNEL";
  if (score > -25) return "WATCHFUL";
  if (score > -60) return "HOSTILE";
  return "VENDETTA";
}

function adjustRelation(
  game: GameState,
  playerId: string,
  rivalId: string,
  amount: number,
) {
  const apply = (from: string, to: string) => {
    game.relations[from] ??= {};
    game.relations[from][to] = Math.max(
      -100,
      Math.min(100, (game.relations[from][to] ?? 0) + amount),
    );
  };
  apply(playerId, rivalId);
  apply(rivalId, playerId);
}
const clone = (game: GameState): GameState => ({
  ...game,
  players: game.players.map((p) => ({ ...p, actions: [...p.actions] })),
  owned: Object.fromEntries(
    Object.entries(game.owned).map(([k, v]) => [k, { ...v }]),
  ),
  logs: [...game.logs],
  liabilities: { ...(game.liabilities ?? {}) },
  marketHistory: [...(game.marketHistory ?? [])],
  advantages: Object.fromEntries(
    game.players.map((p) => [
      p.id,
      { ...freshAdvantage(), ...(game.advantages?.[p.id] ?? {}) },
    ]),
  ),
  blockValueBonus: { ...(game.blockValueBonus ?? {}) },
  auction: game.auction ? { ...game.auction } : null,
  resources: Object.fromEntries(
    game.players.map((p) => [
      p.id,
      { ...freshResources(), ...(game.resources?.[p.id] ?? {}) },
    ]),
  ),
  organization: Object.fromEntries(
    game.players.map((player) => [
      player.id,
      { ...freshOrganization(), ...(game.organization?.[player.id] ?? {}) },
    ]),
  ),
  relations: Object.fromEntries(
    game.players.map((player) => [
      player.id,
      { ...(game.relations?.[player.id] ?? {}) },
    ]),
  ),
  crew: (game.crew ?? []).map((member) => ({
    ...member,
    operations: member.operations ?? 0,
    successes: member.successes ?? 0,
    scars: [...(member.scars ?? [])],
  })),
  plannedOperation: game.plannedOperation ? { ...game.plannedOperation } : null,
  epochReport: game.epochReport
    ? { ...game.epochReport, changes: [...game.epochReport.changes] }
    : null,
  districtReach: Object.fromEntries(
    game.players.map((p) => [
      p.id,
      {
        ...Object.fromEntries(DISTRICTS.map((d) => [d.id, 0])),
        ...(game.districtReach?.[p.id] ?? {}),
      },
    ]),
  ),
  stats: {
    ...game.stats,
    revenue: { ...game.stats.revenue },
    purchases: { ...game.stats.purchases },
    businesses: { ...game.stats.businesses },
    startingWorth: { ...game.stats.startingWorth },
  },
});
const log = (
  game: GameState,
  text: string,
  kind: GameState["logs"][number]["kind"] = "system",
  playerId?: string,
) => {
  game.logs.unshift({
    id: (game.logs[0]?.id ?? 0) + 1,
    turn: game.turn,
    kind,
    text,
    playerId,
  });
  game.logs = game.logs.slice(0, 60);
};

export function drawRivalFactions(
  identityIndex: number,
  aiCount: number,
  initialSeed: number,
) {
  let seed = initialSeed || 1;
  const roster = [...IDENTITIES];
  roster.splice(identityIndex % roster.length, 1);
  const rivals: (typeof IDENTITIES)[number][] = [];
  for (let index = 0; index < Math.min(aiCount, roster.length); index++) {
    let identity;
    [identity, seed] = pick(roster, seed);
    roster.splice(roster.indexOf(identity), 1);
    rivals.push(identity);
  }
  return { rivals, seed };
}

export function createGame(options: {
  mode: MatchMode;
  aiCount: number;
  difficulty: Difficulty;
  identityIndex: number;
  seed?: number;
  demo?: boolean;
}): GameState {
  let seed = options.seed ?? Date.now() >>> 0;
  const humanIdentity = IDENTITIES[options.identityIndex % IDENTITIES.length]!;
  const players: Player[] = [];
  if (!options.demo)
    players.push({
      id: "p0",
      factionId: humanIdentity.id,
      name: humanIdentity.name,
      identity: humanIdentity.role,
      color: humanIdentity.color,
      symbol: humanIdentity.symbol,
      cash: MODE_RULES[options.mode].cash,
      position: 0,
      isAI: false,
      bankrupt: false,
      actions: ["research", humanIdentity.action],
    });
  const totalAI = options.demo ? Math.max(3, options.aiCount) : options.aiCount;
  const draw = drawRivalFactions(options.identityIndex, totalAI, seed);
  seed = draw.seed;
  for (let i = 0; i < draw.rivals.length; i++) {
    const identity = draw.rivals[i]!;
    const style =
      AI_STYLES.find((candidate) => candidate.id === identity.aiStyle) ??
      AI_STYLES[i % AI_STYLES.length]!;
    players.push({
      id: `p${options.demo ? i : i + 1}`,
      factionId: identity.id,
      name: identity.name,
      identity: identity.role,
      color: identity.color,
      symbol: identity.symbol,
      cash: MODE_RULES[options.mode].cash,
      position: (i + 1) * 2,
      isAI: true,
      aiStyle: style.id,
      difficulty: options.difficulty,
      bankrupt: false,
      actions: [identity.action],
    });
  }
  let hot;
  [hot, seed] = pick(DISTRICTS, seed);
  const startingWorth = Object.fromEntries(players.map((p) => [p.id, p.cash]));
  return {
    version: 1,
    seed,
    mode: options.mode,
    turn: 1,
    round: 1,
    maxTurns: MODE_RULES[options.mode].rounds * (options.aiCount + 1),
    currentPlayerIndex: 0,
    phase: players[0]!.isAI ? "ai" : "planning",
    roll: null,
    players,
    owned: {},
    economy: { ...ECONOMIES[0]! },
    hotDistrictId: hot.id,
    selectedBlockId: null,
    pendingBlockId: null,
    lastEvent: null,
    pendingEventId: null,
    logs: [
      {
        id: 1,
        turn: 1,
        kind: "system",
        text: `Epoch 01 opens. ${hot.name} begins the market red-hot; every network is watching.`,
      },
    ],
    winnerId: null,
    victoryPath: null,
    stats: {
      revenue: Object.fromEntries(players.map((p) => [p.id, 0])),
      purchases: Object.fromEntries(players.map((p) => [p.id, 0])),
      businesses: Object.fromEntries(players.map((p) => [p.id, 0])),
      biggestPurchase: null,
      startingWorth,
    },
    tutorialStep: 0,
    careerRecorded: false,
    liabilities: Object.fromEntries(players.map((p) => [p.id, 0])),
    marketHistory: ["Steady Growth"],
    advantages: Object.fromEntries(
      players.map((p) => [p.id, freshAdvantage()]),
    ),
    blockValueBonus: {},
    auction: null,
    resources: Object.fromEntries(players.map((p) => [p.id, freshResources()])),
    organization: Object.fromEntries(
      players.map((player) => [player.id, freshOrganization()]),
    ),
    campaignChapter: options.mode === "rise" ? 1 : 0,
    relations: Object.fromEntries(
      players.map((player) => [
        player.id,
        Object.fromEntries(
          players.filter((rival) => rival.id !== player.id).map((rival) => [rival.id, 0]),
        ),
      ]),
    ),
    crew: createCrew(players.map((p) => p.id)),
    plannedOperation: null,
    epochReport: null,
    epoch: 1,
    districtReach: Object.fromEntries(
      players.map((p) => [
        p.id,
        Object.fromEntries(DISTRICTS.map((d) => [d.id, 0])),
      ]),
    ),
  };
}

export function planOperation(
  game: GameState,
  operationId: string,
  operatorId: string,
  targetDistrictId: string,
): GameState {
  const g = clone(game);
  const p = currentPlayer(g);
  const operation = OPERATIONS.find((item) => item.id === operationId);
  const operator = g.crew.find(
    (member) => member.id === operatorId && member.ownerId === p.id,
  );
  if (
    g.phase !== "planning" ||
    p.isAI ||
    !operation ||
    !operator ||
    operator.status !== "ready" ||
    p.cash < operation.cost ||
    !DISTRICTS.some((d) => d.id === targetDistrictId)
  )
    return g;
  p.cash -= operation.cost;
  operator.status = "working";
  g.plannedOperation = {
    playerId: p.id,
    operationId,
    operatorId,
    targetDistrictId,
  };
  g.epochReport = null;
  g.phase = "executing";
  log(
    g,
    `${p.name} assigns ${operator.name} “${operator.callsign}” to ${operation.name} in ${DISTRICTS.find((d) => d.id === targetDistrictId)!.name}.`,
    "event",
    p.id,
  );
  return g;
}

function applyOperationDelta(
  g: GameState,
  player: Player,
  delta: (typeof OPERATIONS)[number]["rewards"],
  changes: string[],
) {
  const resources = g.resources[player.id] ?? freshResources();
  for (const [key, raw] of Object.entries(delta)) {
    let value = raw ?? 0;
    if (
      key === "heat" &&
      value > 0 &&
      factionFor(player)?.id === "shidoshi"
    )
      value = Math.ceil(value / 2);
    if (key === "cash") {
      player.cash = Math.max(0, player.cash + value);
      changes.push(`${value >= 0 ? "+" : "−"}¤${Math.abs(value)} capital`);
    } else {
      const resourceKey = key as keyof typeof resources;
      resources[resourceKey] = Math.max(
        0,
        Math.min(100, resources[resourceKey] + value),
      );
      changes.push(
        `${value >= 0 ? "+" : "−"}${Math.abs(value)} ${resourceKey}`,
      );
    }
  }
  g.resources[player.id] = resources;
}

export function operationSuccessChance(
  game: GameState,
  playerId: string,
  operationId: string,
  operatorId: string,
) {
  const player = game.players.find((candidate) => candidate.id === playerId);
  const operator = game.crew.find((member) => member.id === operatorId);
  const operation = OPERATIONS.find((item) => item.id === operationId);
  if (!player || !operator || !operation) return 0;
  const resources = game.resources[player.id] ?? freshResources();
  const strategicPower =
    operation.category === "growth"
      ? resources.liquidity
      : operation.id === "validator-deploy" || operation.category === "security"
        ? resources.compute
        : resources.influence;
  const specialistFit = operator.role === operation.role ? 0.1 : -0.08;
  const organization = organizationRank(game, player.id);
  const factionBonus =
    factionFor(player)?.id === "blue"
      ? 0.06
      : factionFor(player)?.id === "bpl" && operation.id === "counter-intel"
        ? 0.04
        : factionFor(player)?.id === "hodljeets" &&
            operation.id === "shadow-listing"
          ? -0.22
        : 0;
  return Math.max(
    0.18,
    Math.min(
      0.92,
      0.44 +
        operator.skill / 210 -
        operation.risk / 180 +
        resources.trust / 620 -
        resources.heat / 700 +
        strategicPower / 760 +
        operator.nerve / 1200 +
        operator.loyalty / 1500 +
        specialistFit +
        (organization.level - 1) * 0.015 +
        factionBonus,
    ),
  );
}

export function resolvePlannedOperation(game: GameState): GameState {
  const g = clone(game);
  const planned = g.plannedOperation;
  if (g.phase !== "executing" || !planned) return g;
  const player = g.players.find((p) => p.id === planned.playerId)!;
  const operator = g.crew.find((member) => member.id === planned.operatorId)!;
  const operation = OPERATIONS.find((item) => item.id === planned.operationId)!;
  let draw;
  [draw, g.seed] = random(g.seed);
  const resources = g.resources[player.id] ?? freshResources();
  const organization = organizationRank(g, player.id);
  const chance = operationSuccessChance(
    g,
    player.id,
    operation.id,
    operator.id,
  );
  const success = draw < chance;
  operator.operations++;
  if (success) operator.successes++;
  const changes: string[] = [];
  applyOperationDelta(
    g,
    player,
    success ? operation.rewards : operation.failure,
    changes,
  );
  if (!success && factionFor(player)?.id === "ccc") {
    player.cash += 35;
    resources.heat = Math.min(100, resources.heat + 5);
    changes.push("+¤35 chaos dividend", "+5 heat");
  }
  if (
    success &&
    factionFor(player)?.id === "hodljeets" &&
    operation.id === "shadow-listing"
  ) {
    player.cash += 25;
    resources.heat = Math.min(100, resources.heat + 8);
    changes.push("+¤25 no-brakes premium", "+8 heat");
  }
  if (
    success &&
    factionFor(player)?.id === "bpl" &&
    operation.id === "counter-intel"
  ) {
    resources.influence = Math.min(100, resources.influence + 6);
    resources.trust = Math.min(100, resources.trust + 4);
    changes.push("+6 inside influence", "+4 verified trust");
  }
  const reachDelta = success
    ? 8 +
      Math.floor(operator.skill / 20) +
      Math.floor(resources.influence / 30) +
      (organization.level - 1) +
      (factionFor(player)?.id === "red" ? 3 : 0)
    : -3;
  g.districtReach[player.id][planned.targetDistrictId] = Math.max(
    0,
    Math.min(
      100,
      (g.districtReach[player.id][planned.targetDistrictId] ?? 0) + reachDelta,
    ),
  );
  changes.push(
    `${reachDelta >= 0 ? "+" : "−"}${Math.abs(reachDelta)} district reach`,
  );
  if (success) {
    const rival = g.players
      .filter((candidate) => candidate.id !== player.id && !candidate.bankrupt)
      .sort(
        (a, b) =>
          (g.districtReach[b.id]?.[planned.targetDistrictId] ?? 0) -
          (g.districtReach[a.id]?.[planned.targetDistrictId] ?? 0),
      )[0];
    const rivalReach = rival
      ? (g.districtReach[rival.id]?.[planned.targetDistrictId] ?? 0)
      : 0;
    if (rival && rivalReach > 0) {
      const pressure = Math.min(
        rivalReach,
        2 + Math.floor(resources.influence / 35),
      );
      g.districtReach[rival.id][planned.targetDistrictId] -= pressure;
      changes.push(`−${pressure} ${rival.name} reach`);
      adjustRelation(g, player.id, rival.id, -10);
      changes.push(`${rival.name}: ${relationLabel(relationScore(g, player.id, rival.id))}`);
    }
  }
  operator.status = !success && resources.heat > 65 ? "compromised" : "ready";
  operator.loyalty = Math.max(
    0,
    Math.min(100, operator.loyalty + (success ? 2 : -3)),
  );
  operator.nerve = Math.max(
    1,
    Math.min(100, operator.nerve + (success ? 1 : -2)),
  );
  if (success && operator.skill < 99) {
    operator.skill++;
    changes.push("+1 operator skill");
  }
  const district = DISTRICTS.find((d) => d.id === planned.targetDistrictId)!;
  if (!success) {
    const scar =
      resources.heat > 65
        ? `Contained after ${district.name}`
        : `Resisted in ${district.name}`;
    operator.scars = [
      scar,
      ...operator.scars.filter((entry) => entry !== scar),
    ].slice(0, 3);
  }
  gainOrganizationXp(g, player.id, success ? 18 : 7);
  g.epochReport = {
    headline: success
      ? `${operator.callsign} owns the room`
      : `${operator.callsign} walks into resistance`,
    summary: `${operation.name} in ${district.name}: ${success ? operation.successText : operation.failureText}`,
    success,
    operatorId: operator.id,
    operationId: operation.id,
    targetDistrictId: district.id,
    changes,
  };
  g.lastEvent = g.epochReport.headline;
  g.plannedOperation = null;
  g.phase = "settlement";
  log(
    g,
    `${operator.name}'s ${operation.name} ${success ? "succeeds" : "fails"} in ${district.name}. ${changes.join(" · ")}.`,
    "event",
    player.id,
  );
  return g;
}

export function closeEpochReport(game: GameState): GameState {
  const g = clone(game);
  if (g.phase !== "settlement") return g;
  g.epochReport = null;
  g.epoch++;
  g.phase = "roll";
  return g;
}
export function skipPlanning(game: GameState): GameState {
  const g = clone(game);
  const player = currentPlayer(g);
  if (g.phase !== "planning" || player.isAI) return g;
  g.epoch++;
  g.phase = "roll";
  log(
    g,
    `${player.name} keeps the network dark this epoch and preserves capital.`,
    "system",
    player.id,
  );
  return g;
}

function runAIOperation(game: GameState, player: Player): GameState {
  let g = game;
  const ready = g.crew.filter(
    (member) => member.ownerId === player.id && member.status === "ready",
  );
  const resources = g.resources[player.id] ?? freshResources();
  const preferred =
    resources.heat > 45
      ? "protocol-audit"
      : resources.liquidity < 35
        ? "liquidity-drive"
      : ["degen", "shadow"].includes(player.aiStyle ?? "")
          ? "shadow-listing"
          : player.aiStyle === "discipline"
            ? "validator-deploy"
            : ["spymaster", "veteran", "phantom"].includes(player.aiStyle ?? "")
              ? "counter-intel"
              : "capital-dinner";
  let operation =
    OPERATIONS.find(
      (item) =>
        item.id === preferred &&
        player.cash >= item.cost &&
        ready.some((member) => member.role === item.role),
    ) ??
    OPERATIONS.find(
      (item) =>
        player.cash >= item.cost &&
        ready.some((member) => member.role === item.role),
    );
  if (!operation) return g;
  const operator = ready.find((member) => member.role === operation!.role)!;
  const targetDistrict = [...DISTRICTS].sort((a, b) => {
    const score = (districtId: string) => {
      const own = g.districtReach[player.id]?.[districtId] ?? 0;
      const rival = Math.max(
        ...g.players
          .filter((candidate) => candidate.id !== player.id)
          .map((candidate) => {
            const reach = g.districtReach[candidate.id]?.[districtId] ?? 0;
            const hostility = Math.max(
              0,
              -relationScore(g, player.id, candidate.id),
            );
            return reach * (1 + hostility / 100);
          }),
      );
      return rival * 1.25 - own + (districtId === g.hotDistrictId ? 12 : 0);
    };
    return score(b.id) - score(a.id);
  })[0]!;
  operator.status = "working";
  player.cash -= operation.cost;
  g.plannedOperation = {
    playerId: player.id,
    operationId: operation.id,
    operatorId: operator.id,
    targetDistrictId: targetDistrict.id,
  };
  g.phase = "executing";
  g = resolvePlannedOperation(g);
  g.epochReport = null;
  g.phase = "ai";
  return g;
}

export const currentPlayer = (g: GameState) => g.players[g.currentPlayerIndex]!;
export const blockAt = (position: number) =>
  BLOCKS[((position % BLOCKS.length) + BLOCKS.length) % BLOCKS.length]!;
export const businessFor = (owned?: OwnedBlock) =>
  owned?.businessId
    ? BUSINESSES.find((b) => b.id === owned.businessId)
    : undefined;
export const districtForBlock = (blockId: string) =>
  DISTRICTS.find(
    (d) => d.id === BLOCKS.find((b) => b.id === blockId)?.districtId,
  )!;

export function districtCounts(
  game: GameState,
  playerId: string,
): Record<string, number> {
  const counts = Object.fromEntries(DISTRICTS.map((d) => [d.id, 0]));
  Object.values(game.owned)
    .filter((o) => o.ownerId === playerId && !o.mortgaged)
    .forEach((o) => counts[districtForBlock(o.blockId).id]++);
  const sponsored = game.advantages?.[playerId]?.sponsoredDistrictId;
  if (sponsored) counts[sponsored]++;
  return counts;
}

export function controlledDistricts(
  game: GameState,
  playerId: string,
): string[] {
  const counts = districtCounts(game, playerId);
  return DISTRICTS.filter((d) => counts[d.id] >= 3).map((d) => d.id);
}

function hasSynergy(game: GameState, owned: OwnedBlock): boolean {
  const first = businessFor(owned);
  if (!first) return false;
  const district = districtForBlock(owned.blockId).id;
  return Object.values(game.owned).some(
    (other) =>
      other.blockId !== owned.blockId &&
      other.ownerId === owned.ownerId &&
      districtForBlock(other.blockId).id === district &&
      businessFor(other)?.synergyTags.some((tag) =>
        first.synergyTags.includes(tag),
      ),
  );
}
export const blockHasSynergy = (game: GameState, blockId: string) =>
  game.owned[blockId] ? hasSynergy(game, game.owned[blockId]!) : false;

export function blockIncome(game: GameState, blockId: string): number {
  const def = BLOCKS.find((b) => b.id === blockId)!;
  const owned = game.owned[blockId];
  if (!owned || owned.mortgaged) return 0;
  const district = districtForBlock(blockId);
  const business = businessFor(owned);
  let value = def.baseIncome + (business?.income ?? 0) * owned.level;
  if (business && district.affinity.includes(business.category)) value *= 1.18;
  if (business && game.economy.category === business.category)
    value *= game.economy.multiplier;
  else value *= game.economy.category ? 1 : game.economy.multiplier;
  if (def.districtId === game.hotDistrictId) value *= 1.16;
  if (hasSynergy(game, owned)) value *= 1.25;
  const owner = game.players.find((player) => player.id === owned.ownerId);
  if (business && owner && factionFor(owner)?.id === "gogs") value *= 1.18;
  if (controlledDistricts(game, owned.ownerId).includes(def.districtId))
    value *= 1.2;
  if (def.landmark && owned.level === 3) value *= 1.35;
  value *=
    1 + (game.districtReach?.[owned.ownerId]?.[def.districtId] ?? 0) / 500;
  value *= 1 + (game.resources?.[owned.ownerId]?.liquidity ?? 0) / 1000;
  return Math.max(1, Math.round(value));
}

export function netWorth(game: GameState, playerId: string): number {
  const player = game.players.find((p) => p.id === playerId)!;
  const assets = Object.values(game.owned)
    .filter((o) => o.ownerId === playerId)
    .reduce((sum, o) => {
      const b = BLOCKS.find((x) => x.id === o.blockId)!;
      const biz = businessFor(o);
      return (
        sum +
        (o.mortgaged ? b.price * 0.4 : b.price) +
        (biz?.price ?? 0) * o.level +
        (game.blockValueBonus?.[o.blockId] ?? 0)
      );
    }, 0);
  return Math.round(player.cash + assets - (game.liabilities?.[playerId] ?? 0));
}

export function rollMovement(game: GameState): GameState {
  const g = clone(game);
  const player = currentPlayer(g);
  if (g.phase !== "roll" || player.bankrupt) return g;
  let value;
  [value, g.seed] = random(g.seed);
  const advantage = g.advantages[player.id] ?? freshAdvantage();
  const roll = 1 + Math.floor(value * 6) + advantage.rollBonus;
  advantage.rollBonus = 0;
  g.advantages[player.id] = advantage;
  g.roll = roll;
  g.phase = "route";
  g.selectedBlockId = blockAt(player.position + roll).id;
  log(
    g,
    `${player.name} draws route ${roll}. Street and express desks quote the journey.`,
    "move",
    player.id,
  );
  return g;
}

export function chooseRoute(
  game: GameState,
  route: "street" | "express",
): GameState {
  const g = clone(game);
  const player = currentPlayer(g);
  if (g.phase !== "route" || !g.roll) return g;
  const expressCost = expressRouteCost(g, player.id);
  const steps =
    route === "express" && player.cash >= expressCost
      ? Math.min(8, g.roll + 2)
      : g.roll;
  if (route === "express" && steps !== g.roll) player.cash -= expressCost;
  const old = player.position;
  player.position = (old + steps) % BLOCKS.length;
  if (player.position < old) {
    player.cash += 100;
    log(
      g,
      `${player.name} completes the circuit and collects ¤100 in city dividends.`,
      "money",
      player.id,
    );
  }
  g.phase = "moving";
  g.selectedBlockId = blockAt(player.position).id;
  log(
    g,
    `${player.name} takes the ${route === "express" && steps !== g.roll ? "express" : "street"} line ${steps} blocks to ${blockAt(player.position).name}${route === "express" && steps !== g.roll ? ` for ¤${expressCost}` : ""}.`,
    "move",
    player.id,
  );
  return g;
}

export function expressRouteCost(game: GameState, playerId: string) {
  const player = game.players.find((candidate) => candidate.id === playerId);
  return player && factionFor(player)?.id === "dogwifsuit" ? 15 : 30;
}

export function resolveArrival(game: GameState): GameState {
  const g = clone(game);
  if (g.phase !== "moving") return g;
  const player = currentPlayer(g);
  const block = blockAt(player.position);
  const owned = g.owned[block.id];
  if (!owned) {
    g.pendingBlockId = block.id;
    g.phase = "property";
    log(
      g,
      `${block.name} is available for ¤${block.price}.`,
      "system",
      player.id,
    );
    return g;
  }
  if (owned.ownerId !== player.id) {
    const owner = g.players.find((p) => p.id === owned.ownerId)!;
    const advantage = g.advantages[player.id] ?? freshAdvantage();
    if (advantage.shields > 0) {
      advantage.shields--;
      g.advantages[player.id] = advantage;
      log(
        g,
        `${player.name}'s protection clause blocks the payment at ${block.name}.`,
        "money",
        player.id,
      );
    } else {
      const amount = Math.min(player.cash, blockIncome(g, block.id));
      player.cash -= amount;
      owner.cash += amount;
      g.stats.revenue[owner.id] += amount;
      log(
        g,
        `${player.name} pays ¤${amount} to ${owner.name} at ${block.name}.`,
        "money",
        player.id,
      );
      adjustRelation(g, player.id, owner.id, -2);
      if (player.cash <= 0) attemptRecovery(g, player.id);
    }
  } else
    log(g, `${player.name} checks in on ${block.name}.`, "system", player.id);
  g.phase = "action";
  return g;
}

export function buyPending(game: GameState): GameState {
  const g = clone(game);
  const player = currentPlayer(g);
  const id = g.pendingBlockId;
  if (g.phase !== "property" || !id || g.owned[id]) return g;
  const block = BLOCKS.find((b) => b.id === id)!;
  const advantage = g.advantages[player.id] ?? freshAdvantage();
  const price = Math.max(1, block.price - advantage.bidCredit);
  if (player.cash < price) return g;
  player.cash -= price;
  advantage.bidCredit = 0;
  g.advantages[player.id] = advantage;
  g.owned[id] = { blockId: id, ownerId: player.id, level: 0 };
  g.stats.purchases[player.id]++;
  gainOrganizationXp(g, player.id, 8);
  g.stats.biggestPurchase =
    !g.stats.biggestPurchase || price > g.stats.biggestPurchase.value
      ? { playerId: player.id, name: block.name, value: price }
      : g.stats.biggestPurchase;
  log(
    g,
    `${player.name} claims ${block.name} for ¤${price}. The perimeter lights switch on.`,
    "build",
    player.id,
  );
  g.pendingBlockId = null;
  g.phase = "action";
  g.tutorialStep = Math.max(g.tutorialStep, 1);
  return g;
}

export function declinePending(game: GameState): GameState {
  const g = clone(game);
  if (g.phase !== "property") return g;
  const block = BLOCKS.find((b) => b.id === g.pendingBlockId)!;
  const initiator = currentPlayer(g);
  log(
    g,
    `${initiator.name} sends ${block.name} to open auction.`,
    "system",
    initiator.id,
  );
  g.pendingBlockId = null;
  let leader: Player | null = null;
  let high = Math.round(block.price * 0.68);
  for (const bidder of g.players.filter(
    (p) => p.id !== initiator.id && p.isAI && !p.bankrupt,
  )) {
    let appetite;
    [appetite, g.seed] = random(g.seed);
    const control = districtCounts(g, bidder.id)[block.districtId] ?? 0;
    const ceiling = Math.round(
      block.price * (0.72 + appetite * 0.32 + (control ? 0.13 : 0)),
    );
    if (ceiling > high && bidder.cash >= ceiling) {
      high = ceiling;
      leader = bidder;
    }
  }
  const human = g.players.find(
    (p) => !p.isAI && !p.bankrupt && p.id !== initiator.id,
  );
  if (human && human.cash >= high + 10) {
    g.auction = {
      blockId: block.id,
      initiatorId: initiator.id,
      aiLeaderId: leader?.id ?? null,
      currentBid: high,
    };
    g.phase = "auction";
    log(
      g,
      `${leader?.name ?? "The city"} opens bidding at ¤${high}.`,
      "money",
      leader?.id,
    );
    return g;
  }
  if (leader) {
    leader.cash -= high;
    g.owned[block.id] = { blockId: block.id, ownerId: leader.id, level: 0 };
    g.stats.purchases[leader.id]++;
    log(
      g,
      `${leader.name} wins ${block.name} at auction for ¤${high}.`,
      "build",
      leader.id,
    );
  } else log(g, `${block.name} leaves the room without a bid.`, "system");
  g.phase = "action";
  return g;
}

export function resolveAuction(game: GameState, bid: boolean): GameState {
  let g = clone(game);
  const auction = g.auction;
  if (!auction || g.phase !== "auction") return g;
  const block = BLOCKS.find((b) => b.id === auction.blockId)!;
  const human = g.players.find((p) => !p.isAI && !p.bankrupt);
  const humanBid = auction.currentBid + 10;
  if (
    bid &&
    human &&
    human.id !== auction.initiatorId &&
    human.cash >= humanBid
  ) {
    human.cash -= humanBid;
    g.owned[block.id] = { blockId: block.id, ownerId: human.id, level: 0 };
    g.stats.purchases[human.id]++;
    log(
      g,
      `${human.name} takes ${block.name} with a ¤${humanBid} room-stopping bid.`,
      "build",
      human.id,
    );
  } else if (auction.aiLeaderId) {
    const leader = g.players.find((p) => p.id === auction.aiLeaderId)!;
    leader.cash -= auction.currentBid;
    g.owned[block.id] = { blockId: block.id, ownerId: leader.id, level: 0 };
    g.stats.purchases[leader.id]++;
    log(
      g,
      `${leader.name} closes the auction at ¤${auction.currentBid}.`,
      "build",
      leader.id,
    );
  } else log(g, `${block.name} receives no final bid.`, "system");
  g.auction = null;
  g.phase = "action";
  return currentPlayer(g).isAI ? endTurn(g) : g;
}

export function buildBusiness(
  game: GameState,
  blockId: string,
  businessId: string,
): GameState {
  const g = clone(game);
  const player = currentPlayer(g);
  const owned = g.owned[blockId];
  const biz = BUSINESSES.find((b) => b.id === businessId);
  if (!owned || owned.ownerId !== player.id || owned.businessId || !biz)
    return g;
  const advantage = g.advantages[player.id] ?? freshAdvantage();
  const price = Math.round(biz.price * (advantage.permits > 0 ? 0.75 : 1));
  if (player.cash < price) return g;
  player.cash -= price;
  if (advantage.permits > 0) advantage.permits--;
  g.advantages[player.id] = advantage;
  owned.businessId = biz.id;
  owned.level = 1;
  g.stats.businesses[player.id]++;
  gainOrganizationXp(g, player.id, 12);
  log(
    g,
    `${player.name} opens ${biz.name} at ${BLOCKS.find((b) => b.id === blockId)!.name}${price < biz.price ? " with a fast-track permit" : ""}.`,
    "build",
    player.id,
  );
  g.tutorialStep = Math.max(g.tutorialStep, 2);
  return g;
}

export function upgradeBusiness(game: GameState, blockId: string): GameState {
  const g = clone(game);
  const p = currentPlayer(g);
  const owned = g.owned[blockId];
  const biz = businessFor(owned);
  if (!owned || owned.ownerId !== p.id || !biz || owned.level >= 3) return g;
  const cost = Math.round(biz.price * (0.6 + owned.level * 0.25));
  if (p.cash < cost) return g;
  p.cash -= cost;
  owned.level++;
  gainOrganizationXp(g, p.id, owned.level === 3 ? 16 : 10);
  const block = BLOCKS.find((b) => b.id === blockId)!;
  if (block.landmark && owned.level === 3) {
    p.cash += 120;
    g.hotDistrictId = block.districtId;
    if (!p.actions.includes("sponsor")) p.actions.push("sponsor");
    g.lastEvent = `${block.landmarkName} opens above ${districtForBlock(blockId).name}. The skyline has a new argument.`;
    log(
      g,
      `${p.name} unveils ${block.landmarkName}. A ¤120 opening dividend clears and the district becomes the centre of the city.`,
      "event",
      p.id,
    );
  } else
    log(
      g,
      `${biz.name} expands to level ${owned.level}. ${block.name} grows taller.`,
      "build",
      p.id,
    );
  return g;
}

export function sellBlock(game: GameState, blockId: string): GameState {
  const g = clone(game);
  const p = currentPlayer(g);
  const o = g.owned[blockId];
  if (!o || o.ownerId !== p.id) return g;
  const def = BLOCKS.find((b) => b.id === blockId)!;
  const biz = businessFor(o);
  const value = Math.round((def.price + (biz?.price ?? 0) * o.level) * 0.62);
  p.cash += value;
  delete g.owned[blockId];
  log(g, `${p.name} liquidates ${def.name} for ¤${value}.`, "money", p.id);
  return g;
}

export function mortgageBlock(game: GameState, blockId: string): GameState {
  const g = clone(game);
  const p = currentPlayer(g);
  const o = g.owned[blockId];
  if (g.phase !== "action" || p.isAI || !o || o.ownerId !== p.id || o.mortgaged)
    return g;
  const def = BLOCKS.find((b) => b.id === blockId)!;
  const biz = businessFor(o);
  const value = Math.round((def.price + (biz?.price ?? 0) * o.level) * 0.48);
  o.mortgaged = true;
  p.cash += value;
  log(
    g,
    `${p.name} places ${def.name} in escrow and raises ¤${value}. Its lights go dark until redeemed.`,
    "money",
    p.id,
  );
  return g;
}

export function redeemBlock(game: GameState, blockId: string): GameState {
  const g = clone(game);
  const p = currentPlayer(g);
  const o = g.owned[blockId];
  if (
    g.phase !== "action" ||
    p.isAI ||
    !o ||
    o.ownerId !== p.id ||
    !o.mortgaged
  )
    return g;
  const def = BLOCKS.find((b) => b.id === blockId)!;
  const biz = businessFor(o);
  const cost = Math.round((def.price + (biz?.price ?? 0) * o.level) * 0.55);
  if (p.cash < cost) return g;
  p.cash -= cost;
  o.mortgaged = false;
  log(
    g,
    `${p.name} redeems ${def.name} for ¤${cost}. The block returns to the operating portfolio.`,
    "build",
    p.id,
  );
  return g;
}

export function repayLiability(game: GameState, amount?: number): GameState {
  const g = clone(game);
  const p = currentPlayer(g);
  if (g.phase !== "action" || p.isAI) return g;
  const due = g.liabilities[p.id] ?? 0;
  const payment = Math.min(due, p.cash, Math.max(0, Math.round(amount ?? due)));
  if (payment <= 0) return g;
  p.cash -= payment;
  g.liabilities[p.id] = due - payment;
  log(
    g,
    `${p.name} clears ¤${payment} from the private credit ledger.`,
    "money",
    p.id,
  );
  return g;
}

export function offerPrice(game: GameState, blockId: string): number {
  const o = game.owned[blockId];
  if (!o) return 0;
  const def = BLOCKS.find((b) => b.id === blockId)!;
  const biz = businessFor(o);
  return Math.round(
    (def.price +
      (biz?.price ?? 0) * o.level +
      (game.blockValueBonus?.[blockId] ?? 0)) *
      1.15,
  );
}

export function makeOffer(
  game: GameState,
  blockId: string,
  proposed?: number,
): GameState {
  const g = clone(game);
  const buyer = currentPlayer(g);
  const owned = g.owned[blockId];
  if (
    !owned ||
    owned.ownerId === buyer.id ||
    buyer.isAI ||
    g.phase !== "action"
  )
    return g;
  const seller = g.players.find((p) => p.id === owned.ownerId)!;
  const offer = Math.max(1, Math.round(proposed ?? offerPrice(g, blockId)));
  if (buyer.cash < offer) return g;
  const threshold =
    seller.difficulty === "casual"
      ? 0.96
      : seller.difficulty === "ruthless"
        ? 1.18
        : 1.07;
  const influenceLeverage =
    1 - (g.resources?.[buyer.id]?.influence ?? 0) / 1000;
  const relationshipLeverage =
    (1 - relationScore(g, buyer.id, seller.id) / 500) *
    (factionFor(buyer)?.id === "bpl" ? 0.92 : 1);
  const def = BLOCKS.find((b) => b.id === blockId)!;
  const biz = businessFor(owned);
  const strategic =
    (districtCounts(g, buyer.id)[def.districtId] ?? 0) >= 2 ? 1.12 : 1;
  const fair =
    (def.price +
      (biz?.price ?? 0) * owned.level +
      (g.blockValueBonus[blockId] ?? 0)) *
    strategic;
  const required =
    fair * threshold * influenceLeverage * relationshipLeverage;
  const accepts = offer >= required || seller.cash < 120;
  if (accepts) {
    buyer.cash -= offer;
    seller.cash += offer;
    owned.ownerId = buyer.id;
    adjustRelation(g, buyer.id, seller.id, 8);
    log(
      g,
      `${seller.name} accepts ${buyer.name}'s ¤${offer} offer for ${def.name}. “At that number, sentiment is a luxury.”`,
      "build",
      buyer.id,
    );
  } else {
    adjustRelation(g, buyer.id, seller.id, -5);
    const gap = Math.max(1, Math.round(required - offer));
    log(
      g,
      `${seller.name} rejects ¤${offer} for ${def.name}. The room estimates another ¤${gap} might change the conversation.`,
      "system",
      seller.id,
    );
  }
  return g;
}

export function negotiateStandDown(game: GameState, rivalId: string): GameState {
  const g = clone(game);
  const player = currentPlayer(g);
  const rival = g.players.find(
    (candidate) => candidate.id === rivalId && !candidate.bankrupt,
  );
  const resources = g.resources[player.id] ?? freshResources();
  if (
    g.phase !== "action" ||
    player.isAI ||
    !rival ||
    rival.id === player.id ||
    player.cash < 60 ||
    resources.influence < 8 ||
    relationScore(g, player.id, rival.id) >= 70
  )
    return g;
  player.cash -= 60;
  rival.cash += 30;
  resources.influence -= 8;
  resources.heat = Math.max(0, resources.heat - 4);
  g.resources[player.id] = resources;
  adjustRelation(g, player.id, rival.id, 28);
  log(
    g,
    `${player.name} and ${rival.name} open a stand-down channel. Capital changes hands, Heat cools, and both networks suspend open pressure.`,
    "event",
    player.id,
  );
  return g;
}

function attemptRecovery(g: GameState, playerId: string) {
  const p = g.players.find((x) => x.id === playerId)!;
  const assets = Object.values(g.owned)
    .filter((o) => o.ownerId === playerId)
    .sort((a, b) => blockIncome(g, a.blockId) - blockIncome(g, b.blockId));
  while (p.cash <= 0 && assets.length) {
    const o = assets.shift()!;
    const def = BLOCKS.find((b) => b.id === o.blockId)!;
    const biz = businessFor(o);
    const recovered = Math.round(
      (def.price + (biz?.price ?? 0) * o.level) * 0.5,
    );
    p.cash += recovered;
    delete g.owned[o.blockId];
    log(
      g,
      `${p.name} emergency-sells ${def.name} for ¤${recovered}.`,
      "money",
      p.id,
    );
  }
  if (p.cash <= 0) {
    p.bankrupt = true;
    p.cash = 0;
    log(
      g,
      `${p.name}'s empire enters receivership. The city keeps moving.`,
      "event",
      p.id,
    );
  }
}

function rotateEconomy(g: GameState) {
  let next;
  [next, g.seed] = pick(
    ECONOMIES.filter((e) => e.id !== g.economy.id),
    g.seed,
  );
  g.economy = { ...next };
  let hot;
  [hot, g.seed] = pick(DISTRICTS, g.seed);
  g.hotDistrictId = hot.id;
  log(
    g,
    `CITY PULSE — ${next.name}. ${next.description} ${hot.name} is now the hot district.`,
    "event",
  );
}

function cityEvent(g: GameState) {
  let event;
  [event, g.seed] = pick(
    CITY_EVENTS.filter(
      (e) => e.id !== g.pendingEventId && e.headline !== g.lastEvent,
    ),
    g.seed,
  );
  g.pendingEventId = event.id;
  g.lastEvent = event.headline;
  log(g, `CITY DECISION — ${event.headline}`, "event");
}

export function resolveCityEvent(
  game: GameState,
  choiceIndex: 0 | 1,
): GameState {
  const g = clone(game);
  const event = CITY_EVENTS.find((e) => e.id === g.pendingEventId);
  if (!event || g.phase !== "event") return g;
  const choice = event.choices[choiceIndex];
  const actor = currentPlayer(g);
  for (const effect of choice.effects) {
    if (effect.type === "cash") {
      const targets =
        effect.target === "all"
          ? g.players.filter((p) => !p.bankrupt)
          : effect.target === "richest"
            ? [standings(g)[0]!.player]
            : [actor];
      targets.forEach((p) => {
        p.cash += effect.amount;
        if (p.cash < 0) attemptRecovery(g, p.id);
      });
    } else if (effect.type === "debt") {
      actor.cash += effect.cash;
      g.liabilities[actor.id] = (g.liabilities[actor.id] ?? 0) + effect.debt;
    } else if (effect.type === "economy") {
      const economy = ECONOMIES.find((e) => e.id === effect.economyId);
      if (economy) g.economy = { ...economy };
    } else if (effect.type === "hot") {
      if (effect.districtId === "current")
        g.hotDistrictId = blockAt(actor.position).districtId;
      else if (effect.districtId === "random") {
        let d;
        [d, g.seed] = pick(DISTRICTS, g.seed);
        g.hotDistrictId = d.id;
      } else g.hotDistrictId = effect.districtId;
    } else if (effect.type === "action") {
      if (!actor.actions.includes(effect.actionId))
        actor.actions.push(effect.actionId);
    } else if (effect.type === "tax-blocks") {
      const targets =
        effect.target === "all"
          ? g.players.filter((p) => !p.bankrupt)
          : [actor];
      targets.forEach((p) => {
        const count = Object.values(g.owned).filter(
          (o) => o.ownerId === p.id,
        ).length;
        p.cash -= count * effect.amount;
        if (p.cash < 0) attemptRecovery(g, p.id);
      });
    }
  }
  g.pendingEventId = null;
  g.marketHistory = [event.headline, ...g.marketHistory].slice(0, 12);
  log(
    g,
    `${actor.name} chooses “${choice.label}.” ${choice.description}`,
    "event",
    actor.id,
  );
  g.phase = actor.isAI ? "ai" : "planning";
  return g;
}

export const VICTORY_DOCTRINES = {
  liquidity: {
    label: "Liquidity Hegemony",
    description:
      "Market depth and district routing make the network unavoidable.",
  },
  infrastructure: {
    label: "Protocol Sovereignty",
    description:
      "Compute and hardened city infrastructure become the rails everyone uses.",
  },
  coalition: {
    label: "Civic Coalition",
    description:
      "Trust, influence, and broad district support turn private power into public legitimacy.",
  },
  economic: {
    label: "Economic Supremacy",
    description:
      "The closing registry recognizes the city’s most valuable empire.",
  },
  survival: {
    label: "Last Network Standing",
    description:
      "Every rival enters receivership while one organization remains operational.",
  },
} as const;

export function victoryDoctrineProgress(g: GameState, playerId: string) {
  const player = g.players.find((candidate) => candidate.id === playerId)!;
  const resources = g.resources[player.id] ?? freshResources();
  const reaches = Object.values(g.districtReach[player.id] ?? {});
  const totalReach = reaches.reduce((sum, value) => sum + value, 0);
  const broadReach = reaches.filter((value) => value >= 18).length;
  const tierThreeFronts = Object.values(g.owned).filter(
    (owned) => owned.ownerId === player.id && owned.level === 3,
  ).length;
  return [
    {
      id: "liquidity" as const,
      ...VICTORY_DOCTRINES.liquidity,
      progress: Math.min(
        100,
        Math.floor(Math.min(resources.liquidity / 92, totalReach / 110) * 100),
      ),
      detail: `LQ ${resources.liquidity}/92 · REACH ${totalReach}/110`,
    },
    {
      id: "infrastructure" as const,
      ...VICTORY_DOCTRINES.infrastructure,
      progress: Math.min(
        100,
        Math.floor(Math.min(resources.compute / 92, tierThreeFronts / 4) * 100),
      ),
      detail: `CPU ${resources.compute}/92 · TIER III ${tierThreeFronts}/4`,
    },
    {
      id: "coalition" as const,
      ...VICTORY_DOCTRINES.coalition,
      progress: Math.min(
        100,
        Math.floor(
          Math.min(
            resources.influence / 92,
            resources.trust / 72,
            broadReach / 3,
          ) * 100,
        ),
      ),
      detail: `INF ${resources.influence}/92 · TRUST ${resources.trust}/72 · DIST ${broadReach}/3`,
    },
  ];
}

function doctrineFor(g: GameState, player: Player): GameState["victoryPath"] {
  return (
    victoryDoctrineProgress(g, player.id).find((route) => route.progress >= 100)
      ?.id ?? null
  );
}

function finishIfNeeded(g: GameState): boolean {
  const active = g.players.filter((p) => !p.bankrupt);
  const doctrineWinner =
    g.mode === "rise" && g.campaignChapter >= 5
      ? active
          .map((player) => ({ player, path: doctrineFor(g, player) }))
          .find((candidate) => candidate.path)
      : undefined;
  if (doctrineWinner?.path) {
    g.winnerId = doctrineWinner.player.id;
    g.victoryPath = doctrineWinner.path;
    g.phase = "finished";
    log(
      g,
      `${doctrineWinner.player.name} completes ${VICTORY_DOCTRINES[doctrineWinner.path].label}. New Carthage can no longer route around the network.`,
      "control",
      doctrineWinner.player.id,
    );
    return true;
  }
  if (g.turn > g.maxTurns || active.length <= 1) {
    const winner = [...(active.length ? active : g.players)].sort(
      (a, b) => netWorth(g, b.id) - netWorth(g, a.id),
    )[0]!;
    g.winnerId = winner.id;
    g.victoryPath = active.length <= 1 ? "survival" : "economic";
    g.phase = "finished";
    log(
      g,
      `${winner.name} is named THE SYNDICATE with an empire worth ¤${netWorth(g, winner.id)}.`,
      "control",
      winner.id,
    );
    return true;
  }
  return false;
}

function closeNetworkWeek(g: GameState, player: Player) {
  const resources = g.resources[player.id] ?? freshResources();
  const compromised = g.crew.filter(
    (member) => member.ownerId === player.id && member.status === "compromised",
  );
  for (const member of compromised) member.status = "ready";
  if (compromised.length) {
    log(
      g,
      `${compromised.map((member) => member.callsign).join(" and ")} clear containment and return to the private channel.`,
      "system",
      player.id,
    );
  }
  if (resources.heat >= 75) {
    const seizure = Math.min(player.cash, 45 + Math.floor(resources.heat / 2));
    player.cash -= seizure;
    resources.trust = Math.max(0, resources.trust - 12);
    resources.heat = Math.max(0, resources.heat - 28);
    const reach = g.districtReach[player.id];
    reach[g.hotDistrictId] = Math.max(0, (reach[g.hotDistrictId] ?? 0) - 10);
    log(
      g,
      `ENFORCEMENT WIRE — investigators freeze ¤${seizure} from ${player.name}, fracture trust, and sweep ${DISTRICTS.find((district) => district.id === g.hotDistrictId)!.name}.`,
      "event",
      player.id,
    );
  } else {
    const rank = organizationRank(g, player.id);
    resources.heat = Math.max(
      0,
      resources.heat - (2 + Math.floor((rank.level - 1) / 2)),
    );
  }
  g.resources[player.id] = resources;
}

export function endTurn(game: GameState): GameState {
  const g = clone(game);
  if (g.phase === "finished") return g;
  const outgoing = currentPlayer(g);
  if (!outgoing.bankrupt) {
    closeNetworkWeek(g, outgoing);
    const operating = Object.values(g.owned)
      .filter((o) => o.ownerId === outgoing.id && o.businessId)
      .reduce((sum, o) => sum + blockIncome(g, o.blockId), 0);
    if (operating > 0) {
      outgoing.cash += operating;
      g.stats.revenue[outgoing.id] += operating;
      log(
        g,
        `${outgoing.name}'s businesses close the turn with ¤${operating} operating income.`,
        "money",
        outgoing.id,
      );
    }
  }
  advanceRiseCampaign(g);
  g.turn++;
  if (finishIfNeeded(g)) return g;
  let next = g.currentPlayerIndex;
  do {
    next = (next + 1) % g.players.length;
  } while (g.players[next]!.bankrupt);
  if (next <= g.currentPlayerIndex) {
    g.round++;
    g.economy.turnsRemaining--;
    for (const player of g.players.filter(
      (p) => !p.bankrupt && p.actions.length < 3,
    )) {
      let card;
      [card, g.seed] = pick(
        ACTIONS.filter((a) => !player.actions.includes(a.id)),
        g.seed,
      );
      if (card) player.actions.push(card.id);
    }
    if (g.round % 2 === 0) cityEvent(g);
    if (g.economy.turnsRemaining <= 0) rotateEconomy(g);
  }
  g.currentPlayerIndex = next;
  g.roll = null;
  g.pendingBlockId = null;
  g.selectedBlockId = blockAt(g.players[next]!.position).id;
  g.phase = g.pendingEventId
    ? "event"
    : g.players[next]!.isAI
      ? "ai"
      : "planning";
  return g;
}

function aiReserve(p: Player): number {
  const difficulty =
    p.difficulty === "ruthless" ? 0.72 : p.difficulty === "casual" ? 1.28 : 1;
  const style =
    p.aiStyle === "veteran"
      ? 220
      : p.aiStyle === "phantom"
        ? 190
        : p.aiStyle === "degen"
          ? 240
          : p.aiStyle === "raider"
          ? 120
          : p.aiStyle === "wildcard"
            ? 155
            : 185;
  return Math.round(style * difficulty);
}
function aiPropertyScore(
  g: GameState,
  p: Player,
  block: (typeof BLOCKS)[number],
): number {
  const control = districtCounts(g, p.id)[block.districtId] ?? 0;
  const yieldScore = (block.baseIncome / block.price) * 100;
  const style = p.aiStyle;
  let score = yieldScore + control * 8 + (block.landmark ? 3 : 0);
  if (style === "discipline")
    score +=
      control * 12 +
      (DISTRICTS.find((d) => d.id === block.districtId)?.affinity.length ?? 0);
  if (style === "phantom")
    score += yieldScore * 1.25 - (block.price / p.cash) * 8;
  if (style === "raider")
    score +=
      block.baseIncome * 0.35 + (block.districtId === g.hotDistrictId ? 8 : 0);
  if (["veteran", "spymaster"].includes(style ?? ""))
    score += block.price < 180 ? 13 : -5;
  if (["wildcard", "degen", "shadow"].includes(style ?? ""))
    score += (block.id.charCodeAt(block.id.length - 1) % 9) - 2;
  return score;
}
function affordableBusinesses(
  g: GameState,
  p: Player,
  blockId: string,
): BusinessDefinition[] {
  const district = districtForBlock(blockId);
  return BUSINESSES.filter((b) => b.price <= p.cash * 0.62).sort((a, b) => {
    const score = (x: BusinessDefinition) => {
      let value =
        (x.income / x.price) * 100 +
        (district.affinity.includes(x.category) ? 25 : 0);
      if (p.aiStyle === "discipline")
        value += district.affinity.includes(x.category) ? 18 : 0;
      if (p.aiStyle === "phantom") value += x.price < 180 ? 10 : 0;
      if (["raider", "degen"].includes(p.aiStyle ?? "")) value += x.income * 0.35;
      if (["veteran", "spymaster"].includes(p.aiStyle ?? "")) value += x.price < 150 ? 14 : 0;
      if (["wildcard", "shadow"].includes(p.aiStyle ?? "")) value += x.name.charCodeAt(0) % 13;
      return value;
    };
    return score(b) - score(a);
  });
}

export function runAITurn(game: GameState): GameState {
  let g = clone(game);
  const p = currentPlayer(g);
  if (!p.isAI || g.phase !== "ai") return g;
  g = runAIOperation(g, p);
  g.phase = "roll";
  g = rollMovement(g);
  g = chooseRoute(
    g,
    ["raider", "degen", "wildcard", "shadow", "phantom"].includes(
      p.aiStyle ?? "",
    ) &&
      p.cash > aiReserve(p) + 30
      ? "express"
      : "street",
  );
  g = resolveArrival(g);
  const block = blockAt(p.position);
  const reserve = aiReserve(p);
  if (g.phase === "property") {
    const score = aiPropertyScore(g, p, block);
    const threshold =
      p.difficulty === "ruthless" ? 8.5 : p.difficulty === "casual" ? 13 : 10.5;
    const wants = p.cash - block.price > reserve && score >= threshold;
    g = wants ? buyPending(g) : declinePending(g);
    if (g.phase === "auction") return g;
  }
  const ownedHere = g.owned[block.id];
  if (ownedHere?.ownerId === p.id && !ownedHere.businessId) {
    const option = affordableBusinesses(g, p, block.id)[0];
    if (option && p.cash - option.price > reserve * 0.7)
      g = buildBusiness(g, block.id, option.id);
  }
  const ownBlocks = Object.values(g.owned).filter(
    (o) => o.ownerId === p.id && o.businessId,
  );
  const upgrade = ownBlocks.sort((a, b) => {
    const districtWeight = (o: OwnedBlock) =>
      (districtCounts(g, p.id)[districtForBlock(o.blockId).id] ?? 0) *
      (p.aiStyle === "discipline" ? 25 : 5);
    return (
      blockIncome(g, b.blockId) +
      districtWeight(b) -
      blockIncome(g, a.blockId) -
      districtWeight(a)
    );
  })[0];
  const upgradeBuffer =
    ["raider", "degen"].includes(p.aiStyle ?? "")
      ? 55
      : p.aiStyle === "discipline"
        ? 75
        : 100;
  if (upgrade && upgrade.level < 3 && p.cash > reserve + upgradeBuffer) {
    g.currentPlayerIndex = g.players.findIndex((x) => x.id === p.id);
    g = upgradeBusiness(g, upgrade.blockId);
  }
  if (
    currentPlayer(g).actions[0] &&
    g.phase === "action" &&
    p.difficulty !== "casual" &&
    (p.aiStyle !== "phantom" || p.cash > reserve + 80)
  )
    g = useAction(g, currentPlayer(g).actions[0]!);
  return endTurn(g);
}

export function useAction(game: GameState, actionId: string): GameState {
  const g = clone(game);
  const p = currentPlayer(g);
  if (!p.actions.includes(actionId) || g.phase !== "action") return g;
  const action = ACTIONS.find((a) => a.id === actionId);
  if (!action || p.cash < action.cost) return g;
  const targetId = g.selectedBlockId;
  const target = targetId ? g.owned[targetId] : undefined;
  const ownTarget = target?.ownerId === p.id;
  const rivalTarget = target && target.ownerId !== p.id;
  const advantage = g.advantages[p.id] ?? freshAdvantage();
  if (
    ["campaign", "revalue", "grant", "renovate", "rezoning"].includes(
      actionId,
    ) &&
    !ownTarget
  )
    return g;
  if (actionId === "pop-up" && (!ownTarget || target?.businessId)) return g;
  if (["offer", "audit"].includes(actionId) && !rivalTarget) return g;
  if (actionId === "option" && (!targetId || target)) return g;
  p.cash -= action.cost;
  if (actionId === "research")
    g.lastEvent = `Forecast: ${g.economy.name} has ${g.economy.turnsRemaining} rounds remaining. ${DISTRICTS.find((d) => d.id === g.hotDistrictId)?.name} leads demand.`;
  else if (actionId === "permit") advantage.permits++;
  else if (actionId === "campaign" && targetId) {
    const revenue = blockIncome(g, targetId) * 2;
    p.cash += revenue;
    g.stats.revenue[p.id] += revenue;
  } else if (["insurance", "freeze"].includes(actionId)) advantage.shields++;
  else if (actionId === "pr") advantage.shields += 2;
  else if (actionId === "revalue" && targetId)
    g.blockValueBonus[targetId] = (g.blockValueBonus[targetId] ?? 0) + 75;
  else if (
    actionId === "grant" &&
    targetId &&
    target &&
    target.businessId &&
    target.level < 3
  ) {
    const biz = businessFor(target)!;
    const extra = Math.round(biz.price * 0.3);
    if (p.cash >= extra) {
      p.cash -= extra;
      target.level++;
    }
  } else if (actionId === "shortcut") {
    const available = BLOCKS.map((b, i) => ({ b, i })).filter(
      (x) => !g.owned[x.b.id],
    );
    const found = available.find((x) => x.i > p.position) ?? available[0];
    if (found) {
      p.position = found.i;
      g.selectedBlockId = found.b.id;
    }
  } else if (actionId === "offer" && targetId && target) {
    const seller = g.players.find((x) => x.id === target.ownerId)!;
    const premium = Math.round(offerPrice(g, targetId) * 1.12);
    if (p.cash >= premium) {
      p.cash -= premium;
      seller.cash += premium;
      target.ownerId = p.id;
    }
  } else if (actionId === "renovate" && target && target.level < 3)
    target.level++;
  else if (actionId === "buzz")
    g.hotDistrictId = targetId
      ? districtForBlock(targetId).id
      : blockAt(p.position).districtId;
  else if (actionId === "audit" && target && target.businessId)
    target.level = Math.max(1, target.level - 1);
  else if (actionId === "option") advantage.bidCredit += 60;
  else if (actionId === "loan") {
    p.cash += 180;
    g.liabilities[p.id] =
      (g.liabilities[p.id] ?? 0) +
      (factionFor(p)?.id === "hodljeets" ? 420 : 230);
  } else if (actionId === "pop-up" && target) {
    target.businessId = "market";
    target.level = 1;
    g.stats.businesses[p.id]++;
  } else if (actionId === "rezoning" && targetId) {
    const revenue = blockIncome(g, targetId) * 2;
    p.cash += revenue;
    g.stats.revenue[p.id] += revenue;
  } else if (actionId === "scout") advantage.rollBonus += 2;
  else if (actionId === "auction") advantage.bidCredit += 75;
  else if (actionId === "sponsor")
    advantage.sponsoredDistrictId = targetId
      ? districtForBlock(targetId).id
      : blockAt(p.position).districtId;
  g.advantages[p.id] = advantage;
  log(g, `${p.name} plays ${action.name}: ${action.text}`, "event", p.id);
  p.actions = p.actions.filter((id) => id !== actionId);
  return g;
}

export function standings(game: GameState) {
  return game.players
    .map((p) => ({
      player: p,
      worth: netWorth(game, p.id),
      income: Object.values(game.owned)
        .filter((o) => o.ownerId === p.id)
        .reduce((s, o) => s + blockIncome(game, o.blockId), 0),
      blocks: Object.values(game.owned).filter((o) => o.ownerId === p.id)
        .length,
      control: controlledDistricts(game, p.id).length,
    }))
    .sort((a, b) => b.worth - a.worth);
}
