import { ArrowRight, Building2, MapPinned, Route, X } from 'lucide-react';
import type { GameState } from '../game/types';

const hints=[
 {icon:Route,label:'CITY MOVEMENT',title:'Choose where you land',text:'Your side mission is over; this is the board move. Reveal movement, then compare the exact free and Express destinations. Express normally costs ¤30 and goes two blocks farther.'},
 {icon:MapPinned,label:'LAND REGISTRY',title:'Land is only leverage',text:'You own your first title. The block earns rent, but its real value begins when a business opens.'},
 {icon:Building2,label:'STREET STRATEGY',title:'Build a combination',text:'Match businesses to district tastes and shared tags. Three titles also secure district control.'},
];
export function OnboardingHint({game,onDismiss}:{game:GameState;onDismiss:()=>void}){if(game.tutorialStep>=3)return null;const hint=hints[game.tutorialStep]!;const Icon=hint.icon;return <aside className="onboarding-hint" aria-live="polite"><header><span><Icon/></span><small>{hint.label} · {game.tutorialStep+1}/3</small><button aria-label="Dismiss tutorial" onClick={onDismiss}><X/></button></header><h3>{hint.title}</h3><p>{hint.text}</p><footer><i style={{width:`${(game.tutorialStep+1)/3*100}%`}}/><span>Guidance follows your decisions <ArrowRight/></span></footer></aside>}
