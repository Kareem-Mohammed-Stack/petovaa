/*
 * My Virtual Pet Studio — product understanding.
 * Decides how each product is represented in the 3D room. Pure functions only.
 *
 * Merchants can override the automatic choice by adding a product tag:
 *   studio:<kind>        e.g. studio:ball, studio:roundBed
 *   studio-species:dog   or studio-species:cat
 */

/* kind -> what the pet does with it. `mode` drives the 3D scene. */
export const KINDS = {
  /* worn on the pet */
  tee: { mode: 'wear', verb: 'is trying on', note: 'Fitted to your pet in 3D' },
  fleece: { mode: 'wear', verb: 'is trying on', note: 'Fitted to your pet in 3D' },
  cloak: { mode: 'wear', verb: 'is dressed up in', note: 'Fitted to your pet in 3D' },
  glowVest: { mode: 'wear', verb: 'is wearing', note: 'Fitted to your pet in 3D' },
  socks: { mode: 'wear', verb: 'is wearing', note: 'Fitted to your pet in 3D' },
  diaper: { mode: 'wear', verb: 'is wearing', note: 'Fitted to your pet in 3D' },
  cone: { mode: 'wear', verb: 'is wearing', note: 'Fitted to your pet in 3D' },
  tracker: { mode: 'wear', verb: 'is wearing', note: 'Shown on a collar' },
  supportHarness: { mode: 'wear', verb: 'is wearing', note: 'Fitted to the hind legs', only: 'dog' },
  leash: { mode: 'walkies', verb: 'is out for a walk with', note: 'Clipped to the collar' },
  umbrellaLeash: { mode: 'walkies', verb: 'is staying dry with', note: 'Clipped to the collar' },
  carrier: { mode: 'carrier', verb: 'is snuggled in', note: 'Fits small pets' },

  /* toys */
  ball: { mode: 'chase', verb: 'is chasing', note: 'Interactive 3D play' },
  jingleBall: { mode: 'chase', verb: 'is chasing', note: 'Interactive 3D play' },
  rollingBall: { mode: 'chase', verb: 'is chasing', note: 'Rolls on its own' },
  treatBall: { mode: 'chase', verb: 'is playing with', note: 'Interactive 3D play' },
  rcCar: { mode: 'chase', verb: 'is hunting', note: 'Drives on its own' },
  plush: { mode: 'pounce', verb: 'is cuddling', note: 'Interactive 3D play' },
  bird: { mode: 'pounce', verb: 'is stalking', note: 'Flutters and chirps' },
  teaser: { mode: 'swat', verb: 'is swatting at', note: 'Interactive 3D play' },
  whack: { mode: 'nose', verb: 'is playing with', note: 'Pop-up feathers' },
  snuffle: { mode: 'nose', verb: 'is sniffing treats out of', note: 'Interactive 3D play' },
  projector: { mode: 'hunt', verb: 'is hunting light mice from', note: 'Projected light play' },
  splashMat: { mode: 'splash', verb: 'is splashing on', note: 'Water play' },
  blindBox: { mode: 'chase', verb: 'is exploring', note: 'Sample surprise toys' },
  collectible: { mode: 'admire', verb: 'is admiring', note: 'Home decoration, shown on display' },

  /* food and water */
  feeder: { mode: 'eat', verb: 'is eating from', note: 'Food and water' },
  bowlStand: { mode: 'eat', verb: 'is dining at', note: 'Raised feeding' },
  bowl: { mode: 'eat', verb: 'is eating from', note: 'Mealtime' },
  slowBowl: { mode: 'eat', verb: 'is working through', note: 'Slow feeding' },
  lickPad: { mode: 'eat', verb: 'is licking', note: 'Lick treats' },
  waterBowl: { mode: 'eat', verb: 'is drinking from', note: 'Fresh water', drink: true },
  grass: { mode: 'eat', verb: 'is nibbling', note: 'Cat grass' },

  /* rest */
  roundBed: { mode: 'rest', verb: 'is napping on', note: 'Nap time' },
  matBed: { mode: 'rest', verb: 'is napping on', note: 'Nap time' },
  caveBed: { mode: 'rest', verb: 'is curled up in', note: 'Nap time' },
  hammock: { mode: 'rest', verb: 'is lounging on', note: 'Window perch', only: 'cat' },

  /* care */
  brush: { mode: 'groom', verb: 'is being brushed with', note: 'Grooming demo' },
  gloves: { mode: 'groom', verb: 'is being groomed with', note: 'Grooming demo' },
  vacuum: { mode: 'groom', verb: 'is being groomed with', note: 'Grooming demo' },
  trimmer: { mode: 'groom', verb: 'is getting a trim with', note: 'Grooming demo' },
  nailClipper: { mode: 'paw', verb: 'is getting a pedicure with', note: 'Paw care demo' },
  nailGrinder: { mode: 'paw', verb: 'is getting a pedicure with', note: 'Paw care demo' },
  balm: { mode: 'paw', verb: 'is getting soft paws with', note: 'Paw care demo' },
  toothbrush: { mode: 'mouth', verb: 'is having teeth cleaned with', note: 'Dental care demo' },
  dropper: { mode: 'mouth', verb: 'is taking', note: 'Care demo. Follow the product label.' },
  towel: { mode: 'dry', verb: 'is drying off with', note: 'Bath time' },
  bathStation: { mode: 'bath', verb: 'is bathing on', note: 'Bath time' },
  spray: { mode: 'mist', verb: 'is freshening up with', note: 'Mist demo' },
  diffuser: { mode: 'calm', verb: 'is relaxing near', note: 'Calming ambience' },

  display: { mode: 'admire', verb: 'is checking out', note: 'Shown on a display stand' },
};

/* first match wins, so specific rules come before general ones */
const RULES = [
  [/elizabethan|recovery (cone|collar)/, 'cone'],
  [/diaper/, 'diaper'],
  [/sock/, 'socks'],
  [/rear leg|support harness|recovery support/, 'supportHarness'],
  [/cloak|cape|costume/, 'cloak'],
  [/glow|led.*vest|reflective vest/, 'glowVest'],
  [/umbrella/, 'umbrellaLeash'],
  [/leash|lead rope/, 'leash'],
  [/carrier|backpack/, 'carrier'],
  [/gps|tracker/, 'tracker'],
  [/t-?shirt|tee\b/, 'tee'],
  [/clothes|clothing|sweater|hoodie|jacket|warm vest|apparel|outfit/, 'fleece'],

  [/advent calendar.*ornament|ornament|figurine|hanging decoration/, 'collectible'],
  [/blind box|mystery box/, 'blindBox'],
  [/splash|water spray (play )?mat|sprinkler/, 'splashMat'],
  [/projector/, 'projector'],
  [/remote control|toy car/, 'rcCar'],
  [/teaser|feather.*stick|wand/, 'teaser'],
  [/electric cat toy interactive rotating|whack|rotating.*toy/, 'whack'],
  [/cat grass/, 'grass'],
  [/food dispenser.*toy|toy with food dispenser|treat (ball|dispens.*toy)/, 'treatBall'],
  [/jingle bell/, 'jingleBall'],
  [/rolling (cat )?(toy|ball)|electric rolling/, 'rollingBall'],
  [/tennis ball|inflatable.*ball/, 'ball'],

  [/window sill|wall mounted|hammock|perch/, 'hammock'],
  [/washable cat bed|cave bed|enclosed bed/, 'caveBed'],
  [/sleeping mat|mat for pets' bed|cushion|blanket/, 'matBed'],
  [/(round|fluffy|plush|donut).*bed|pet bed|dog bed|cat bed/, 'roundBed'],

  [/gravity|food distributor|automatic feeder|water and food/, 'feeder'],
  [/bowl stand|riser|raised bowl|elevated/, 'bowlStand'],
  [/lick/, 'lickPad'],
  [/slow[- ]?feed/, 'slowBowl'],
  [/water (fountain|bowl|dispenser)/, 'waterBowl'],
  [/bowl|feeder/, 'bowl'],

  [/neakasa|vacuum.*groom|grooming.*vacuum/, 'vacuum'],
  [/nail grinder/, 'nailGrinder'],
  [/nail (clipper|trimmer|scissor)/, 'nailClipper'],
  [/trimmer|shear|clipper/, 'trimmer'],
  [/toothbrush|dental/, 'toothbrush'],
  [/towel/, 'towel'],
  [/bath(ing)? (artifact|station|stand|platform)/, 'bathStation'],
  [/glove/, 'gloves'],
  [/comb|brush/, 'brush'],
  [/paw balm|balm|paw cream/, 'balm'],
  [/calming|diffuser|pheromone/, 'diffuser'],
  [/deodori|spray/, 'spray'],
  [/drops|supplement|liquid/, 'dropper'],

  [/bird|zha zha|flapping/, 'bird'],
  [/plush|squeak|duck|furry pet toy/, 'plush'],
  [/tissue box|snuffle|hiding food|treasure/, 'snuffle'],
  [/ball/, 'ball'],
];

/* products whose title is too vague to classify on its own */
const BY_HANDLE = {
  'dog-pet-toys': 'snuffle',
  'pet-cat-toys': 'bird',
};

export function classify(product) {
  const tags = (product.tags || []).map((t) => String(t).toLowerCase());
  const text = `${product.title} ${product.handle}`.toLowerCase().replace(/&#39;|’/g, "'");
  const title = String(product.title).toLowerCase();

  const tagged = tags.find((t) => t.startsWith('studio:'));
  let kind = tagged && Object.keys(KINDS).find((k) => k.toLowerCase() === tagged.slice(7).trim());
  kind = kind || BY_HANDLE[product.handle] || (RULES.find(([re]) => re.test(text)) || [])[1] || 'display';

  const speciesTag = tags.find((t) => t.startsWith('studio-species:'));
  const dog = /\bdogs?\b|\bpupp/.test(title);
  const cat = /\bcats?\b|\bkitten/.test(title);
  let species = KINDS[kind].only || 'any';
  if (species === 'any' && dog !== cat) species = dog ? 'dog' : 'cat';
  /* tools and bowls work for either animal even when the title names one */
  if (['gloves', 'brush', 'trimmer', 'bowlStand', 'tracker', 'collectible', 'blindBox'].includes(kind)) species = 'any';
  if (speciesTag) species = speciesTag.endsWith('cat') ? 'cat' : speciesTag.endsWith('dog') ? 'dog' : 'any';

  const smallOnly = kind === 'carrier' || kind === 'caveBed' || (kind === 'umbrellaLeash' && /small/.test(title));
  return { kind, species, smallOnly, ...KINDS[kind] };
}

/* Can this product be used by the current pet? Returns a reason when it cannot. */
export function incompatibility(info, pet) {
  if (info.species !== 'any' && info.species !== pet.species) {
    return { reason: `Made for ${info.species}s, so it is shown on a display stand.`, fix: { species: info.species }, label: `Try it with a ${info.species}` };
  }
  if (info.smallOnly && pet.size === 'L') {
    return { reason: 'Sized for small pets, so it is shown on a display stand.', fix: { size: 'S' }, label: 'Try a small pet' };
  }
  return null;
}

const COLORS = [
  [/sky blue|lake blue|turquoise|cyan/, '#5fb7d4'],
  [/navy|deep space/, '#2c3e63'],
  [/fluorescent green/, '#8fe03a'],
  [/avocado|bishan|forest|grass green|tian green/, '#6f9a52'],
  [/cherry blossom|sakura|grape|pink|rose/, '#ec8fa9'],
  [/watermelon|red|christmas/, '#d5453f'],
  [/purple|violet/, '#8e6ac0'],
  [/yellow|warm sun|gold/, '#f2bb3a'],
  [/orange/, '#fb7f20'],
  [/dark brown|coffee|chocolate/, '#6b4430'],
  [/brown|lomi|khaki|wood/, '#b58a62'],
  [/ivory|cream|beige|marble/, '#efe3cd'],
  [/black/, '#2d2c33'],
  [/gr[ae]y/, '#9aa0aa'],
  [/white/, '#f4f1ea'],
  [/green/, '#55a868'],
  [/blue/, '#4a7fd0'],
];

/* First colour word in the variant (or title), so 3D models follow the choice. */
export function colorFrom(text) {
  const t = String(text || '').toLowerCase();
  let best = null;
  COLORS.forEach(([re, hex]) => {
    const m = re.exec(t);
    if (m && (!best || m.index < best.index)) best = { index: m.index, hex };
  });
  return best ? best.hex : null;
}
