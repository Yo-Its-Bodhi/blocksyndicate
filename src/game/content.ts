import type { BlockDefinition, BusinessDefinition, District, EconomyState } from './types';

export const DISTRICTS: District[] = [
  { id:'foundry', name:'The Foundry', subtitle:'Industry / Makers', color:'#8e3c24', accent:'#ff7a45', affinity:['service','questionable'], baseMultiplier:.9, description:'Brick, steel and cheap square footage. Built for bold first moves.' },
  { id:'lantern', name:'Lantern Ward', subtitle:'Food / Night Market', color:'#a45121', accent:'#ffb25d', affinity:['food','retail'], baseMultiplier:1, description:'Crowded alleys and hungry foot traffic from dusk until dawn.' },
  { id:'meridian', name:'Meridian', subtitle:'Finance / Offices', color:'#66551d', accent:'#e2c35a', affinity:['corporate','service'], baseMultiplier:1.35, description:'Where glass towers, sharp suits and expensive mistakes live.' },
  { id:'velvet', name:'Velvet Mile', subtitle:'Culture / Nightlife', color:'#703849', accent:'#e777a1', affinity:['nightlife','culture'], baseMultiplier:1.15, description:'The city comes here to be seen, entertained and overcharged.' },
  { id:'harbor', name:'North Harbor', subtitle:'Tourism / Waterfront', color:'#24566a', accent:'#59c8e8', affinity:['food','culture'], baseMultiplier:1.2, description:'Promenades, visitors and some of the best views money can buy.' },
  { id:'junction', name:'Grand Junction', subtitle:'Transit / Retail', color:'#335746', accent:'#68ca91', affinity:['retail','food'], baseMultiplier:1, description:'Every commuter passes through. Most leave carrying something.' },
  { id:'heights', name:'Crown Heights', subtitle:'Luxury / Residential', color:'#4e416e', accent:'#a88be8', affinity:['retail','corporate'], baseMultiplier:1.3, description:'Quiet streets, old money and zero tolerance for discount signage.' },
  { id:'circuit', name:'The Circuit', subtitle:'Tech / Creative', color:'#2e506d', accent:'#6bacf2', affinity:['service','culture'], baseMultiplier:1.1, description:'Startups, studios and a permanent shortage of decent coffee.' },
];

const blockNames: Record<string, string[]> = {
  foundry:['Rivet Row','Kiln Works','Boiler Yard','Iron Exchange'],
  lantern:['Saffron Corner','Dumpling Lane','Lantern Gate','Pepper Arcade'],
  meridian:['Ledger Plaza','Bullion House','Index Square','Capital Steps'],
  velvet:['Marquee Row','Afterlight','Vesper Corner','Encore House'],
  harbor:['Pier Nine','Salt Market','Beacon Quay','Mariner Court'],
  junction:['Platform Hall','Crossing Market','Depot Row','Turnstile Square'],
  heights:['Gilded Crescent','Laurel House','Crown Terrace','Monument Park'],
  circuit:['Pixel Yard','Founders Lane','Signal House','Beta Square'],
};

export const BLOCKS: BlockDefinition[] = DISTRICTS.flatMap((district, districtIndex) =>
  blockNames[district.id].map((name, index) => {
    const landmark = index === 3;
    const base = 130 + districtIndex * 22 + index * 18;
    return { id:`${district.id}-${index}`, name, districtId:district.id, price: landmark ? base + 110 : base,
      baseIncome:Math.round(base*.11), prestige:districtIndex + index + 1, slots:landmark ? 3 : 2,
      landmark, landmarkName: landmark ? ['The Crucible','Lantern Pavilion','Apex Tower','The Grand Vesper','Beacon Hotel','Union Terminal','Crown Gallery','Signal Spire'][districtIndex] : undefined };
  })
);

const business = (id:string, name:string, category:BusinessDefinition['category'], price:number, income:number, affinities:string[], tags:string[], description:string, risk=0):BusinessDefinition =>
  ({id,name,category,price,income,affinities,synergyTags:tags,description,risk});

export const BUSINESSES: BusinessDefinition[] = [
  business('coffee','Cold Wallet Coffee','food',75,18,['junction','circuit','meridian'],['morning','office'],'Air-gapped beans. Extremely online clientele.'),
  business('bakery','Proof of Bake','food',65,16,['lantern','harbor'],['morning','tourism'],'Every batch reaches delicious consensus.'),
  business('tacos','Gas Fee Cantina','food',70,19,['lantern','velvet'],['late','nightlife'],'Cheap at noon. Unreasonably expensive after midnight.'),
  business('bistro','The Consensus Table','food',100,26,['harbor','heights'],['tourism','luxury'],'Nobody leaves until two-thirds approve dessert.'),
  business('ramen','Noodle Node','food',80,21,['lantern','circuit'],['late','culture'],'High-throughput broth with a persistent queue.'),
  business('market','Stable Mart','retail',80,18,['junction','foundry'],['essential','residential'],'Everything costs one. Management insists this is sustainable.'),
  business('boutique','Scarcity Protocol','retail',115,29,['heights','velvet'],['luxury','tourism'],'Artificial supply, authentically expensive.'),
  business('electronics','Hardware Wallet','retail',125,31,['circuit','junction'],['tech','office'],'The cable is separate. So is the recovery phrase.'),
  business('records','Immutable Records','retail',75,17,['velvet','circuit'],['culture','nightlife'],'The catalogue cannot be edited, even when it should be.'),
  business('furniture','Block & Mortar','retail',130,32,['heights','foundry'],['luxury','development'],'Physical furniture for a profoundly digital balance sheet.'),
  business('club','The Dark Pool','nightlife',150,43,['velvet','lantern'],['nightlife','late'],'The volume is private. The queue is very public.' ,2),
  business('cinema','Genesis Cinema','culture',145,36,['velvet','harbor'],['culture','tourism'],'Every franchise claims this was the first block.'),
  business('arcade','Proof of Play','nightlife',95,24,['junction','circuit'],['culture','late'],'Skill verified. Impulse control remains off-chain.'),
  business('venue','Consensus Hall','culture',135,35,['velvet','foundry'],['culture','nightlife'],'Nothing starts until enough strangers agree.'),
  business('gallery','Mint House Gallery','culture',115,27,['heights','circuit'],['culture','luxury'],'The wall is blank. The ownership history is immaculate.'),
  business('gym','Stake House','service',105,25,['junction','heights'],['wellness','residential'],'Lock effort now. Maybe receive gains later.'),
  business('barber','Fork & Fade','service',70,17,['foundry','meridian'],['office','residential'],'A clean split with no backwards compatibility.'),
  business('cowork','Node Commons','service',120,31,['circuit','meridian'],['office','tech'],'Private validators in an aggressively collaborative room.'),
  business('laundry','Mixer Laundrette','service',65,15,['foundry','junction'],['essential','residential'],'Socks enter. Provenance becomes difficult.',2),
  business('clinic','Recovery Phrase Clinic','service',120,28,['heights','junction'],['wellness','office'],'Nobody remembers all twelve words under pressure.'),
  business('pawn','Flash Liquidity','questionable',85,24,['foundry','lantern'],['late','essential'],'Capital arrives quickly and asks uncomfortable questions.',2),
  business('storage','Cold Storage 14','questionable',90,26,['foundry','harbor'],['logistics','questionable'],'Offline, insured, and absolutely not available for inspection.',3),
  business('consultancy','Oracle Advisory','questionable',110,34,['meridian','circuit'],['office','questionable'],'Supplies the truth at the price the client requested.',3),
  business('billboard','Signal Market','questionable',95,23,['junction','velvet'],['tourism','office'],'Owns the narrative before anybody checks the ledger.',1),
  business('hotel','Validator Hotel','corporate',190,50,['harbor','meridian'],['tourism','luxury'],'Uptime, room service, and institutional rates.'),
  business('bank','Civic Stable','corporate',210,53,['meridian','heights'],['office','finance'],'Tasteful stone. Public reserves. Private assumptions.'),
  business('hq','Protocol House','corporate',200,48,['circuit','meridian'],['office','tech'],'Governance upstairs. Controlled chaos everywhere else.'),
  business('tower','Exchange Spire','corporate',240,62,['meridian','heights'],['office','development'],'Thirty floors of listings, custody, and plausible deniability.'),
  business('spa','Quiet Ledger','service',125,30,['heights','harbor'],['wellness','luxury'],'Premium silence billed across several entities.'),
  business('rooftop','Above Market','nightlife',155,42,['harbor','meridian'],['nightlife','luxury'],'The view does most of the work.'),
];

export const ECONOMIES: EconomyState[] = [
  {id:'steady',name:'Accumulation',description:'Capital is quiet. Networks are positioning.',multiplier:1,turnsRemaining:4},
  {id:'tourism',name:'Creator Mint',description:'Culture, speculation, and new money share one queue.',category:'culture',multiplier:1.35,turnsRemaining:4},
  {id:'late',name:'Night Liquidity',description:'Private desks are clearing volume after dark.',category:'nightlife',multiplier:1.4,turnsRemaining:4},
  {id:'office',name:'Institutional Inflow',description:'Professional capital wants infrastructure and receipts.',category:'service',multiplier:1.3,turnsRemaining:4},
  {id:'retail',name:'Retail Rally',description:'Every conversation suddenly contains a price target.',category:'retail',multiplier:1.3,turnsRemaining:4},
  {id:'recession',name:'Credit Freeze',description:'Liquidity is leaving faster than explanations arrive.',multiplier:.82,turnsRemaining:4},
  {id:'food',name:'Utility Season',description:'The city briefly rewards things people actually use.',category:'food',multiplier:1.35,turnsRemaining:4},
  {id:'corporate',name:'Capital Rotation',description:'Institutions are acquiring anything that looks durable.',category:'corporate',multiplier:1.32,turnsRemaining:4},
];

export const EVENT_COPY = [
  'A critic with 4.7 million followers ordered the cheapest thing on the menu.',
  'Roadworks begin. Naturally, nobody knows when they will finish.',
  'A major convention arrives. Every hotel suddenly remembers capitalism.',
  'The Financial District discovers cold brew. Productivity claims remain unverified.',
  'A tiny shop becomes a cult destination after appearing in the background of a music video.',
  'Transit workers unveil a timetable described as “more of an aspiration.”',
  'A waterfront fog rolls in. The views disappear; the prices do not.',
  'The city approves night trading. Accountants quietly cancel dinner.',
  'A celebrity opening draws a crowd, three food trucks and one zoning complaint.',
  'Office landlords add plants and use the phrase “human-centered.” Rents rise.',
  'A heatwave sends the city indoors and ice-machine futures soaring.',
  'A suspiciously specific tax incentive causes a construction boom.',
  'The mayor cuts a ribbon at a building that opened six months ago.',
  'A film festival turns every spare room into a luxury accommodation.',
  'A delivery-app outage briefly reminds citizens that streets exist.',
  'The local paper publishes its annual “Thirty Under Foreclosure” list.',
  'A landmark wins an architecture prize. Nobody can find the entrance.',
  'Construction crews uncover historic bricks. Development pauses for tasteful photos.',
  'A power cut creates one very exclusive candlelit dinner service.',
  'The city marathon blocks traffic and creates record pastry demand.',
  'A viral wellness trend makes stairs financially relevant.',
  'A consultancy declares the neighbourhood “post-retail.” Retail has questions.',
  'An underground venue becomes extremely above ground after one good review.',
  'Insurance premiums rise after a flock of geese claims the central park.',
  'A new express line makes yesterday’s cheap district today’s bidding war.',
  'The local team reaches the final. Productivity falls; bar revenue does not.',
  'A zoning error briefly classifies three offices as ornamental fountains.',
  'The city launches free public Wi-Fi. It works on one bench.',
  'A luxury tower opens with a waiting list and no completed elevator.',
  'A famous chef opens nearby, then immediately calls it a “residency.”',
  'An art installation is mistaken for roadwork. Both receive funding.',
  'The harbour market adds live music and accidentally creates a destination.',
  'A finance podcast names the city “undervalued.” It is corrected by lunchtime.',
  'A weekend street closure lets small businesses breathe and taxis complain.',
  'A shortage of decent meeting rooms produces a co-working gold rush.',
  'A rooftop party generates equal amounts of revenue and neighbour testimony.',
  'A civic beautification grant funds seventeen extremely confident benches.',
  'A weather app predicts sunshine. Investors price it in.',
  'The city’s oldest bakery sells out after refusing to create an online account.',
  'A pop-up stays for four years and is finally required to admit it is a shop.',
  'A corporate retreat fills every venue with lanyards and strategic alignment.',
  'Parking fees double. Pedestrian businesses call it visionary.',
  'The last affordable studio is converted into a concept about affordability.',
  'An influencer calls the district “authentic.” Authenticity prices immediately rise.',
  'A minor scandal sends lawyers, cafés and printers into a coordinated boom.',
  'A sudden storm clears the streets and tests every roof warranty in town.',
  'The night market extends its hours into what experts identify as morning.',
  'A forgotten arcade cabinet sells for more than the building around it.',
];

export const ACTIONS = [
  {id:'research',name:'Market Research',text:'Reveal the next market cycle.',cost:20},
  {id:'permit',name:'Fast-Track Permit',text:'Build this turn for 25% less.',cost:30},
  {id:'campaign',name:'Street Campaign',text:'Boost one business income this round.',cost:35},
  {id:'insurance',name:'Deep Insurance',text:'Ignore the next negative event.',cost:25},
  {id:'revalue',name:'Property Revaluation',text:'Increase one block value.',cost:40},
  {id:'grant',name:'Development Grant',text:'Upgrade a business at half price.',cost:45},
  {id:'shortcut',name:'Transit Shortcut',text:'Move to the next unowned block.',cost:30},
  {id:'offer',name:'Hostile Offer',text:'Force a rival to consider your premium bid.',cost:50},
  {id:'freeze',name:'Rent Freeze',text:'Protect cash from one rent payment.',cost:25},
  {id:'renovate',name:'Night Renovation',text:'Upgrade without ending the turn.',cost:35},
  {id:'buzz',name:'Manufactured Buzz',text:'Make your district hot for one round.',cost:30},
  {id:'audit',name:'Selective Audit',text:'Reduce a rival business level temporarily.',cost:40},
  {id:'option',name:'Quiet Option',text:'Reserve an unowned block until next turn.',cost:20},
  {id:'loan',name:'Bridge Loan',text:'Receive cash now, repay with interest.',cost:0},
  {id:'pop-up',name:'Pop-Up License',text:'Install a temporary income source.',cost:25},
  {id:'rezoning',name:'Creative Rezoning',text:'Treat a business as district-affine.',cost:45},
  {id:'scout',name:'Foot-Traffic Scout',text:'Improve the next movement roll.',cost:20},
  {id:'pr',name:'Civic PR',text:'Prevent a hostile action.',cost:30},
  {id:'auction',name:'Auction Whisper',text:'Gain an edge in the next declined sale.',cost:25},
  {id:'sponsor',name:'District Sponsor',text:'Count one extra block toward control.',cost:50},
];

export const IDENTITIES = [
  {id:'ccc',name:'Crazy Chicken Clan',shortName:'CCC',role:'Mental & Unpredictable',symbol:'CC',color:'#f2b544',avatar:'/factions/ccc.webp',action:'buzz',edge:'Chaos Dividend',passive:'Failed operations recover ¤35, but add 5 Heat.',aiStyle:'wildcard'},
  {id:'blue',name:'The Blue Clan',shortName:'BLUE',role:'Kensei & Rakun · Formidable Samurai',symbol:'青',color:'#3988dd',avatar:'/factions/blue.webp',action:'audit',edge:'Bushido Discipline',passive:'Every operation receives +6% success chance.',aiStyle:'discipline'},
  {id:'dogwifsuit',name:'dogwifsuit',shortName:'DWS',role:'Business by Day · Ghost Rider by Night',symbol:'DW',color:'#d8c6a3',avatar:'/factions/dogwifsuit.webp',action:'offer',edge:'Night Rider',passive:'Express routes cost only ¤15.',aiStyle:'phantom'},
  {id:'red',name:'The Red Clan',shortName:'RED',role:'Sensei Degen & the C-Woks',symbol:'赤',color:'#e34f45',avatar:'/factions/red.webp',action:'sponsor',edge:'Red Tide',passive:'Successful operations gain +3 extra district reach.',aiStyle:'raider'},
  {id:'bpl',name:'The BPL',shortName:'BPL',role:'The Need-to-Know Company',symbol:'BPL',color:'#9a73dc',avatar:'/factions/bpl.webp',action:'option',edge:'Inside Information',passive:'Deals need 8% less leverage; counter-intel yields extra trust and influence.',aiStyle:'spymaster'},
  {id:'hodljeets',name:'HODLJeets',shortName:'HJ',role:'Nothing Better to Do Than Burn Capital',symbol:'HJ',color:'#e9679b',avatar:'/factions/hodljeets.webp',action:'auction',edge:'No Brakes',passive:'Shadow listings gain ¤25 at −22% success and +8 Heat.',aiStyle:'degen'},
  {id:'shidoshi',name:'Shidoshi Ninjas',shortName:'SHI',role:'Silent Hands of the Chain',symbol:'忍',color:'#52bd8b',avatar:'/factions/shidoshi.webp',action:'shortcut',edge:'Silent Ledger',passive:'Positive Heat from operations is reduced by half.',aiStyle:'shadow'},
  {id:'gogs',name:'The GOGs',shortName:'GOG',role:'Grumpy Old Guard · Experience Before Technology',symbol:'GOG',color:'#d08250',avatar:'/factions/gogs.webp',action:'revalue',edge:'Proven Business',passive:'Established fronts produce 18% more income.',aiStyle:'veteran'},
];

export const AI_STYLES = [
  {id:'wildcard',name:'Unpredictable',description:'Turns disorder into sudden momentum.'},
  {id:'discipline',name:'Disciplined',description:'Builds patiently, then controls whole districts.'},
  {id:'phantom',name:'The Phantom',description:'Protects capital until a precise night strike.'},
  {id:'raider',name:'The Raider',description:'Pushes income, pressure, and public control.'},
  {id:'spymaster',name:'Need to Know',description:'Wins through intelligence and selective disclosure.'},
  {id:'degen',name:'No Brakes',description:'Burns reserves for explosive upside.'},
  {id:'shadow',name:'Silent Network',description:'Moves unseen and exploits exposed rivals.'},
  {id:'veteran',name:'Old Guard',description:'Values proven assets over fashionable technology.'},
];
