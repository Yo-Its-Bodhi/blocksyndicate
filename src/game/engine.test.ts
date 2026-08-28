import { describe, expect, it } from "vitest";
import { BLOCKS, BUSINESSES, IDENTITIES } from "./content";
import {
  blockIncome,
  buildBusiness,
  buyPending,
  campaignDirective,
  chooseRoute,
  closeEpochReport,
  createGame,
  declinePending,
  drawRivalFactions,
  endTurn,
  expressRouteCost,
  mortgageBlock,
  negotiateStandDown,
  netWorth,
  operationSuccessChance,
  organizationRank,
  planOperation,
  redeemBlock,
  repayLiability,
  relationScore,
  resolveArrival,
  resolveAuction,
  resolveCityEvent,
  resolvePlannedOperation,
  rollMovement,
  runAITurn,
  upgradeBusiness,
  useAction,
} from "./engine";
import { OPERATIONS } from "./operations";
import type { GameState } from "./types";

const options = {
  mode: "quick" as const,
  aiCount: 2,
  difficulty: "sharp" as const,
  identityIndex: 0,
  seed: 20260825,
};
const routeReady = (game: GameState): GameState =>
  game.phase === "planning" ? { ...game, phase: "roll" } : game;
const travel = (game: GameState) =>
  resolveArrival(chooseRoute(rollMovement(routeReady(game)), "street"));

describe("deterministic simulation", () => {
  it("gives every player the advertised number of turns", () => {
    const twoPlayer = createGame({ ...options, aiCount: 1 });
    const fourPlayer = createGame({ ...options, aiCount: 3 });
    expect(twoPlayer.maxTurns / twoPlayer.players.length).toBe(12);
    expect(fourPlayer.maxTurns / fourPlayer.players.length).toBe(12);
  });
  it("offers eight distinct Shido factions with unique strategic edges", () => {
    expect(IDENTITIES).toHaveLength(8);
    expect(new Set(IDENTITIES.map((faction) => faction.name)).size).toBe(8);
    expect(new Set(IDENTITIES.map((faction) => faction.aiStyle)).size).toBe(8);
    expect(new Set(IDENTITIES.map((faction) => faction.passive)).size).toBe(8);
    for (const [identityIndex, faction] of IDENTITIES.entries()) {
      const game = createGame({ ...options, identityIndex, aiCount: 3 });
      expect(game.players[0]!.name).toBe(faction.name);
      expect(game.players[0]!.actions).toContain(faction.action);
      expect(new Set(game.players.map((player) => player.name)).size).toBe(4);
    }
  });
  it("makes the visible seeded rival draw match the launched game", () => {
    const first = drawRivalFactions(4, 3, 884422);
    const second = drawRivalFactions(4, 3, 884422);
    expect(first.rivals.map((faction) => faction.id)).toEqual(
      second.rivals.map((faction) => faction.id),
    );
    const game = createGame({
      ...options,
      identityIndex: 4,
      aiCount: 3,
      seed: 884422,
    });
    expect(game.players.slice(1).map((player) => player.factionId)).toEqual(
      first.rivals.map((faction) => faction.id),
    );
  });
  it("makes faction passives alter real simulation rules", () => {
    const ccc = createGame({ ...options, identityIndex: 0, aiCount: 1 });
    const blue = createGame({ ...options, identityIndex: 1, aiCount: 1 });
    const operation = OPERATIONS[0]!;
    const cccOperator = ccc.crew.find(
      (member) => member.ownerId === "p0" && member.role === operation.role,
    )!;
    const blueOperator = blue.crew.find(
      (member) => member.ownerId === "p0" && member.role === operation.role,
    )!;
    for (const [game, operator] of [
      [ccc, cccOperator],
      [blue, blueOperator],
    ] as const) {
      operator.skill = 40;
      operator.nerve = 40;
      operator.loyalty = 40;
      game.resources.p0!.trust = 20;
      game.resources.p0!.heat = 40;
    }
    expect(
      operationSuccessChance(
        blue,
        "p0",
        operation.id,
        blueOperator.id,
      ) -
        operationSuccessChance(
          ccc,
          "p0",
          operation.id,
          cccOperator.id,
        ),
    ).toBeCloseTo(0.06);

    let rider = createGame({ ...options, identityIndex: 2, aiCount: 1 });
    rider = rollMovement(routeReady(rider));
    const before = rider.players[0]!.cash;
    expect(expressRouteCost(rider, "p0")).toBe(15);
    rider = chooseRoute(rider, "express");
    expect(rider.players[0]!.cash).toBe(before - 15);

    const oldGuard = createGame({ ...options, identityIndex: 7, aiCount: 1 });
    const baseline = createGame({ ...options, identityIndex: 0, aiCount: 1 });
    for (const game of [oldGuard, baseline])
      game.owned[BLOCKS[0]!.id] = {
        blockId: BLOCKS[0]!.id,
        ownerId: "p0",
        level: 1,
        businessId: BUSINESSES[0]!.id,
      };
    expect(blockIncome(oldGuard, BLOCKS[0]!.id)).toBeGreaterThan(
      blockIncome(baseline, BLOCKS[0]!.id),
    );
  });
  it("reproduces identical games from the same seed", () => {
    let a = createGame(options),
      b = createGame(options);
    a = rollMovement(routeReady(a));
    b = rollMovement(routeReady(b));
    expect(a.roll).toBe(b.roll);
    expect(a.players[0]!.position).toBe(b.players[0]!.position);
  });
  it("makes express movement a paid destination choice", () => {
    let game = createGame(options);
    game = rollMovement(routeReady(game));
    const drawn = game.roll!;
    const cash = game.players[0]!.cash;
    game = chooseRoute(game, "express");
    expect(game.players[0]!.position).toBe(Math.min(8, drawn + 2));
    expect(game.players[0]!.cash).toBe(cash - 30);
    expect(game.phase).toBe("moving");
  });
  it("acquires property and conserves the purchase price", () => {
    let game = createGame(options);
    game = travel(game);
    const block = BLOCKS.find((b) => b.id === game.pendingBlockId)!;
    const before = game.players[0]!.cash;
    game = buyPending(game);
    expect(game.owned[block.id]?.ownerId).toBe("p0");
    expect(game.players[0]!.cash).toBe(before - block.price);
    expect(game.organization.p0!.xp).toBe(8);
  });
  it("builds and upgrades a real income source", () => {
    let game = createGame(options);
    game = travel(game);
    game = buyPending(game);
    const id = Object.keys(game.owned)[0]!;
    const business = BUSINESSES.find((b) => b.price < game.players[0]!.cash)!;
    const base = blockIncome(game, id);
    game = buildBusiness(game, id, business.id);
    const built = blockIncome(game, id);
    game = upgradeBusiness(game, id);
    expect(built).toBeGreaterThan(base);
    expect(blockIncome(game, id)).toBeGreaterThan(built);
  });
  it("runs AI and completes a quick match", () => {
    let game = createGame({ ...options, aiCount: 1 });
    let guard = 0;
    while (game.phase !== "finished" && guard++ < 200) {
      const player = game.players[game.currentPlayerIndex]!;
      if (game.phase === "event") game = resolveCityEvent(game, 0);
      else if (game.phase === "auction") game = resolveAuction(game, false);
      else if (player.isAI) game = runAITurn(game);
      else if (game.phase === "planning") {
        const operation = OPERATIONS.find(
          (op) =>
            player.cash >= op.cost &&
            game.crew.some(
              (member) =>
                member.ownerId === player.id &&
                member.role === op.role &&
                member.status === "ready",
            ),
        );
        if (operation) {
          const operator = game.crew.find(
            (member) =>
              member.ownerId === player.id &&
              member.role === operation.role &&
              member.status === "ready",
          )!;
          game = planOperation(
            game,
            operation.id,
            operator.id,
            game.hotDistrictId,
          );
        } else game = { ...game, phase: "roll" };
      } else if (game.phase === "executing")
        game = resolvePlannedOperation(game);
      else if (game.phase === "settlement") game = closeEpochReport(game);
      else if (game.phase === "roll") {
        game = travel(game);
      } else if (game.phase === "route") {
        game = resolveArrival(chooseRoute(game, "street"));
      } else if (game.phase === "property") {
        const block = BLOCKS.find((b) => b.id === game.pendingBlockId)!;
        game =
          player.cash > block.price + 150
            ? buyPending(game)
            : declinePending(game);
      } else if (game.phase === "action") game = endTurn(game);
    }
    expect(game.phase).toBe("finished");
    expect(game.winnerId).toBeTruthy();
    expect(game.victoryPath).toBeTruthy();
  });
  it("counts assets in net worth", () => {
    let game = createGame(options);
    const cash = game.players[0]!.cash;
    game = travel(game);
    const block = BLOCKS.find((b) => b.id === game.pendingBlockId)!;
    game = buyPending(game);
    expect(netWorth(game, "p0")).toBe(cash);
    expect(netWorth(game, "p0")).toBe(game.players[0]!.cash + block.price);
  });
  it("pays operating income and consumes tactical cards", () => {
    let game = createGame(options);
    game = travel(game);
    game = buyPending(game);
    const id = Object.keys(game.owned)[0]!;
    game = buildBusiness(
      game,
      id,
      BUSINESSES.find((b) => b.price < game.players[0]!.cash)!.id,
    );
    const before = game.players[0]!.cash;
    const income = blockIncome(game, id);
    game = useAction(game, "research");
    expect(game.players[0]!.actions).not.toContain("research");
    game = endTurn(game);
    expect(game.players[0]!.cash).toBe(before - 20 + income);
  });
  it("turns excessive heat into visible enforcement consequences", () => {
    let game = createGame(options);
    game = { ...game, phase: "action" };
    game.resources.p0!.heat = 82;
    game.resources.p0!.trust = 60;
    game.districtReach.p0![game.hotDistrictId] = 30;
    const cash = game.players[0]!.cash;
    game = endTurn(game);
    expect(game.players[0]!.cash).toBeLessThan(cash);
    expect(game.resources.p0!.heat).toBeLessThan(82);
    expect(game.resources.p0!.trust).toBe(48);
    expect(game.districtReach.p0![game.hotDistrictId]).toBe(20);
    expect(
      game.logs.some((entry) => entry.text.includes("ENFORCEMENT WIRE")),
    ).toBe(true);
  });
  it("does not let a doctrine secretly end a normal match", () => {
    let game = createGame(options);
    game = { ...game, phase: "action" };
    game.resources.p0!.liquidity = 94;
    for (const districtId of Object.keys(game.districtReach.p0!))
      game.districtReach.p0![districtId] = 15;
    game = endTurn(game);
    expect(game.phase).not.toBe("finished");
    expect(game.winnerId).toBeNull();
    expect(game.victoryPath).toBeNull();
  });
  it("reserves doctrine victory for the final act of The Rise", () => {
    let game = createGame({ ...options, mode: "rise", aiCount: 1 });
    game = { ...game, phase: "action" };
    game.resources.p0!.liquidity = 94;
    for (const districtId of Object.keys(game.districtReach.p0!))
      game.districtReach.p0![districtId] = 15;
    game = endTurn(game);
    expect(game.phase).not.toBe("finished");
    expect(game.victoryPath).toBeNull();
  });
  it("allows an explicit doctrine victory in the final act of The Rise", () => {
    let game = createGame({ ...options, mode: "rise", aiCount: 1 });
    game = { ...game, phase: "action", campaignChapter: 5 };
    game.resources.p0!.liquidity = 94;
    for (const districtId of Object.keys(game.districtReach.p0!))
      game.districtReach.p0![districtId] = 15;
    game = endTurn(game);
    expect(game.phase).toBe("finished");
    expect(game.winnerId).toBe("p0");
    expect(game.victoryPath).toBe("liquidity");
  });
  it("keeps seeded AI tournaments varied without rule-breaking", () => {
    const winners = new Set<string>();
    for (let seed = 1; seed <= 24; seed++) {
      let game = createGame({ ...options, aiCount: 4, demo: true, seed });
      let guard = 0;
      while (game.phase !== "finished" && guard++ < 180)
        game =
          game.phase === "event"
            ? resolveCityEvent(game, (seed % 2) as 0 | 1)
            : runAITurn(game);
      expect(game.phase).toBe("finished");
      expect(game.players.every((p) => p.cash >= 0)).toBe(true);
      winners.add(game.winnerId!);
    }
    expect(winners.size).toBeGreaterThan(1);
  });
  it("turns a city headline into a deterministic economic decision", () => {
    let game = createGame({ ...options, aiCount: 1 });
    game.phase = "event";
    game.pendingEventId = "credit-window";
    const before = game.players[0]!.cash;
    game = resolveCityEvent(game, 0);
    expect(game.players[0]!.cash).toBe(before + 220);
    expect(game.liabilities.p0).toBe(275);
    expect(game.pendingEventId).toBeNull();
    expect(game.marketHistory[0]).toContain("banks");
  });
  it("plans, executes, and explains a named operator assignment", () => {
    let game = createGame({ ...options, aiCount: 1 });
    const operation = OPERATIONS[0]!;
    const operator = game.crew.find(
      (member) => member.ownerId === "p0" && member.role === operation.role,
    )!;
    const before = game.players[0]!.cash;
    game = planOperation(game, operation.id, operator.id, game.hotDistrictId);
    expect(game.phase).toBe("executing");
    expect(game.players[0]!.cash).toBe(before - operation.cost);
    expect(game.crew.find((member) => member.id === operator.id)!.status).toBe(
      "working",
    );
    game = resolvePlannedOperation(game);
    expect(game.phase).toBe("settlement");
    expect(game.epochReport?.operatorId).toBe(operator.id);
    expect(
      game.crew.find((member) => member.id === operator.id)!.operations,
    ).toBe(1);
    expect(
      game.epochReport?.changes.some((change) =>
        change.includes("district reach"),
      ),
    ).toBe(true);
    game = closeEpochReport(game);
    expect(game.phase).toBe("roll");
  });
  it("allows a risky cross-role assignment and displaces rival district reach", () => {
    let game = createGame({ ...options, aiCount: 1, seed: 1 });
    const operation = OPERATIONS[0]!;
    const operator = game.crew.find(
      (member) => member.ownerId === "p0" && member.role !== operation.role,
    )!;
    game.districtReach.p1![game.hotDistrictId] = 20;
    game = planOperation(game, operation.id, operator.id, game.hotDistrictId);
    expect(game.phase).toBe("executing");
    game = resolvePlannedOperation(game);
    expect(game.epochReport?.success).toBe(true);
    expect(game.districtReach.p1![game.hotDistrictId]).toBeLessThan(20);
    expect(relationScore(game, "p0", "p1")).toBeLessThan(0);
    expect(
      game.epochReport?.changes.some((change) => change.includes("reach")),
    ).toBe(true);
  });
  it("turns influence and capital into a persistent rival stand-down", () => {
    let game = createGame({ ...options, aiCount: 1 });
    game.phase = "action";
    game.resources.p0!.heat = 14;
    const cash = game.players[0]!.cash;
    game = negotiateStandDown(game, "p1");
    expect(game.players[0]!.cash).toBe(cash - 60);
    expect(game.resources.p0!.influence).toBe(14);
    expect(game.resources.p0!.heat).toBe(10);
    expect(relationScore(game, "p0", "p1")).toBe(28);
    expect(relationScore(game, "p1", "p0")).toBe(28);
    expect(game.logs[0]!.text).toContain("stand-down channel");
  });
  it("advances organization rank through successful field work", () => {
    let game = createGame({ ...options, aiCount: 1, seed: 1 });
    game.organization.p0!.xp = 35;
    const operation = OPERATIONS[0]!;
    const operator = game.crew.find(
      (member) => member.ownerId === "p0" && member.role === operation.role,
    )!;
    game = planOperation(game, operation.id, operator.id, game.hotDistrictId);
    game = resolvePlannedOperation(game);
    expect(organizationRank(game, "p0").level).toBe(2);
    expect(
      game.logs.some((entry) => entry.text.includes("ORGANIZATION ASCENDANT")),
    ).toBe(true);
  });
  it("advances the authored Rise campaign into a rewarded second act", () => {
    let game = createGame({ ...options, mode: "rise", aiCount: 1, seed: 1 });
    game.phase = "action";
    game.crew.find((member) => member.ownerId === "p0")!.operations = 2;
    const districts = Object.keys(game.districtReach.p0!);
    game.districtReach.p0![districts[0]!] = 15;
    game.districtReach.p0![districts[1]!] = 15;
    const before = game.players[0]!.cash;
    game = endTurn(game);
    expect(game.campaignChapter).toBe(2);
    expect(game.players[0]!.cash).toBeGreaterThan(before);
    expect(campaignDirective(game, "p0").title).toBe("The First Front");
    expect(game.logs.some((entry) => entry.text.includes("RISE ACT 2"))).toBe(
      true,
    );
  });
  it("opens a declined AI property to a real human auction", () => {
    let game = createGame({ ...options, aiCount: 1 });
    game.currentPlayerIndex = 1;
    game.phase = "property";
    game.pendingBlockId = BLOCKS[4]!.id;
    game = declinePending(game);
    expect(game.phase).toBe("auction");
    expect(game.auction?.blockId).toBe(BLOCKS[4]!.id);
    game = resolveAuction(game, true);
    expect(game.owned[BLOCKS[4]!.id]?.ownerId).toBe("p0");
    expect(game.auction).toBeNull();
  });
  it("lets the player raise credit against an asset, redeem it, and clear liabilities", () => {
    let game = createGame({ ...options, aiCount: 1 });
    game = travel(game);
    game = buyPending(game);
    const id = Object.keys(game.owned)[0]!;
    const before = game.players[0]!.cash;
    game = mortgageBlock(game, id);
    expect(game.owned[id]!.mortgaged).toBe(true);
    expect(game.players[0]!.cash).toBeGreaterThan(before);
    expect(blockIncome(game, id)).toBe(0);
    game = redeemBlock(game, id);
    expect(game.owned[id]!.mortgaged).toBe(false);
    game.liabilities.p0 = 80;
    const cash = game.players[0]!.cash;
    game = repayLiability(game, 50);
    expect(game.liabilities.p0).toBe(30);
    expect(game.players[0]!.cash).toBe(cash - 50);
  });
});
