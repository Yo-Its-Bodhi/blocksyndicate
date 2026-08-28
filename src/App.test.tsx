// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  const memory = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => memory.set(key, value),
      removeItem: (key: string) => memory.delete(key),
      clear: () => memory.clear(),
      key: (index: number) => [...memory.keys()][index] ?? null,
      get length() {
        return memory.size;
      },
    },
  });
});
import App from "./App";
import { EMPTY_CAREER } from "./game/engine";
import { useAppStore } from "./store";

beforeEach(() => {
  useAppStore.setState({
    screen: "home",
    game: null,
    career: EMPTY_CAREER,
    settings: { ...useAppStore.getState().settings, textScale: "standard" },
  });
});

afterEach(cleanup);

describe("complete player interface journey", () => {
  it("opens at the title screen and reaches organization setup", () => {
    render(<App />);
    expect(screen.getByText(/build the network/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /play/i }));
    expect(screen.getByText(/organization file/i)).toBeTruthy();
    expect(screen.getByText(/how to win/i)).toBeTruthy();
    expect(screen.getAllByText(/12 turns each/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /enter command/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /redraw rivals/i })).toBeTruthy();
  });

  it("shows a trustworthy autosave summary before resuming a match", () => {
    useAppStore.getState().newGame({
      mode: "rise",
      aiCount: 1,
      difficulty: "sharp",
      identityIndex: 0,
    });
    useAppStore.getState().setScreen("home");
    render(<App />);
    expect(screen.getByText(/autosave ready/i)).toBeTruthy();
    expect(screen.getByText(/the quiet cell/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /resume saved rise/i }));
    expect(useAppStore.getState().screen).toBe("game");
  });

  it("records persistent mastery for the faction that completed a campaign", () => {
    useAppStore.getState().newGame({
      mode: "quick",
      aiCount: 1,
      difficulty: "sharp",
      identityIndex: 0,
    });
    const game = useAppStore.getState().game!;
    game.phase = "finished";
    game.winnerId = "p0";
    game.victoryPath = "liquidity";
    useAppStore.setState({ game: { ...game } });
    useAppStore.getState().finishGame();
    const mastery = useAppStore.getState().career.factionMastery.ccc!;
    expect(mastery.games).toBe(1);
    expect(mastery.wins).toBe(1);
    expect(mastery.doctrines).toContain("liquidity");
  });

  it("explains an objective victory separately from the net-worth ranking", () => {
    useAppStore.getState().newGame({
      mode: "quick",
      aiCount: 1,
      difficulty: "sharp",
      identityIndex: 0,
    });
    const game = useAppStore.getState().game!;
    const winner = game.players.find((player) => player.isAI)!;
    game.phase = "finished";
    game.winnerId = winner.id;
    game.victoryPath = "coalition";
    game.resources[winner.id]!.influence = 96;
    game.resources[winner.id]!.trust = 78;
    const districts = Object.keys(game.districtReach[winner.id]!);
    for (const districtId of districts.slice(0, 3)) {
      game.districtReach[winner.id]![districtId] = 20;
    }
    useAppStore.setState({ game: { ...game }, screen: "victory" });

    render(<App />);

    expect(screen.getByText(/why the game ended/i)).toBeTruthy();
    expect(screen.getByText(/objective victory, not a cash-ranking victory/i)).toBeTruthy();
    expect(screen.getAllByText(/influence 96 \/ 92/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/trust 78 \/ 72/i).length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/districts with 18\+ reach 3 \/ 3/i).length,
    ).toBeGreaterThan(0);
  });

  it("supports a full operation cadence and returns to city movement", () => {
    useAppStore.getState().newGame({
      mode: "quick",
      aiCount: 1,
      difficulty: "sharp",
      identityIndex: 0,
    });
    render(<App />);
    expect(
      screen.getByRole("dialog", { name: /send an operator—or skip/i }),
    ).toBeTruthy();
    expect(screen.getByText(/does not move your piece/i)).toBeTruthy();
    expect(
      screen.getByRole("img", { name: /anika rao, trader specialist/i }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /send operator/i }));
    expect(useAppStore.getState().game?.phase).toBe("executing");
    expect(
      screen.getByRole("img", { name: /anika rao, trader specialist/i }),
    ).toBeTruthy();
    act(() => useAppStore.getState().executeOperation());
    expect(
      screen.getByRole("dialog", {
        name: /owns the room|walks into resistance/i,
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole("img", { name: /anika rao, trader specialist/i }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /continue to city move/i }));
    expect(useAppStore.getState().game?.phase).toBe("roll");
    expect(
      screen.getByRole("button", { name: /reveal movement/i }),
    ).toBeTruthy();
  });

  it("lets a cash-constrained player stay dark without becoming stuck", () => {
    useAppStore.getState().newGame({
      mode: "quick",
      aiCount: 1,
      difficulty: "sharp",
      identityIndex: 0,
    });
    const game = useAppStore.getState().game!;
    game.players[0]!.cash = 0;
    useAppStore.setState({ game: { ...game } });
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /skip mission/i }));
    expect(useAppStore.getState().game?.phase).toBe("roll");
  });

  it("applies persistent interface text scaling without browser zoom", () => {
    render(<App />);
    act(() => useAppStore.getState().setSettings({ textScale: "largest" }));
    expect(document.documentElement.dataset.textScale).toBe("largest");
  });

  it("supports keyboard-first city commands", () => {
    useAppStore.getState().newGame({
      mode: "quick",
      aiCount: 1,
      difficulty: "sharp",
      identityIndex: 0,
    });
    useAppStore.getState().skipEpoch();
    render(<App />);
    fireEvent.keyDown(window, { key: "r" });
    expect(useAppStore.getState().game?.phase).toBe("route");
    expect(
      document.querySelector(".property-drawer")?.classList.contains("open"),
    ).toBe(false);
    fireEvent.keyDown(window, { key: "1" });
    expect(useAppStore.getState().game?.phase).toBe("moving");
  });

  it("opens a live dossier from a rival in the standings rail", () => {
    useAppStore.getState().newGame({
      mode: "quick",
      aiCount: 1,
      difficulty: "sharp",
      identityIndex: 0,
    });
    const rival = useAppStore.getState().game!.players.find(
      (player) => player.isAI,
    )!;
    render(<App />);
    expect(screen.getByLabelText(/city operating picture/i)).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(rival.name, "i") }),
    );
    expect(
      screen.getByRole("dialog", { name: new RegExp(rival.name, "i") }),
    ).toBeTruthy();
    expect(screen.getByText(/est\. empire/i)).toBeTruthy();
    expect(screen.queryByText(/likely endgame/i)).toBeNull();
  });
});
