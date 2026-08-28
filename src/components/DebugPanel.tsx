import { BLOCKS, BUSINESSES, EVENT_COPY } from '../game/content';
import { CITY_EVENTS } from '../game/events';
import { useAppStore } from '../store';

export function DebugPanel(){
 if(!import.meta.env.DEV||!new URLSearchParams(location.search).has('debug'))return null;
 const mutate=(fn:(game:NonNullable<ReturnType<typeof useAppStore.getState>['game']>)=>void)=>{const state=useAppStore.getState();if(!state.game)return;const game=structuredClone(state.game);fn(game);useAppStore.setState({game});};
 return <aside className="debug-panel"><b>STUDIO TOOLS</b><button onClick={()=>mutate(g=>{g.players[g.currentPlayerIndex]!.cash+=500})}>+ ¤500</button><button onClick={()=>mutate(g=>{g.maxTurns=g.turn+1})}>Final turn</button><button onClick={()=>mutate(g=>{BLOCKS.slice(0,16).forEach((block,i)=>{const player=g.players[i%g.players.length]!;g.owned[block.id]={blockId:block.id,ownerId:player.id,level:1+i%3,businessId:BUSINESSES[i%BUSINESSES.length]!.id}})})}>Develop city</button><button onClick={()=>mutate(g=>{const event=CITY_EVENTS[g.turn%CITY_EVENTS.length]!;g.pendingEventId=event.id;g.lastEvent=event.headline;g.phase='event'})}>City decision</button><button onClick={()=>mutate(g=>{const text=EVENT_COPY[g.turn%EVENT_COPY.length]!;g.lastEvent=text;g.logs.unshift({id:(g.logs[0]?.id??0)+1,turn:g.turn,kind:'event',text})})}>Ambient wire</button></aside>;
}
