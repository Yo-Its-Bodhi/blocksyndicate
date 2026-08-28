import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Banknote,
  Building2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  FastForward,
  Gauge,
  Handshake,
  HandCoins,
  Landmark,
  Menu,
  RotateCcw,
  Sparkles,
  Store,
  TrendingUp,
  X,
} from "lucide-react";
import { ACTIONS, BLOCKS, BUSINESSES, DISTRICTS } from "../game/content";
import {
  blockIncome,
  businessFor,
  campaignDirective,
  currentPlayer,
  districtCounts,
  districtForBlock,
  expressRouteCost,
  netWorth,
  offerPrice,
  relationLabel,
  relationScore,
  standings,
  victoryDoctrineProgress,
} from "../game/engine";
import { playTone } from "../audio";
import { useAppStore } from "../store";
import { Brand } from "./Brand";
import { CityBoard } from "./CityBoard";
import { DebugPanel } from "./DebugPanel";
import { CityEventModal } from "./CityEventModal";
import { AuctionModal } from "./AuctionModal";
import { DealDesk } from "./DealDesk";
import { Portrait } from "./Portrait";
import { OnboardingHint } from "./OnboardingHint";
import {
  EpochExecution,
  EpochPlanning,
  EpochSettlement,
  ResourceRibbon,
} from "./EpochCommand";

const money = (n: number) => `¤${Math.round(n).toLocaleString()}`;
const DISTRICT_ART: Record<string, string> = {
  foundry: "/districts/foundry.webp",
  lantern: "/districts/lantern.webp",
  meridian: "/districts/meridian.webp",
  velvet: "/districts/velvet.webp",
  harbor: "/districts/harbor.webp",
  junction: "/districts/junction.webp",
  heights: "/districts/crown.webp",
  circuit: "/districts/circuit.webp",
};

export function Game() {
  const store = useAppStore();
  const { game, settings } = store;
  const [portfolio, setPortfolio] = useState(false);
  const [rivalId, setRivalId] = useState<string | null>(null);
  const [buildOpen, setBuildOpen] = useState(false);
  const [dealBlock, setDealBlock] = useState<string | null>(null);
  const [eventSeen, setEventSeen] = useState<number>(0);
  useEffect(() => {
    if (!game) return;
    let timer: number | undefined;
    if (game.phase === "executing")
      timer = window.setTimeout(
        () => store.executeOperation(),
        settings.reducedMotion ? 180 : 1800 / settings.speed,
      );
    if (game.phase === "moving")
      timer = window.setTimeout(
        () => store.arrive(),
        settings.reducedMotion ? 80 : 650 / settings.speed,
      );
    if (game.phase === "ai")
      timer = window.setTimeout(
        () => store.ai(),
        settings.reducedMotion ? 120 : 900 / settings.speed,
      );
    if (game.phase === "finished")
      timer = window.setTimeout(
        () => store.finishGame(),
        settings.reducedMotion ? 100 : 900,
      );
    return () => clearTimeout(timer);
  }, [game?.phase, game?.turn, settings.speed, settings.reducedMotion]);
  useEffect(() => {
    if (game?.phase !== "event" || !currentPlayer(game).isAI) return;
    const timer = window.setTimeout(
      () =>
        store.resolveEvent(
          ["degen", "wildcard", "raider"].includes(
            currentPlayer(game).aiStyle ?? "",
          )
            ? 1
            : 0,
        ),
      settings.reducedMotion ? 100 : 650 / settings.speed,
    );
    return () => clearTimeout(timer);
  }, [
    game?.phase,
    game?.pendingEventId,
    settings.speed,
    settings.reducedMotion,
  ]);
  useEffect(() => {
    if (!game?.selectedBlockId || game.phase !== "moving") return;
    const block = document.querySelector<HTMLElement>(
      `[data-block-id="${game.selectedBlockId}"]`,
    );
    block?.scrollIntoView?.({
      behavior: settings.reducedMotion ? "auto" : "smooth",
      block: "center",
      inline: "center",
    });
  }, [game?.selectedBlockId, game?.phase, settings.reducedMotion]);
  useEffect(() => {
    if (!game) return;
    const onKey = (event: KeyboardEvent) => {
      if (
        event.target instanceof Element &&
        event.target.matches("input, textarea, select")
      )
        return;
      const key = event.key.toLowerCase();
      if (key === "escape") {
        setPortfolio(false);
        setRivalId(null);
        setBuildOpen(false);
        setDealBlock(null);
        store.selectBlock(null);
        return;
      }
      if (key === "o") setPortfolio(true);
      else if (key === "r" && game.phase === "roll") store.roll();
      else if (key === "1" && game.phase === "route") store.route("street");
      else if (key === "2" && game.phase === "route") store.route("express");
      else if (key === "a" && game.phase === "property") store.buy();
      else if (key === "p" && game.phase === "property") store.decline();
      else if (key === "e" && game.phase === "action") store.end();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game, store]);
  if (!game) return null;
  const active = currentPlayer(game);
  const expressCost = expressRouteCost(game, active.id);
  const principal = game.players.find((player) => !player.isAI) ?? active;
  const campaign =
    game.mode === "rise" ? campaignDirective(game, principal.id) : null;
  const roundLimit = Math.ceil(game.maxTurns / game.players.length);
  const leaders = standings(game);
  const principalRank = leaders.findIndex(
    (entry) => entry.player.id === principal.id,
  );
  const boardBlock =
    BLOCKS.find((b) => b.id === game.selectedBlockId) ??
    BLOCKS[active.position]!;
  const selectedDistrict = districtForBlock(boardBlock.id);
  const owned = game.owned[boardBlock.id];
  const owner = game.players.find((p) => p.id === owned?.ownerId);
  const biz = businessFor(owned);
  const isMine = owner?.id === active.id && !active.isAI;
  const pending =
    game.phase === "property" && game.pendingBlockId === boardBlock.id;
  const showPropertyDrawer =
    Boolean(game.selectedBlockId) &&
    !["roll", "route", "moving"].includes(game.phase);
  const compatible = useMemo(
    () =>
      BUSINESSES.map((b) => ({
        ...b,
        score: selectedDistrict.affinity.includes(b.category)
          ? 1
          : 0,
      })).sort(
        (a, b) => b.score - a.score || b.income / b.price - a.income / a.price,
      ),
    [selectedDistrict],
  );
  const actionCard = ACTIONS.find((a) => a.id === active.actions[0]);
  const act = (kind: "roll" | "buy" | "decline" | "end", fn: () => void) => {
    playTone(
      kind === "roll" ? "roll" : kind === "buy" ? "buy" : "click",
      settings.sfx,
    );
    fn();
  };
  return (
    <main className="game-screen">
      <header className="game-top">
        <button
          className="game-menu"
          onClick={() => store.setScreen("home")}
          aria-label="Exit to home"
        >
          <Menu />
        </button>
        <Brand compact />
        <div className="pulse">
          <span>{campaign ? `RISE ${campaign.chapter}/5` : "WIN CONDITION"}</span>
          <b>{campaign?.title ?? "BUILD THE #1 EMPIRE"}</b>
          <small>
            {campaign?.goal ??
              `Cash + blocks + businesses − debt · You are #${principalRank + 1} at ${money(netWorth(game, principal.id))}`}
          </small>
          {campaign && (
            <i className="campaign-progress">
              <u style={{ width: `${campaign.progress}%` }} />
            </i>
          )}
        </div>
        <div className="turn-meter">
          <span>ROUND</span>
          <b>
            {game.round}
            <i>/ {roundLimit}</i>
          </b>
        </div>
        <button
          className="speed"
          onClick={() =>
            store.setSettings({
              speed: settings.speed === 3 ? 1 : settings.speed === 2 ? 3 : 2,
            })
          }
        >
          <FastForward /> {settings.speed}×
        </button>
      </header>
      <aside className="players-rail">
        {leaders.map((entry, index) => (
          <button
            key={entry.player.id}
            className={`${entry.player.id === active.id ? "active" : ""} ${entry.player.bankrupt ? "bankrupt" : ""}`}
            style={{ "--player": entry.player.color } as React.CSSProperties}
            onClick={() =>
              entry.player.id === principal.id
                ? setPortfolio(true)
                : setRivalId(entry.player.id)
            }
          >
            <span className="rank">0{index + 1}</span>
            <Portrait
              name={entry.player.name}
              color={entry.player.color}
              symbol={entry.player.symbol}
              small
            />
            <span className="player-copy">
              <b>
                {entry.player.name}
                {entry.player.isAI && <small> · AI</small>}
              </b>
              <i>{money(entry.player.cash)} cash</i>
            </span>
            <span className="worth">
              {money(entry.worth)}
              <small>EMPIRE</small>
            </span>
          </button>
        ))}
      </aside>
      <section className="board-wrap">
        <ResourceRibbon game={game} />
        <CityBoard game={game} onSelect={store.selectBlock} />
        <div className="board-key">
          <span>
            <i className="key-hot" /> Hot district +16%
          </span>
          <span>
            <i className="key-control" /> 3 blocks = control
          </span>
        </div>
      </section>
      <aside className="news-feed">
        <div className="feed-title">
          <span>NC</span>
          <p>
            <b>CITY WIRE</b>
            <small>LIVE REGISTRY FEED</small>
          </p>
        </div>
        {game.logs.slice(0, 5).map((item, i) => (
          <article className={i === 0 ? "latest" : ""} key={item.id}>
            <time>T{item.turn.toString().padStart(2, "0")}</time>
            <p>{item.text}</p>
          </article>
        ))}
      </aside>
      <section className="turn-console">
        <div
          className="active-player"
          style={{ "--player": active.color } as React.CSSProperties}
        >
          <Portrait
            name={active.name}
            color={active.color}
            symbol={active.symbol}
            small
          />
          <p>
            <small>{active.isAI ? "AI OPERATING" : "YOUR MOVE"}</small>
            <b>{active.name}</b>
          </p>
        </div>
        <div className="turn-action">
          {game.phase === "roll" && !active.isAI && (
            <>
              <p>
                <b>Step 2: move your piece.</b>
                <span>
                  You are at {BLOCKS[active.position]!.name}. Reveal your move,
                  then choose between two exact destinations.
                </span>
              </p>
              <button
                className="primary roll-button"
                onClick={() => act("roll", store.roll)}
              >
                <i className="transit-die">{game.roll ?? "NC"}</i> Reveal
                movement
              </button>
            </>
          )}
          {game.phase === "route" && !active.isAI && (
            <>
              <p>
                <b>Choose where to land.</b>
                <span>
                  Move {game.roll} blocks free to{" "}
                  {
                    BLOCKS[
                      (active.position + (game.roll ?? 0)) % BLOCKS.length
                    ]!.name
                  }
                  , or pay {money(expressCost)} to move two blocks farther.
                </span>
              </p>
              <div className="route-choice">
                <button
                  className="secondary"
                  onClick={() => store.route("street")}
                >
                  <small>FREE · {game.roll} BLOCKS</small>
                  <b>
                    {
                      BLOCKS[
                        (active.position + (game.roll ?? 0)) % BLOCKS.length
                      ]!.name
                    }
                  </b>
                </button>
                <button
                  className="primary"
                  disabled={active.cash < expressCost}
                  onClick={() => store.route("express")}
                >
                  <small>
                    EXPRESS {money(expressCost)} · {Math.min(8, (game.roll ?? 0) + 2)} BLOCKS
                  </small>
                  <b>
                    {
                      BLOCKS[
                        (active.position + Math.min(8, (game.roll ?? 0) + 2)) %
                          BLOCKS.length
                      ]!.name
                    }
                  </b>
                </button>
              </div>
            </>
          )}
          {game.phase === "moving" && (
            <div className="resolving">
              <i />
              <p>
                <b>Crossing the city…</b>
                <span>Camera tracking {active.name}</span>
              </p>
            </div>
          )}
          {game.phase === "ai" && (
            <div className="resolving">
              <i />
              <p>
                <b>{active.name} is reading the city…</b>
                <span>{active.identity} weighs the next move</span>
              </p>
            </div>
          )}
          {pending && !active.isAI && (
            <>
              <p>
                <b>{boardBlock.name} is on the table.</b>
                <span>
                  {money(boardBlock.price)} · Base income{" "}
                  {money(boardBlock.baseIncome)}
                </span>
              </p>
              <div className="decision-buttons">
                <button
                  className="primary"
                  disabled={active.cash < boardBlock.price}
                  onClick={() => act("buy", store.buy)}
                >
                  <HandCoins /> Acquire
                </button>
                <button
                  className="secondary"
                  onClick={() => act("decline", store.decline)}
                >
                  Pass
                </button>
              </div>
            </>
          )}
          {game.phase === "action" && !active.isAI && (
            <>
              <p>
                <b>Make the block count.</b>
                <span>
                  Develop an asset, use a city action, or close the turn.
                </span>
              </p>
              <div className="decision-buttons">
                {isMine && !biz && (
                  <button
                    className="primary"
                    onClick={() => setBuildOpen(true)}
                  >
                    <Store /> Build
                  </button>
                )}
                {isMine && biz && owned!.level < 3 && (
                  <button
                    className="primary"
                    onClick={() => {
                      playTone("build", settings.sfx);
                      store.upgrade(boardBlock.id);
                    }}
                  >
                    <Building2 /> Upgrade
                  </button>
                )}
                {actionCard && (
                  <button
                    className="secondary tactic-button"
                    disabled={active.cash < actionCard.cost}
                    title={actionCard.text}
                    onClick={() => store.action(actionCard.id)}
                  >
                    <Sparkles /> {actionCard.name}
                  </button>
                )}
                <button
                  className="secondary"
                  onClick={() => act("end", store.end)}
                >
                  End turn <ChevronRight />
                </button>
              </div>
            </>
          )}
        </div>
        <button className="portfolio-button" onClick={() => setPortfolio(true)}>
          <Gauge />
          <span>
            <small>YOUR EMPIRE</small>
            <b>
              {money(
                netWorth(
                  game,
                  game.players.find((p) => !p.isAI)?.id ?? active.id,
                ),
              )}
            </b>
          </span>
        </button>
      </section>
      <section
        className={`property-drawer ${showPropertyDrawer ? "open" : ""}`}
        style={
          {
            "--accent": selectedDistrict.accent,
          } as React.CSSProperties
        }
      >
        <button
          className="drawer-close"
          aria-label="Close property details"
          onClick={() => store.selectBlock(null)}
        >
          <X />
        </button>
        {DISTRICT_ART[selectedDistrict.id] && (
          <div className="district-scene">
            <img
              src={DISTRICT_ART[selectedDistrict.id]}
              alt={`${selectedDistrict.name} district at night`}
              draggable={false}
            />
            <span>
              <small>NEW CARTHAGE // DISTRICT FEED</small>
              <b>{selectedDistrict.name}</b>
            </span>
          </div>
        )}
        <span className="eyebrow">
          {selectedDistrict.name} ·{" "}
          {boardBlock.landmark ? "LANDMARK PARCEL" : "COMMERCIAL BLOCK"}
        </span>
        <h2>{boardBlock.name}</h2>
        <p>{biz?.description ?? selectedDistrict.description}</p>
        <div className="property-stats">
          <span>
            <small>MARKET</small>
            <b>{money(boardBlock.price)}</b>
          </span>
          <span>
            <small>INCOME</small>
            <b>
              {owned
                ? money(blockIncome(game, boardBlock.id))
                : `${money(boardBlock.baseIncome)}+`}
            </b>
          </span>
          <span>
            <small>DEVELOPMENT</small>
            <b>{owned ? `${owned.level}/3` : `${boardBlock.slots} slots`}</b>
          </span>
        </div>
        {owner ? (
          <div className="owner-line">
            <i style={{ background: owner.color }}>{owner.symbol}</i>
            <span>
              <small>REGISTERED TO</small>
              <b>{owner.name}</b>
            </span>
            {biz && (
              <em>
                {biz.name} · LVL {owned!.level}
              </em>
            )}
          </div>
        ) : (
          <div className="available-line">UNCLAIMED · OPEN REGISTRY</div>
        )}
        {isMine && biz && (
          <div className="drawer-actions">
            <button
              onClick={() => store.upgrade(boardBlock.id)}
              disabled={owned!.level >= 3}
            >
              Upgrade
            </button>
            <button onClick={() => store.sell(boardBlock.id)}>Liquidate</button>
          </div>
        )}
        {owner?.isAI && !active.isAI && game.phase === "action" && (
          <div className="drawer-actions">
            <button onClick={() => setDealBlock(boardBlock.id)}>
              Open deal desk
            </button>
          </div>
        )}
      </section>
      {buildOpen && (
        <div className="modal-backdrop" onClick={() => setBuildOpen(false)}>
          <section
            className="business-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <header>
              <div>
                <span className="eyebrow">DEVELOPMENT PERMIT</span>
                <h2>What belongs on {boardBlock.name}?</h2>
                <p>
                  District-friendly businesses earn 18% more. Matching tags
                  create glowing synergies.
                </p>
              </div>
              <button onClick={() => setBuildOpen(false)}>
                <X />
              </button>
            </header>
            <div className="business-list">
              {compatible.map((b) => (
                <button
                  disabled={active.cash < b.price}
                  key={b.id}
                  onClick={() => {
                    playTone("build", settings.sfx);
                    store.build(boardBlock.id, b.id);
                    setBuildOpen(false);
                  }}
                >
                  <span className={`business-icon cat-${b.category}`}>
                    {b.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span>
                    <b>{b.name}</b>
                    <small>{b.description}</small>
                    <em>
                      {b.category} · {b.synergyTags.join(" + ")}
                    </em>
                  </span>
                  <span className="business-numbers">
                    <b>{money(b.price)}</b>
                    <small>+{money(b.income)}/turn</small>
                    {b.score > 0 && <i>FIT +18%</i>}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
      {portfolio && (
        <Portfolio
          game={game}
          onClose={() => setPortfolio(false)}
          onMortgage={store.mortgage}
          onRedeem={store.redeem}
          onRepay={store.repay}
        />
      )}
      {rivalId && (
        <RivalDossier
          game={game}
          rivalId={rivalId}
          onClose={() => setRivalId(null)}
          onTruce={() => store.truce(rivalId)}
        />
      )}{" "}
      {game.lastEvent &&
        game.logs[0]?.id !== eventSeen &&
        game.logs[0]?.kind === "event" && (
          <button
            className="event-toast"
            onClick={() => setEventSeen(game.logs[0]!.id)}
          >
            <Sparkles />
            <span>
              <small>CITY WIRE</small>
              <b>{game.lastEvent}</b>
            </span>
            <X />
          </button>
        )}
      <DebugPanel />
      {game.phase === "event" && (
        <CityEventModal game={game} onChoose={store.resolveEvent} />
      )}
      {game.phase === "auction" && (
        <AuctionModal game={game} onResolve={store.resolveAuction} />
      )}
      {dealBlock && (
        <DealDesk
          game={game}
          blockId={dealBlock}
          onClose={() => setDealBlock(null)}
          onOffer={(amount) => {
            store.offer(dealBlock, amount);
            setDealBlock(null);
          }}
        />
      )}
      {settings.hints && !game.players.every((player) => player.isAI) && (
        <OnboardingHint game={game} onDismiss={store.dismissTutorial} />
      )}
      {game.phase === "planning" && !active.isAI && (
        <EpochPlanning
          game={game}
          onCommit={store.planOperation}
          onSkip={store.skipEpoch}
        />
      )}
      {game.phase === "executing" && <EpochExecution game={game} />}
      {game.phase === "settlement" && (
        <EpochSettlement game={game} onClose={store.closeEpoch} />
      )}
    </main>
  );
}

function RivalDossier({
  game,
  rivalId,
  onClose,
  onTruce,
}: {
  game: NonNullable<ReturnType<typeof useAppStore.getState>["game"]>;
  rivalId: string;
  onClose: () => void;
  onTruce: () => void;
}) {
  const human = game.players.find((player) => !player.isAI) ?? currentPlayer(game);
  const rival = game.players.find((player) => player.id === rivalId);
  if (!rival) return null;
  const relation = relationScore(game, human.id, rival.id);
  const label = relationLabel(relation);
  const blocks = Object.values(game.owned).filter(
    (owned) => owned.ownerId === rival.id,
  );
  const doctrine = victoryDoctrineProgress(game, rival.id).sort(
    (a, b) => b.progress - a.progress,
  )[0];
  const intel = game.logs
    .filter((log) => log.text.includes(rival.name))
    .slice(0, 4);
  const canNegotiate =
    game.phase === "action" &&
    currentPlayer(game).id === human.id &&
    human.cash >= 60 &&
    (game.resources[human.id]?.influence ?? 0) >= 8 &&
    relation < 70;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="rival-dossier"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rival-dossier-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header style={{ "--player": rival.color } as React.CSSProperties}>
          <div className="rival-mark">{rival.symbol}</div>
          <div>
            <span className="eyebrow">RIVAL INTELLIGENCE / LIVE DOSSIER</span>
            <h2 id="rival-dossier-title">{rival.name}</h2>
            <p>{rival.identity}</p>
          </div>
          <button aria-label="Close rival dossier" onClick={onClose}>
            <X />
          </button>
        </header>
        <div className="rival-relation">
          <span className={relation >= 0 ? "positive" : "negative"}>
            {label}
          </span>
          <b>{relation > 0 ? `+${relation}` : relation}</b>
          <p>
            Every takeover, rejected deal, and accord changes how this network
            treats you—and who it targets next.
          </p>
        </div>
        <div className="rival-metrics">
          <span><small>EST. EMPIRE</small><b>{money(netWorth(game, rival.id))}</b></span>
          <span><small>LIQUIDITY</small><b>{money(rival.cash)}</b></span>
          <span><small>CONTROLLED BLOCKS</small><b>{blocks.length}</b></span>
        </div>
        {game.mode === "rise" && doctrine && (
          <div className="rival-doctrine">
            <span><small>LIKELY ENDGAME</small><b>{doctrine.label}</b></span>
            <strong>{Math.round(doctrine.progress)}%</strong>
            <i><u style={{ width: `${Math.min(100, doctrine.progress)}%` }} /></i>
          </div>
        )}
        <div className="rival-intel">
          <h3>Recent intelligence</h3>
          {intel.length ? intel.map((item) => (
            <p key={item.id}><small>T{item.turn.toString().padStart(2, "0")}</small>{item.text}</p>
          )) : <p className="empty">No public moves logged. The network is operating quietly.</p>}
        </div>
        <footer>
          <p><Handshake /><span><b>Broker a stand-down</b><small>¤60 + 8 influence · lowers heat · relation +28</small></span></p>
          <button className="primary" disabled={!canNegotiate} onClick={onTruce}>
            Offer stand-down
          </button>
        </footer>
      </section>
    </div>
  );
}

function Portfolio({
  game,
  onClose,
  onMortgage,
  onRedeem,
  onRepay,
}: {
  game: NonNullable<ReturnType<typeof useAppStore.getState>["game"]>;
  onClose: () => void;
  onMortgage: (id: string) => void;
  onRedeem: (id: string) => void;
  onRepay: (amount?: number) => void;
}) {
  const human = game.players.find((p) => !p.isAI) ?? currentPlayer(game);
  const blocks = Object.values(game.owned).filter(
    (o) => o.ownerId === human.id,
  );
  const income = blocks.reduce((s, o) => s + blockIncome(game, o.blockId), 0);
  const controls = Object.entries(districtCounts(game, human.id)).filter(
    ([, n]) => n >= 3,
  );
  const due = game.liabilities[human.id] ?? 0;
  const canManage =
    game.phase === "action" && currentPlayer(game).id === human.id;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="portfolio" onClick={(e) => e.stopPropagation()}>
        <header>
          <div>
            <span className="eyebrow">PRIVATE LEDGER</span>
            <h2>{human.name} / Empire</h2>
          </div>
          <button onClick={onClose}>
            <X />
          </button>
        </header>
        <div className="portfolio-hero">
          <span>
            <small>NET WORTH</small>
            <b>{money(netWorth(game, human.id))}</b>
          </span>
          <i style={{ background: human.color }}>{human.symbol}</i>
        </div>
        <div className="portfolio-grid">
          <span>
            <Banknote />
            <small>CASH</small>
            <b>{money(human.cash)}</b>
          </span>
          <span>
            <TrendingUp />
            <small>INCOME / TURN</small>
            <b>{money(income)}</b>
          </span>
          <span>
            <Landmark />
            <small>BLOCKS</small>
            <b>{blocks.length}</b>
          </span>
          <span>
            <CircleDollarSign />
            <small>DISTRICTS</small>
            <b>{controls.length}</b>
          </span>
        </div>
        <div className={`credit-ledger ${due ? "open" : ""}`}>
          <span>
            <small>PRIVATE CREDIT</small>
            <b>{due ? money(due) : "CLEAR"}</b>
            <em>
              {due
                ? "Liabilities reduce final empire value."
                : "No obligations on the books."}
            </em>
          </span>
          {due > 0 && (
            <div>
              <button
                disabled={!canManage || human.cash < 1}
                onClick={() => onRepay(Math.min(100, due))}
              >
                Pay {money(Math.min(100, due))}
              </button>
              <button
                disabled={!canManage || human.cash < due}
                onClick={() => onRepay()}
              >
                Clear balance
              </button>
            </div>
          )}
        </div>
        <h3>Registered assets</h3>
        <div className="asset-list managed">
          {blocks.length ? (
            blocks.map((o) => {
              const def = BLOCKS.find((b) => b.id === o.blockId)!;
              const biz = businessFor(o);
              const base = def.price + (biz?.price ?? 0) * o.level;
              const escrow = Math.round(base * (o.mortgaged ? 0.55 : 0.48));
              return (
                <div key={o.blockId} className={o.mortgaged ? "mortgaged" : ""}>
                  <i
                    style={{ background: districtForBlock(o.blockId).accent }}
                  />
                  <span>
                    <b>{def.name}</b>
                    <small>
                      {o.mortgaged
                        ? "IN ESCROW · INCOME SUSPENDED"
                        : (biz?.name ?? "Undeveloped parcel")}
                    </small>
                  </span>
                  <strong>
                    {money(blockIncome(game, o.blockId))}
                    <small>/ TURN</small>
                  </strong>
                  <button
                    disabled={
                      !canManage || (human.cash < escrow && !!o.mortgaged)
                    }
                    onClick={() =>
                      o.mortgaged ? onRedeem(o.blockId) : onMortgage(o.blockId)
                    }
                  >
                    {o.mortgaged
                      ? `Redeem ${money(escrow)}`
                      : `Escrow +${money(escrow)}`}
                  </button>
                </div>
              );
            })
          ) : (
            <p className="empty">No blocks yet. The city is waiting.</p>
          )}
        </div>
        {!canManage && (
          <p className="ledger-note">
            Financing decisions open during your strategy phase.
          </p>
        )}
      </section>
    </div>
  );
}
