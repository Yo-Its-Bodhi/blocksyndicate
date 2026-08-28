import {
  ArrowRight,
  BookOpen,
  Play,
  Settings,
  Trophy,
  Users,
} from "lucide-react";
import { Brand } from "./Brand";
import { useAppStore } from "../store";
import { campaignDirective, netWorth, organizationRank } from "../game/engine";

export function Home() {
  const { setScreen, game, newGame } = useAppStore();
  const principal = game?.players.find((player) => !player.isAI);
  const campaign =
    game?.mode === "rise" && principal
      ? campaignDirective(game, principal.id)
      : null;
  const resumeRank =
    game && principal ? organizationRank(game, principal.id) : null;
  return (
    <main className="home">
      <div className="home-city" aria-hidden="true">
        <div className="skyline skyline--back" />
        <div className="skyline skyline--front" />
        <div className="home-grid" />
      </div>
      <header className="home-top">
        <span className="edition">NEW CARTHAGE · PRIVATE NETWORK</span>
        <button
          className="icon-button"
          onClick={() => setScreen("settings")}
          aria-label="Settings"
        >
          <Settings />
        </button>
      </header>
      <section className="home-hero">
        <Brand />
        <p className="kicker">People. Protocols. Power.</p>
        <h1>
          Build the network
          <br />
          <i>they can’t unwind.</i>
        </h1>
        <p className="lede">
          Recruit operators. Control liquidity. Turn city blocks into
          infrastructure. Release plans into a market where rivals, regulators,
          and trusted people remember what you did.
        </p>
        <div className="home-actions">
          <button className="primary xl" onClick={() => setScreen("setup")}>
            <Play fill="currentColor" /> Play <ArrowRight />
          </button>
          {game && (
            <button
              className="secondary resume-card"
              aria-label={`Resume saved ${game.mode} campaign at turn ${game.turn}`}
              onClick={() => setScreen("game")}
            >
              <span>
                <small>AUTOSAVE READY · {game.mode.toUpperCase()}</small>
                <b>{campaign?.title ?? `${resumeRank?.name ?? "Network"} campaign`}</b>
              </span>
              <em>
                Turn {game.turn} · {principal ? `¤${netWorth(game, principal.id).toLocaleString()}` : "Live"}
              </em>
              <ArrowRight />
            </button>
          )}
        </div>
        <div className="quick-links">
          <button
            onClick={() =>
              newGame({
                mode: "quick",
                aiCount: 3,
                difficulty: "sharp",
                identityIndex: 0,
                demo: true,
              })
            }
          >
            <span>
              <Play />
            </span>
            <b>Watch network</b>
            <small>Autonomous epoch</small>
          </button>
          <button onClick={() => setScreen("how")}>
            <span>
              <BookOpen />
            </span>
            <b>Command briefing</b>
            <small>Learn the operation loop</small>
          </button>
          <button onClick={() => setScreen("leaderboard")}>
            <span>
              <Trophy />
            </span>
            <b>Syndicate registry</b>
            <small>Local power records</small>
          </button>
          <button onClick={() => setScreen("career")}>
            <span>
              <Users />
            </span>
            <b>Organization</b>
            <small>Your persistent history</small>
          </button>
        </div>
      </section>
      <footer className="home-footer">
        <span>NEW CARTHAGE · 11:42 PM</span>
        <span className="live-dot">MARKET EPOCH LIVE</span>
      </footer>
    </main>
  );
}
