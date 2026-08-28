import { describe, expect, it } from "vitest";
import { IDENTITIES } from "./content";
import {
  createGame,
  resolveCityEvent,
  runAITurn,
} from "./engine";

describe("faction balance tournament", () => {
  it("keeps every faction competitive across seeded autonomous matches", () => {
    const appearances = Object.fromEntries(
      IDENTITIES.map((faction) => [faction.id, 0]),
    );
    const wins = Object.fromEntries(
      IDENTITIES.map((faction) => [faction.id, 0]),
    );

    for (let run = 0; run < 160; run++) {
      const seed = ((run + 101) * 2654435761) >>> 0;
      let game = createGame({
        mode: "quick",
        aiCount: 4,
        difficulty: "sharp",
        identityIndex: run % IDENTITIES.length,
        demo: true,
        seed,
      });
      for (const player of game.players)
        if (player.factionId) appearances[player.factionId]++;

      let guard = 0;
      while (game.phase !== "finished" && guard++ < 220)
        game =
          game.phase === "event"
            ? resolveCityEvent(
                game,
                ["degen", "wildcard", "raider"].includes(
                  game.players[game.currentPlayerIndex]!.aiStyle ?? "",
                )
                  ? 1
                  : 0,
              )
            : runAITurn(game);

      expect(game.phase).toBe("finished");
      const winner = game.players.find(
        (player) => player.id === game.winnerId,
      )!;
      if (winner.factionId) wins[winner.factionId]++;
    }

    const rates = IDENTITIES.map((faction) => ({
      id: faction.id,
      appearances: appearances[faction.id]!,
      wins: wins[faction.id]!,
      rate: wins[faction.id]! / appearances[faction.id]!,
    }));
    console.info("FACTION_BALANCE", JSON.stringify(rates));
    for (const result of rates) {
      expect(result.appearances).toBeGreaterThanOrEqual(65);
      expect(result.wins).toBeGreaterThanOrEqual(3);
      expect(result.rate).toBeGreaterThanOrEqual(0.04);
      expect(result.rate).toBeLessThanOrEqual(0.48);
    }
  });
});
