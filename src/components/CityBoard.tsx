import { useState } from "react";
import { LocateFixed, ZoomIn, ZoomOut } from "lucide-react";
import { BLOCKS, DISTRICTS } from "../game/content";
import {
  blockHasSynergy,
  blockIncome,
  businessFor,
  controlledDistricts,
} from "../game/engine";
import type { GameState } from "../game/types";

export function CityBoard({ game, onSelect }: { game: GameState; onSelect: (id: string) => void }) {
  const current = game.players[game.currentPlayerIndex]!;
  const principal = game.players.find((player) => !player.isAI) ?? current;
  const resources = game.resources[principal.id];
  const time = ["dawn", "day", "dusk", "night"][game.round % 4];
  const developed = Object.values(game.owned).filter((owned) => owned.businessId).length;
  const density = developed > 17 ? "dense" : developed > 8 ? "active" : "quiet";
  const [zoom, setZoom] = useState(1);

  return <div className="board-viewport" aria-label="New Carthage city board">
    <div className="city-camera-controls">
      <button aria-label="Zoom city out" onClick={() => setZoom((value) => Math.max(.8, value - .1))}><ZoomOut /></button>
      <button aria-label="Reset city zoom" onClick={() => setZoom(1)}><LocateFixed /><span>{Math.round(zoom * 100)}%</span></button>
      <button aria-label="Zoom city in" onClick={() => setZoom((value) => Math.min(1.3, value + .1))}><ZoomIn /></button>
    </div>
    <div className={`city-board time-${time} market-${game.economy.id} city-${density} ${resources?.heat >= 65 ? "heat-lockdown" : ""}`} style={{ "--board-zoom": zoom } as React.CSSProperties}>
      <div className="city-sky"><span className="moon" /><i /><i /><i /><b>NEW CARTHAGE · {time?.toUpperCase()}</b></div>
      <div className="city-state-strip" aria-label="City operating picture">
        <span><i /> LIVE REGISTRY</span><b>{game.economy.name}</b><em>HEAT {resources?.heat ?? 0}</em><small>{developed}/30 FRONTS ONLINE</small>
      </div>
      <div className="city-surveillance" aria-hidden="true"><i /><i /><span>NC//EYES</span></div>
      <svg className="registry-route" viewBox="0 0 1000 650" preserveAspectRatio="none" aria-hidden="true"><path d="M68 100 H930 V288 H68 V550 H930" /><path className="route-glow" d="M68 100 H930 V288 H68 V550 H930" /></svg>
      <div className="board-atmosphere"><i /><i /><i /><span className="cloud cloud--one" /><span className="cloud cloud--two" /></div>
      <div className="central-park"><b>NEW<br />CARTHAGE</b><span>CITY REGISTRY</span><div className="park-tree t1" /><div className="park-tree t2" /><div className="park-tree t3" /><div className="park-fountain" /></div>
      <div className="avenue avenue--h" /><div className="avenue avenue--v" />
      <div className="traffic traffic--one">▰</div><div className="traffic traffic--two">▰</div>
      <div className="transit-train"><i /><i /><i /><span>NC METRO</span></div><div className="street-life"><i /><i /><i /><i /><i /><i /></div>

      {DISTRICTS.map((district, districtIndex) => {
        const blocks = BLOCKS.filter((block) => block.districtId === district.id);
        const controller = game.players.find((player) => controlledDistricts(game, player.id).includes(district.id));
        const reachOrder = [...game.players].sort((a, b) => (game.districtReach?.[b.id]?.[district.id] ?? 0) - (game.districtReach?.[a.id]?.[district.id] ?? 0));
        const reachLeader = reachOrder[0];
        const reach = reachLeader ? (game.districtReach?.[reachLeader.id]?.[district.id] ?? 0) : 0;
        const runnerUp = reachOrder[1] ? (game.districtReach?.[reachOrder[1].id]?.[district.id] ?? 0) : 0;
        const contested = reach > 0 && reach - runnerUp <= 4;
        return <section className={`district district--${districtIndex} ${game.hotDistrictId === district.id ? "district--hot" : ""} ${contested ? "district--contested" : ""}`} style={{ "--district": district.color, "--accent": district.accent, "--control": controller?.color ?? reachLeader?.color ?? district.accent } as React.CSSProperties} key={district.id}>
          <header><div><b>{district.name}</b><small>{district.subtitle}</small></div>{game.hotDistrictId === district.id && <span>HOT</span>}{contested && <span className="contested">CONTESTED</span>}{controller ? <em style={{ color: controller.color }}>{controller.symbol} CONTROL</em> : reach > 0 ? <em style={{ color: reachLeader!.color }}>{reachLeader!.symbol} NETWORK {reach}</em> : null}</header>
          <div className="district-props" aria-hidden="true"><i /><i /><i /><span>{district.name}</span></div>
          <div className="block-grid">{blocks.map((block) => {
            const owned = game.owned[block.id];
            const owner = game.players.find((player) => player.id === owned?.ownerId);
            const business = businessFor(owned);
            const playersHere = game.players.filter((player) => !player.bankrupt && BLOCKS[player.position]?.id === block.id);
            const selected = game.selectedBlockId === block.id;
            const synergy = blockHasSynergy(game, block.id);
            return <button data-block-id={block.id} aria-label={`${block.name}${owner ? `, owned by ${owner.name}` : ", unowned"}`} onClick={() => onSelect(block.id)} className={`city-block ${owned ? "owned" : ""} ${selected ? "selected" : ""} level-${owned?.level ?? 0} ${block.landmark ? "landmark" : ""} ${business ? `cat-${business.category}` : ""} ${synergy ? "has-synergy" : ""}`} style={{ "--owner": owner?.color ?? district.accent } as React.CSSProperties} key={block.id}>
              <span className="block-ground" /><span className="building"><i /><i /><i /><i /><span className="roof">{owned?.level === 3 ? "★" : ""}</span>{business && <span className="business-sign">{business.name.split(" ").map((word) => word[0]).join("").slice(0, 3)}</span>}<span className="awning" /><span className="rooftop-unit" /></span>
              {block.landmark && <span className="landmark-spire" />}{business && <span className="business-life"><i /><i /><i /></span>}{synergy && <span className="synergy-beacon">COMBO</span>}
              <span className="property-label"><b>{block.name}</b><small>{business?.name ?? (owned ? "Development ready" : `¤${block.price}`)}</small></span>
              {owned && <span className="owner-pin" style={{ background: owner!.color }}>{owner!.symbol}</span>}{business && <span className="income-tag">+{blockIncome(game, block.id)}</span>}
              <span className="pieces">{playersHere.map((player) => <i key={player.id} className={player.id === current.id && game.phase === "moving" ? "piece moving" : "piece"} style={{ "--piece": player.color } as React.CSSProperties}>{player.symbol}</i>)}</span>
            </button>;
          })}</div>
        </section>;
      })}
    </div>
  </div>;
}
