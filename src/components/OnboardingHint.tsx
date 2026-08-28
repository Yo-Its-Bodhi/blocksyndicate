import { ArrowRight, Building2, MapPinned, Route, X } from 'lucide-react';
import type { GameState } from '../game/types';

const hints=[
 {icon:Route,label:'FIRST SIGNATURE',title:'Choose the route',text:'Draw the line, then compare destinations. Street is free; Express normally costs ¤30 and reaches two blocks farther. Faction edges can change the fare.'},
 {icon:MapPinned,label:'LAND REGISTRY',title:'Land is only leverage',text:'You own your first title. The block earns rent, but its real value begins when a business opens.'},
 {icon:Building2,label:'STREET STRATEGY',title:'Build a combination',text:'Match businesses to district tastes and shared tags. Three titles also secure district control.'},
];
export function OnboardingHint({game,onDismiss}:{game:GameState;onDismiss:()=>void}){if(game.tutorialStep>=3)return null;const hint=hints[game.tutorialStep]!;const Icon=hint.icon;return <aside className="onboarding-hint" aria-live="polite"><header><span><Icon/></span><small>{hint.label} · {game.tutorialStep+1}/3</small><button aria-label="Dismiss tutorial" onClick={onDismiss}><X/></button></header><h3>{hint.title}</h3><p>{hint.text}</p><footer><i style={{width:`${(game.tutorialStep+1)/3*100}%`}}/><span>Guidance follows your decisions <ArrowRight/></span></footer></aside>}
