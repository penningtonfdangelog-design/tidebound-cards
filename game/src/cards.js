// Tidebound card pool: four suits, six original cards each.
// cost = Pearls to play, power = clash strength before tide and harmony.
export const SUITS = {
  Ember: { glyph: '▲', shape: 'flame', color: '#ff7a3c', deep: '#7a2410', label: 'EMBER' },
  Tide:  { glyph: '≈', shape: 'wave',  color: '#2fd4e8', deep: '#0a4a63', label: 'TIDE' },
  Thorn: { glyph: '✦', shape: 'thorn', color: '#7ee06a', deep: '#1d5426', label: 'THORN' },
  Star:  { glyph: '★', shape: 'star',  color: '#ffd94d', deep: '#6b4d08', label: 'STAR' },
};

// ability kinds: surge (+2 on the flooded pier), anchor (+2 on the ebb pier),
// draw (draw a card when played), mend (heal 2 when played), none.
export const CARD_POOL = [
  { id: 'cinder-imp',    name: 'Cinder Imp',     suit: 'Ember', cost: 1, power: 2, ability: 'none',   text: 'Quick sparks, quicker feet.', art: 'imp' },
  { id: 'lantern-fox',   name: 'Lantern Fox',    suit: 'Ember', cost: 2, power: 3, ability: 'draw',   text: 'Play: draw 1 card.', art: 'fox' },
  { id: 'kiln-knight',   name: 'Kiln Knight',    suit: 'Ember', cost: 3, power: 5, ability: 'anchor', text: '+2 on the EBB pier.', art: 'knight' },
  { id: 'ash-phoenix',   name: 'Ash Phoenix',    suit: 'Ember', cost: 4, power: 6, ability: 'mend',   text: 'Play: heal 2 life.', art: 'phoenix' },
  { id: 'magma-turtle',  name: 'Magma Turtle',   suit: 'Ember', cost: 5, power: 8, ability: 'anchor', text: '+2 on the EBB pier.', art: 'turtle' },
  { id: 'sunforge',      name: 'Sunforge Giant', suit: 'Ember', cost: 6, power: 10, ability: 'none',  text: 'The shore itself stands up.', art: 'giant' },
  { id: 'puddle-pixie',  name: 'Puddle Pixie',   suit: 'Tide',  cost: 1, power: 2, ability: 'surge',  text: '+2 on the FLOOD pier.', art: 'pixie' },
  { id: 'reef-singer',   name: 'Reef Singer',    suit: 'Tide',  cost: 2, power: 3, ability: 'mend',   text: 'Play: heal 2 life.', art: 'singer' },
  { id: 'current-rider', name: 'Current Rider',  suit: 'Tide',  cost: 3, power: 4, ability: 'surge',  text: '+2 on the FLOOD pier.', art: 'rider' },
  { id: 'moon-jelly',    name: 'Moon Jelly',     suit: 'Tide',  cost: 3, power: 5, ability: 'draw',   text: 'Play: draw 1 card.', art: 'jelly' },
  { id: 'storm-serpent', name: 'Storm Serpent',  suit: 'Tide',  cost: 5, power: 8, ability: 'surge',  text: '+2 on the FLOOD pier.', art: 'serpent' },
  { id: 'abyss-whale',   name: 'Abyss Whale',    suit: 'Tide',  cost: 6, power: 10, ability: 'none',  text: 'It remembers every drowned bell.', art: 'whale' },
  { id: 'briar-sprite',  name: 'Briar Sprite',   suit: 'Thorn', cost: 1, power: 2, ability: 'none',   text: 'Small thorns, long grudges.', art: 'sprite' },
  { id: 'moss-archer',   name: 'Moss Archer',    suit: 'Thorn', cost: 2, power: 4, ability: 'none',   text: 'Arrows tipped with spring.', art: 'archer' },
  { id: 'root-warden',   name: 'Root Warden',    suit: 'Thorn', cost: 3, power: 5, ability: 'mend',   text: 'Play: heal 2 life.', art: 'warden' },
  { id: 'venom-bloom',   name: 'Venom Bloom',    suit: 'Thorn', cost: 4, power: 6, ability: 'draw',   text: 'Play: draw 1 card.', art: 'bloom' },
  { id: 'elder-oak',     name: 'Elder Oak',      suit: 'Thorn', cost: 5, power: 8, ability: 'none',   text: 'Older than the harbour wall.', art: 'oak' },
  { id: 'thorn-colossus',name: 'Thorn Colossus', suit: 'Thorn', cost: 6, power: 11, ability: 'none',  text: 'A forest that learned to march.', art: 'colossus' },
  { id: 'comet-moth',    name: 'Comet Moth',     suit: 'Star',  cost: 1, power: 2, ability: 'draw',   text: 'Play: draw 1 card.', art: 'moth' },
  { id: 'orbit-cat',     name: 'Orbit Cat',      suit: 'Star',  cost: 2, power: 3, ability: 'none',   text: 'Lands on its feet, eventually.', art: 'cat' },
  { id: 'nova-bard',     name: 'Nova Bard',      suit: 'Star',  cost: 3, power: 5, ability: 'mend',   text: 'Play: heal 2 life.', art: 'bard' },
  { id: 'eclipse-owl',   name: 'Eclipse Owl',    suit: 'Star',  cost: 4, power: 6, ability: 'surge',  text: '+2 on the FLOOD pier.', art: 'owl' },
  { id: 'void-dragon',   name: 'Void Dragon',    suit: 'Star',  cost: 5, power: 9, ability: 'none',   text: 'It hoards fallen constellations.', art: 'dragon' },
  { id: 'dawn-titan',    name: 'Dawn Titan',     suit: 'Star',  cost: 6, power: 11, ability: 'anchor', text: '+2 on the EBB pier.', art: 'titan' },
];

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}

// A starter deck: two copies of the cheap and mid cards, one of each giant.
export function starterDeckIds() {
  const ids = [];
  for (const card of CARD_POOL) {
    ids.push(card.id);
    if (card.cost <= 3) ids.push(card.id);
  }
  return ids;
}

// The Admiral leans Tide and Star: his deck is built to ride the flood.
export function admiralDeckIds() {
  const ids = [];
  for (const card of CARD_POOL) {
    ids.push(card.id);
    if (card.suit === 'Tide' || card.suit === 'Star') ids.push(card.id);
  }
  return ids;
}
