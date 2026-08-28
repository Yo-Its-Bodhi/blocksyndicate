import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  CareerStats,
  Difficulty,
  GameState,
  MatchMode,
} from "./game/types";
import {
  buildBusiness,
  buyPending,
  chooseRoute,
  closeEpochReport,
  controlledDistricts,
  createGame,
  declinePending,
  EMPTY_CAREER,
  endTurn,
  makeOffer,
  mortgageBlock,
  negotiateStandDown,
  netWorth,
  planOperation,
  redeemBlock,
  repayLiability,
  resolveArrival,
  resolveAuction,
  resolveCityEvent,
  resolvePlannedOperation,
  rollMovement,
  runAITurn,
  sellBlock,
  skipPlanning,
  upgradeBusiness,
  useAction,
} from "./game/engine";
import { createCrew } from "./game/operations";
import { DISTRICTS, IDENTITIES } from "./game/content";

export type Screen =
  | "home"
  | "setup"
  | "game"
  | "leaderboard"
  | "career"
  | "how"
  | "settings"
  | "victory";
export interface Settings {
  music: boolean;
  sfx: boolean;
  ambience: boolean;
  muted: boolean;
  reducedMotion: boolean;
  hints: boolean;
  speed: 1 | 2 | 3;
  textScale: "standard" | "large" | "largest";
}

interface AppStore {
  screen: Screen;
  game: GameState | null;
  career: CareerStats;
  settings: Settings;
  setScreen: (screen: Screen) => void;
  setSettings: (settings: Partial<Settings>) => void;
  newGame: (options: {
    mode: MatchMode;
    aiCount: number;
    difficulty: Difficulty;
    identityIndex: number;
    seed?: number;
    demo?: boolean;
  }) => void;
  continueGame: () => void;
  roll: () => void;
  route: (choice: "street" | "express") => void;
  arrive: () => void;
  buy: () => void;
  decline: () => void;
  end: () => void;
  build: (blockId: string, businessId: string) => void;
  upgrade: (blockId: string) => void;
  sell: (blockId: string) => void;
  offer: (blockId: string, amount?: number) => void;
  truce: (rivalId: string) => void;
  action: (id: string) => void;
  ai: () => void;
  selectBlock: (id: string | null) => void;
  finishGame: () => void;
  clearSave: () => void;
  resolveEvent: (choice: 0 | 1) => void;
  resolveAuction: (bid: boolean) => void;
  dismissTutorial: () => void;
  mortgage: (blockId: string) => void;
  redeem: (blockId: string) => void;
  repay: (amount?: number) => void;
  planOperation: (
    operationId: string,
    operatorId: string,
    targetDistrictId: string,
  ) => void;
  executeOperation: () => void;
  closeEpoch: () => void;
  skipEpoch: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      screen: "home",
      game: null,
      career: EMPTY_CAREER,
      settings: {
        music: true,
        sfx: true,
        ambience: true,
        muted: false,
        reducedMotion: false,
        hints: true,
        speed: 1,
        textScale: "standard",
      },
      setScreen: (screen) => set({ screen }),
      setSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),
      newGame: (options) => set({ game: createGame(options), screen: "game" }),
      continueGame: () => set({ screen: "game" }),
      roll: () => set((s) => (s.game ? { game: rollMovement(s.game) } : {})),
      arrive: () =>
        set((s) => (s.game ? { game: resolveArrival(s.game) } : {})),
      route: (choice) =>
        set((s) => (s.game ? { game: chooseRoute(s.game, choice) } : {})),
      buy: () => set((s) => (s.game ? { game: buyPending(s.game) } : {})),
      decline: () =>
        set((s) => (s.game ? { game: declinePending(s.game) } : {})),
      end: () => set((s) => (s.game ? { game: endTurn(s.game) } : {})),
      build: (blockId, businessId) =>
        set((s) =>
          s.game ? { game: buildBusiness(s.game, blockId, businessId) } : {},
        ),
      upgrade: (blockId) =>
        set((s) => (s.game ? { game: upgradeBusiness(s.game, blockId) } : {})),
      sell: (blockId) =>
        set((s) => (s.game ? { game: sellBlock(s.game, blockId) } : {})),
      offer: (blockId, amount) =>
        set((s) =>
          s.game ? { game: makeOffer(s.game, blockId, amount) } : {},
        ),
      truce: (rivalId) =>
        set((s) =>
          s.game ? { game: negotiateStandDown(s.game, rivalId) } : {},
        ),
      action: (id) =>
        set((s) => (s.game ? { game: useAction(s.game, id) } : {})),
      ai: () => set((s) => (s.game ? { game: runAITurn(s.game) } : {})),
      resolveEvent: (choice) =>
        set((s) => (s.game ? { game: resolveCityEvent(s.game, choice) } : {})),
      resolveAuction: (bid) =>
        set((s) => (s.game ? { game: resolveAuction(s.game, bid) } : {})),
      dismissTutorial: () =>
        set((s) => (s.game ? { game: { ...s.game, tutorialStep: 3 } } : {})),
      mortgage: (blockId) =>
        set((s) => (s.game ? { game: mortgageBlock(s.game, blockId) } : {})),
      redeem: (blockId) =>
        set((s) => (s.game ? { game: redeemBlock(s.game, blockId) } : {})),
      repay: (amount) =>
        set((s) => (s.game ? { game: repayLiability(s.game, amount) } : {})),
      planOperation: (operationId, operatorId, targetDistrictId) =>
        set((s) =>
          s.game
            ? {
                game: planOperation(
                  s.game,
                  operationId,
                  operatorId,
                  targetDistrictId,
                ),
              }
            : {},
        ),
      executeOperation: () =>
        set((s) => (s.game ? { game: resolvePlannedOperation(s.game) } : {})),
      closeEpoch: () =>
        set((s) => (s.game ? { game: closeEpochReport(s.game) } : {})),
      skipEpoch: () =>
        set((s) => (s.game ? { game: skipPlanning(s.game) } : {})),
      selectBlock: (id) =>
        set((s) =>
          s.game ? { game: { ...s.game, selectedBlockId: id } } : {},
        ),
      finishGame: () => {
        const { game, career } = get();
        if (!game || !game.winnerId) return;
        if (game.careerRecorded) {
          set({ screen: "victory" });
          return;
        }
        const human = game.players.find((p) => !p.isAI);
        const factionId = human?.factionId;
        const previousMastery = factionId
          ? career.factionMastery?.[factionId]
          : undefined;
        const won = human?.id === game.winnerId;
        const doctrine = won ? game.victoryPath : null;
        const factionMastery =
          factionId && human
            ? {
                ...(career.factionMastery ?? {}),
                [factionId]: {
                  games: (previousMastery?.games ?? 0) + 1,
                  wins: (previousMastery?.wins ?? 0) + (won ? 1 : 0),
                  bestEmpire: Math.max(
                    previousMastery?.bestEmpire ?? 0,
                    netWorth(game, human.id),
                  ),
                  doctrines: doctrine
                    ? Array.from(
                        new Set([
                          ...(previousMastery?.doctrines ?? []),
                          doctrine,
                        ]),
                      )
                    : (previousMastery?.doctrines ?? []),
                },
              }
            : (career.factionMastery ?? {});
        const updated = {
          ...career,
          games: career.games + 1,
          wins: career.wins + (human?.id === game.winnerId ? 1 : 0),
          lifetimeRevenue:
            career.lifetimeRevenue + (human ? game.stats.revenue[human.id] : 0),
          blocksPurchased:
            career.blocksPurchased +
            (human ? game.stats.purchases[human.id] : 0),
          businessesBuilt:
            career.businessesBuilt +
            (human ? game.stats.businesses[human.id] : 0),
          landmarksBuilt:
            career.landmarksBuilt +
            Object.values(game.owned).filter(
              (o) => o.ownerId === human?.id && o.level === 3,
            ).length,
          biggestEmpire: Math.max(
            career.biggestEmpire,
            human ? netWorth(game, human.id) : 0,
          ),
          bankruptcies: career.bankruptcies + (human?.bankrupt ? 1 : 0),
          districtCaptures:
            career.districtCaptures +
            (human ? controlledDistricts(game, human.id).length : 0),
          factionMastery,
        };
        set({
          career: updated,
          game: { ...game, careerRecorded: true },
          screen: "victory",
        });
      },
      clearSave: () => set({ game: null }),
    }),
    {
      name: "block-syndicate-save",
      version: 13,
      migrate: (persisted) => {
        const state = persisted as Partial<AppStore>;
        state.settings = {
          music: true,
          sfx: true,
          ambience: true,
          muted: false,
          reducedMotion: false,
          hints: true,
          speed: 1,
          textScale: "standard",
          ...state.settings,
        };
        state.career = {
          ...EMPTY_CAREER,
          ...state.career,
          factionMastery: state.career?.factionMastery ?? {},
        };
        if (state.game) {
          state.game = {
            ...state.game,
            players: state.game.players.map((player) => ({
              ...player,
              factionId:
                player.factionId ??
                IDENTITIES.find((faction) => faction.name === player.name)?.id,
            })),
            pendingEventId: state.game.pendingEventId ?? null,
            liabilities:
              state.game.liabilities ??
              Object.fromEntries(state.game.players.map((p) => [p.id, 0])),
            marketHistory: state.game.marketHistory ?? [
              state.game.economy.name,
            ],
            advantages:
              state.game.advantages ??
              Object.fromEntries(
                state.game.players.map((p) => [
                  p.id,
                  { permits: 0, shields: 0, rollBonus: 0, bidCredit: 0 },
                ]),
              ),
            blockValueBonus: state.game.blockValueBonus ?? {},
            auction: state.game.auction ?? null,
            careerRecorded: state.game.careerRecorded ?? false,
            victoryPath: state.game.victoryPath ?? null,
            resources:
              state.game.resources ??
              Object.fromEntries(
                state.game.players.map((p) => [
                  p.id,
                  {
                    liquidity: 35,
                    influence: 22,
                    compute: 28,
                    trust: 58,
                    heat: 4,
                  },
                ]),
              ),
            organization:
              state.game.organization ??
              Object.fromEntries(
                state.game.players.map((player) => [player.id, { xp: 0 }]),
              ),
            campaignChapter:
              state.game.campaignChapter ??
              (state.game.mode === "rise" ? 1 : 0),
            crew: state.game.crew?.length
              ? state.game.crew.map((member) => ({
                  ...member,
                  operations: member.operations ?? 0,
                  successes: member.successes ?? 0,
                  scars: member.scars ?? [],
                }))
              : createCrew(state.game.players.map((p) => p.id)),
            plannedOperation: state.game.plannedOperation ?? null,
            epochReport: state.game.epochReport ?? null,
            epoch: state.game.epoch ?? 1,
            districtReach:
              state.game.districtReach ??
              Object.fromEntries(
                state.game.players.map((p) => [
                  p.id,
                  Object.fromEntries(DISTRICTS.map((d) => [d.id, 0])),
                ]),
              ),
            relations:
              state.game.relations ??
              Object.fromEntries(
                state.game.players.map((player) => [
                  player.id,
                  Object.fromEntries(
                    state.game!.players
                      .filter((rival) => rival.id !== player.id)
                      .map((rival) => [rival.id, 0]),
                  ),
                ]),
              ),
          };
        }
        return state as AppStore;
      },
      partialize: (s) => ({
        game: s.game,
        career: s.career,
        settings: s.settings,
      }),
    },
  ),
);
