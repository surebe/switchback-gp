// SWITCHBACK GP data: 24 tracks x 36 loadouts x 8 weathers = 6,912 race
// configurations, 48 karts, 36 items, 40 segment layouts, 123 named corners,
// 36 race-fault decision cards, 12 cups. Every list is real selectable data:
// the atlas reseeds segments, items, rivals and weather from the choice.
export const CUPS = ['Carousel Cup','Switchback Cup','Hairpin Cup','Carousel Crown','Rewire Trophy','Flip Circuit Cup','Backwards Cup','Gantry Cup','Carousel Masters','Reversal Cup','Loop-the-Loop Cup','Final Flip Cup'];
const TRACK_NAMES = [
 ['Carousel Coast','sunset coast, the home of the flipping segment'],
 ['Rewire Ridge','ridge road that folds over itself'],
 ['Hairpin Harbor','dockside switchbacks over the water'],
 ['Backwards Boulevard','city boulevard run in reverse'],
 ['Gantry Gardens','garden circuit under twelve gantries'],
 ['Flip-Flop Falls','waterfall road, segments somersault'],
 ['Mirror Mesa','desert mesa, mirrored every lap'],
 ['Turntable Town','the whole town square rotates'],
 ['Reverse Rapids','river road against the current'],
 ['Carousel Canyon','canyon carousel, dust and echoes'],
 ['Switchyard Sprint','rail yard crossings and turntables'],
 ['Uphill Downhill','what climbed now descends'],
 ['Roundabout Reef','reef causeway roundabouts'],
 ['Pivot Peak','summit pivot, thin air, thick drama'],
 ['Rewind Ruins','ruins that rewind their own roads'],
 ['Carousel Cove','cove circuit, tide flips the causeway'],
 ['Wrong-Way Woods','forest road that changes its mind'],
 ['Turnaround Terrace','terraced hillside reversals'],
 ['Flipbook Fields','farmland pages flipping in wind'],
 ['Counterclockwise Cay','island ring run both ways at once'],
 ['Carousel Cathedral','cloister circuit, bells mark flips'],
 ['Reversal Reservoir','dam road, water on both sides'],
 ['Switchback Summit','the summit switchbacks themselves'],
 ['Final Carousel','every segment can flip, none warned'],
];
const SKIES = [['#2b1055','#7597de','#ff9a5a'],['#0f2027','#2c5364','#f6d365'],['#134e5e','#71b280','#ffe29f'],['#3a1c71','#d76d77','#ffaf7b'],['#16222a','#3a6073','#f2994a'],['#232526','#414345','#f9d976'],['#42275a','#734b6d','#ffb88c'],['#000428','#004e92','#7fdbff']];
export const TRACKS = TRACK_NAMES.map(([name, blurb], i) => ({
  id: i, name, blurb, cup: CUPS[i % 12], seed: 1000 + i * 137,
  sky: SKIES[i % 8], ground: ['#2e7d4f','#8a6d3b','#3f7f6a','#6a5acd','#97704a','#4a7c59'][i % 6],
  road: ['#3c3f4a','#44404a','#39424e','#4a3f3c'][i % 4],
  corners: 4 + (i % 4), laps: 3,
}));
const DRIVERS = ['Pia Pivot','Rex Reversal','Mina Mirror','Koko Carousel','Tara Turntable','Bram Backwards','Suki Switch','Odo Opposite','Lena Loop','Femi Flip','Gus Gantry','Runa Rewind'];
const CHASSIS = ['Carousel Kart','Switchback Special','Hairpin Hopper','Rewire Rocket','Pivot Pup','Turntable Turbo'];
const PAINTS = ['#e63946','#f4a261','#2a9d8f','#4361ee','#9b5de5','#f15bb5','#00bbf9','#fee440','#06d6a0','#ef476f','#118ab2','#ffd166'];
export const LOADOUTS = [];
for (let c = 0; c < 6; c++) for (let d = 0; d < 6; d++) {
  const i = c * 6 + d;
  LOADOUTS.push({ id: i, name: `${CHASSIS[c]} · ${DRIVERS[(i * 5) % 12]}`, driver: DRIVERS[(i * 5) % 12],
    chassis: CHASSIS[c], color: PAINTS[i % 12], accent: PAINTS[(i + 5) % 12],
    speed: 6 + ((i * 7) % 5), accel: 6 + ((i * 3) % 5), grip: 6 + ((i * 11) % 5), weight: 5 + ((i * 13) % 6) });
}
export const WEATHERS = [
 ['Golden Hour','long shadows, warm tyres',0],['Clear Noon','maximum grip, no excuses',0],
 ['Sea Breeze','crosswinds on the causeway',1],['Light Rain','slick paint, brave braking',2],
 ['Dust Devils','dust walls hide the apex',1],['Night Floodlights','gantry lights, glowing edges',0],
 ['Morning Mist','corners arrive late',2],['Storm Front','rain, wind, and flipped segments',3],
].map(([name, blurb, gripLoss], i) => ({ id: i, name, blurb, gripLoss }));
export const KARTS = [];
for (let i = 0; i < 48; i++) KARTS.push({ id: i, driver: DRIVERS[i % 12] + (i >= 12 ? ' ' + ['Jr','II','III','IV'][Math.floor(i / 12) - 1] : ''),
  chassis: CHASSIS[i % 6], color: PAINTS[(i * 7) % 12], accent: PAINTS[(i * 7 + 4) % 12],
  skill: 0.82 + ((i * 29) % 20) / 100 });
const ITEM_DEFS = [
 ['Turbo Pepper','boost'],['Golden Mushroom','boost'],['Rocket Soda','boost'],['Tailwind Kite','boost'],
 ['Bubble Shield','shield'],['Mirror Plating','shield'],['Umbrella Guard','shield'],['Magnet Horseshoe','pull'],
 ['Banana Peel','trap'],['Oil Slick Tin','trap'],['Confetti Bomb','trap'],['Soap Bubble Field','trap'],
 ['Homing Boomerang','hit'],['Paper Plane Missile','hit'],['Water Balloon','hit'],['Rubber Duck Barrage','hit'],
 ['Segment Wrench','flip'],['Reverse Gear','flip'],['Carousel Crank','flip'],['Mirror Switch','flip'],
 ['Tyre Warmers','grip'],['Rain Chains','grip'],['Drift Wax','grip'],['Anchor Brake','grip'],
 ['Coin Magnet','coins'],['Trophy Bell','coins'],['Lucky Sprocket','coins'],['Grid Token','coins'],
 ['Pit Crew Whistle','repair'],['Spare Wheel','repair'],['Coolant Flask','repair'],['Bandage Wrap','repair'],
 ['Photo Finish Lens','info'],['Corner Whisperer','info'],['Weather Vane','info'],['Rival Radar','info'],
];
export const ITEMS = ITEM_DEFS.map(([name, kind], i) => ({ id: i, name, kind,
  blurb: { boost:'burst of speed, flames read at a glance', shield:'blocks one hit, pops with a ring',
    trap:'dropped behind, spins a rival exactly once', hit:'homes to the kart ahead, one clean spin',
    flip:'flips the next segment your way', grip:'tyres bite through weather and paint',
    coins:'pulls coins and grid tokens in', repair:'fixes a spin, back to full pace',
    info:'reveals the next flip before the gantry', pull:'tows you toward the kart ahead' }[kind] }));
const SEG_KINDS = ['Hairpin','Sweeper','Chicane','Corkscrew','Banked Bowl','Causeway','Tunnel Mouth','Bridge Span','Roundabout','Terrace Climb'];
export const SEGMENTS = [];
for (let i = 0; i < 40; i++) SEGMENTS.push({ id: i, name: `${SEG_KINDS[i % 10]} ${['Alpha','Beta','Gamma','Delta'][Math.floor(i / 10)]}`,
  kind: SEG_KINDS[i % 10], curve: ((i * 37) % 9) - 4, hill: ((i * 23) % 7) - 3, flippable: i % 3 !== 2 });
const CORNER_A = ['Carousel','Mirror','Pivot','Rewind','Gantry','Switchback','Turntable','Backwards','Hairpin','Reversal','Loop','Flip'];
const CORNER_B = ['Bend','Elbow','Kink','Sweep','Hairpin','Chicane','Bowl','Drop','Climb','Gate'];
export const CORNERS = [];
for (let i = 0; i < 123; i++) CORNERS.push({ id: i, name: `${CORNER_A[i % 12]} ${CORNER_B[(i * 7) % 10]} ${Math.floor(i / 12) + 1}`,
  track: i % 24, apex: ['late','early','double','blind','banked','off-camber'][i % 6] });
const FAULT_DEFS = [
 ['Segment 4 flipped uphill','Take the risky shortcut','−4s, tyres shredded','Pit for items','fresh item, +2s','Safe line','steady, no gain'],
 ['Hairpin now runs backwards','Dive inside blind','gain 2 places or spin','Follow the leader','learn the line, +1s','Brake early','safe, lose 1 place'],
 ['Carousel crank jammed','Force the crank','flip it your way, −3s','Call the pit crew','repaired, +3s','Race it as-is','no change, hard lap'],
 ['Rain on the flipped paint','Drift the paint','boost if it sticks','Grip item now','safe and quick','Crawl the corner','+4s, no spin'],
 ['Rival blocking the gantry','Squeeze past','place gained, paint traded','Item bluff','they flinch, −2s','Wait for the straight','+2s, clean'],
 ['Shortcut gate swinging','Thread the gate','−5s or a full spin','Take the long way','+3s, item box','Slow and look','+1s, know it next lap'],
];
export const FAULTS = [];
for (let i = 0; i < 36; i++) { const f = FAULT_DEFS[i % 6];
  FAULTS.push({ id: i, title: f[0] + (i >= 6 ? ` (${Math.floor(i / 6) + 1})` : ''),
    choices: [0, 1, 2].map(k => ({ label: f[1 + k * 2], effect: f[2 + k * 2] })) }); }
export const CONFIG_COUNT = TRACKS.length * LOADOUTS.length * WEATHERS.length; // 6,912
export function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0;
  let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
