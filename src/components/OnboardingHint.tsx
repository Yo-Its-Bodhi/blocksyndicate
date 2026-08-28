import { ArrowRight, Building2, MapPinned, Route, X } from 'lucide-react';
import type { GameState } from '../game/types';

const hints=[
 {icon:Route,label:'CITY MOVEMENT',title:'Choose where you land',text:'Your side mission is over; this is the board move. Reveal movement, then compare the exact free and Express destinations. Express normally costs ¤30 and goes two blocks farther.'},
 {icon:MapPinned,label:'EMPIRE VALUE',title:'This is how you win',text:'Cash + blocks + businesses − debt is your Empire Value. Finish the final round ranked #1. This block now counts toward that total.'},
 {icon:Building2,label:'STREET STRATEGY',title:'Grow the winning total',text:'Businesses add value and income. Match them to district tastes and shared tags; three titles also secure district control.'},
];
export function OnboardingHint({game,onDismiss}:{game:GameState;onDismiss:()=>void}){if(game.tutorialStep>=3)return null;const hint=hints[game.tutorialStep]!;const Icon=hint.icon;return <aside className="onboarding-hint" aria-live="polite"><header><span><Icon/></span><small>{hint.label} · {game.tutorialStep+1}/3</small><button aria-label="Dismiss tutorial" onClick={onDismiss}><X/></button></header><h3>{hint.title}</h3><p>{hint.text}</p><footer><i style={{width:`${(game.tutorialStep+1)/3*100}%`}}/><span>Guidance follows your decisions <ArrowRight/></span></footer></aside>}
