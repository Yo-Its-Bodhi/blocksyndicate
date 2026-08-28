import { ArrowRight, Building2, Landmark, Newspaper, Radio, Scale } from 'lucide-react';
import { CITY_EVENTS } from '../game/events';
import type { GameState } from '../game/types';

export function CityEventModal({game,onChoose}:{game:GameState;onChoose:(choice:0|1)=>void}){
 const event=CITY_EVENTS.find(item=>item.id===game.pendingEventId);if(!event)return null;
 return <div className="event-stage" role="dialog" aria-modal="true" aria-labelledby="city-decision-title">
   <div className="event-stage__city" aria-hidden="true"><i/><i/><i/><span>NC</span></div>
   <section className="event-decision">
    <header><span className="event-seal"><Newspaper/></span><div><small>{event.eyebrow} · ROUND {game.round}</small><b>THE NEW CARTHAGE LEDGER</b></div><Radio/></header>
    <div className="event-decision__story"><span className="eyebrow">CITY DECISION</span><h2 id="city-decision-title">{event.headline}</h2><p>{event.story}</p><div className="event-context"><span><Landmark/><small>ACTIVE MARKET</small><b>{game.economy.name}</b></span><span><Building2/><small>HOT DISTRICT</small><b>{game.hotDistrictId.replace('-',' ')}</b></span></div></div>
    <div className="event-choices">{event.choices.map((choice,index)=><button key={choice.label} onClick={()=>onChoose(index as 0|1)}><span>OPTION {index+1}</span><Scale/><b>{choice.label}</b><p>{choice.description}</p><em>Commit decision <ArrowRight/></em></button>)}</div>
    <footer>This decision becomes part of the permanent city record.</footer>
   </section>
 </div>
}
