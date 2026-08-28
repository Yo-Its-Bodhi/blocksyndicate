import type { CityEventDefinition } from './types';

export const CITY_EVENTS: CityEventDefinition[] = [
 {id:'transit-vote',eyebrow:'CIVIC DECISION',headline:'The last train wants a new address.',story:'Transit commissioners are split between serving the crowded core and betting on the next district. Every owner in the room suddenly has a map.',choices:[
  {label:'Back the expansion',description:'Pay ¤45 and move the hot district to your current location.',effects:[{type:'cash',amount:-45,target:'current'},{type:'hot',districtId:'current'}]},
  {label:'Protect the core',description:'Keep your cash and trigger a citywide retail surge.',effects:[{type:'economy',economyId:'retail'}]},]},
 {id:'credit-window',eyebrow:'CAPITAL MARKETS',headline:'The banks have discovered optimism.',story:'A brief lending window opens across New Carthage. The terms are described as generous by the people collecting them.',choices:[
  {label:'Take the facility',description:'Receive ¤220 now and record ¤275 in liabilities.',effects:[{type:'debt',cash:220,debt:275}]},
  {label:'Stay liquid',description:'Reject the debt and collect Market Research.',effects:[{type:'action',actionId:'research'}]},]},
 {id:'night-permits',eyebrow:'CITY HALL',headline:'New Carthage legalizes being awake.',story:'Extended opening hours are approved after a four-hour public meeting that ended at 3 a.m.',choices:[
  {label:'Open all night',description:'Trigger an After-Dark Economy and receive a Street Campaign.',effects:[{type:'economy',economyId:'late'},{type:'action',actionId:'campaign'}]},
  {label:'Fund enforcement',description:'Pay ¤30 and collect an Inspector Visit tactic.',effects:[{type:'cash',amount:-30,target:'current'},{type:'action',actionId:'audit'}]},]},
 {id:'storm-front',eyebrow:'WEATHER DESK',headline:'A storm is coming. The invoices arrived first.',story:'Owners rush to secure awnings, rooftops and anything described as weather-resistant in a brochure.',choices:[
  {label:'Insure the portfolio',description:'Pay ¤20 per block you own and receive Deep Insurance.',effects:[{type:'tax-blocks',amount:20,target:'current'},{type:'action',actionId:'insurance'}]},
  {label:'Ride it out',description:'Keep your cash, but the city enters a short credit squeeze.',effects:[{type:'economy',economyId:'recession'}]},]},
 {id:'food-week',eyebrow:'CULTURE CALENDAR',headline:'The city is hungry and nobody booked enough tables.',story:'Restaurant Week has become Restaurant Month after the printer ordered too many banners.',choices:[
  {label:'Sponsor the festival',description:'Pay ¤40, trigger Festival Season and gain civic visibility.',effects:[{type:'cash',amount:-40,target:'current'},{type:'economy',economyId:'food'},{type:'action',actionId:'buzz'}]},
  {label:'Sell the foot traffic',description:'Collect ¤60 and make your current district hot.',effects:[{type:'cash',amount:60,target:'current'},{type:'hot',districtId:'current'}]},]},
 {id:'assessment',eyebrow:'LAND REGISTRY',headline:'The assessors have found everyone.',story:'New valuations arrive in thick envelopes. The city insists the timing is entirely unrelated to the budget shortfall.',choices:[
  {label:'Pay the assessment',description:'Every player pays ¤12 per owned block.',effects:[{type:'tax-blocks',amount:12,target:'all'}]},
  {label:'Commission a review',description:'Pay ¤35 and receive Property Revaluation.',effects:[{type:'cash',amount:-35,target:'current'},{type:'action',actionId:'revalue'}]},]},
 {id:'office-return',eyebrow:'BUSINESS WIRE',headline:'Middle management declares the city healed.',story:'Office towers fill with lanyards, catered sandwiches and conversations that could have been messages.',choices:[
  {label:'Welcome them back',description:'Trigger Return to Office and collect a Fast-Track Permit.',effects:[{type:'economy',economyId:'office'},{type:'action',actionId:'permit'}]},
  {label:'Bet on flexibility',description:'Make The Circuit hot and receive ¤35.',effects:[{type:'hot',districtId:'circuit'},{type:'cash',amount:35,target:'current'}]},]},
 {id:'harbor-convention',eyebrow:'ARRIVALS BOARD',headline:'Forty thousand delegates need coffee and a receipt.',story:'A major convention lands at North Harbor. Hotels discover dynamic pricing with touching speed.',choices:[
  {label:'Court the delegates',description:'Move heat to North Harbor and trigger a tourism surge.',effects:[{type:'hot',districtId:'harbor'},{type:'economy',economyId:'tourism'}]},
  {label:'Sell naming rights',description:'Collect ¤75 and receive Manufactured Buzz.',effects:[{type:'cash',amount:75,target:'current'},{type:'action',actionId:'buzz'}]},]},
 {id:'construction-strike',eyebrow:'DEVELOPMENT ALERT',headline:'The cranes stop. The bidding does not.',story:'A construction strike freezes the skyline while owners race to secure the remaining crews.',choices:[
  {label:'Settle early',description:'Pay ¤55 and receive a Development Grant.',effects:[{type:'cash',amount:-55,target:'current'},{type:'action',actionId:'grant'}]},
  {label:'Wait them out',description:'Keep cash as the city enters a credit squeeze.',effects:[{type:'economy',economyId:'recession'}]},]},
 {id:'public-art',eyebrow:'CULTURAL AFFAIRS',headline:'The sculpture is either brilliant or upside down.',story:'A mysterious installation appears overnight. Three districts claim it; none admit paying for it.',choices:[
  {label:'Claim the work',description:'Pay ¤30 and make your current district hot.',effects:[{type:'cash',amount:-30,target:'current'},{type:'hot',districtId:'current'}]},
  {label:'Auction the plaque',description:'Collect ¤45 and receive Civic PR.',effects:[{type:'cash',amount:45,target:'current'},{type:'action',actionId:'pr'}]},]},
 {id:'capital-rush',eyebrow:'MARKET OPEN',headline:'Institutional money wants a skyline.',story:'Funds arrive with mandates, models and a sudden enthusiasm for buildings they ignored last quarter.',choices:[
  {label:'Open the doors',description:'Trigger a Capital Rush. The richest player pays a ¤50 scrutiny levy.',effects:[{type:'economy',economyId:'corporate'},{type:'cash',amount:-50,target:'richest'}]},
  {label:'Keep it local',description:'Every player receives ¤25 in city dividends.',effects:[{type:'cash',amount:25,target:'all'}]},]},
 {id:'grid-failure',eyebrow:'INFRASTRUCTURE',headline:'Half the city goes dark. One block looks fantastic.',story:'A transformer failure divides New Carthage into candlelight, emergency generators and an extremely photogenic skyline.',choices:[
  {label:'Fund the repair',description:'Pay ¤50 and collect Deep Insurance plus Civic PR.',effects:[{type:'cash',amount:-50,target:'current'},{type:'action',actionId:'insurance'},{type:'action',actionId:'pr'}]},
  {label:'Trade the volatility',description:'Receive ¤70 but add ¤100 in liabilities.',effects:[{type:'debt',cash:70,debt:100}]},]},
];
