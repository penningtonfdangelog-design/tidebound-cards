// Tidebound game state: decks, piers, the turning tide, and clash maths.
import { cardById, starterDeckIds, admiralDeckIds } from './cards.js';

export const PIER_NAMES = ['WEST PIER', 'BELL PIER', 'EAST PIER'];
export const PIER_KEYS = ['Q', 'W', 'E'];
export const MAX_LIFE = 20;

// Small deterministic RNG so ?seed= replays the same shuffle every time.
export function makeRng(seed) {
  let s = (seed >>> 0) || 123456789;
  return function next() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function shuffle(ids, rng) {
  const deck = ids.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

let uidCounter = 1;
export function makeInstance(cardId) {
  return { uid: uidCounter++, cardId };
}
export function defOf(instance) {
  return cardById(instance.cardId);
}

// The tide turns one pier each round: one FLOOD, one EBB, one CALM, rotating.
export function tideForRound(round) {
  const flood = (round - 1) % 3;
  const ebb = (round + 1) % 3;
  return [0, 1, 2].map((pier) => (pier === flood ? 'flood' : pier === ebb ? 'ebb' : 'calm'));
}

export function pearlsForRound(round) {
  return Math.min(6, 2 + round); // round 1: 3 pearls, growing to 6
}

export function createGame(seed, difficulty) {
  const rng = makeRng(seed);
  const game = {
    seed,
    difficulty, // 'calm' | 'storm'
    rng,
    screen: 'title', // title | battle | draft | victory | defeat
    round: 1,
    tide: tideForRound(1),
    player: { life: MAX_LIFE, pearls: 3, maxPearls: 3, hand: [], deck: shuffle(starterDeckIds(), rng), discard: [] },
    admiral: { life: MAX_LIFE, pearls: 3, maxPearls: 3, hand: [], deck: shuffle(admiralDeckIds(), rng), discard: [] },
    piers: [0, 1, 2].map(() => ({ player: [], admiral: [] })),
    selected: -1, // index into player hand, -1 = none
    phase: 'play', // play | clash | over
    clashPier: -1,
    floaters: [], // { pier, side, text, kind } damage numbers shown on the board
    log: 'The tide is turning. Play cards, then END TURN.',
    intent: 'The Admiral watches the water…',
    draftChoices: [],
    stats: { played: 0, harmony: 0, damageDealt: 0, damageTaken: 0, drafted: 0, biggestPier: 0 },
    muted: false,
    message: '',
  };
  drawUpTo(game, game.player, 5);
  drawUpTo(game, game.admiral, 5);
  return game;
}

export function drawUpTo(game, side, target) {
  while (side.hand.length < target) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = shuffle(side.discard, game.rng);
      side.discard = [];
    }
    side.hand.push(makeInstance(side.deck.pop()));
  }
}

export function drawCards(game, side, count) {
  const before = side.hand.length;
  drawUpTo(game, side, Math.min(7, before + count));
  return side.hand.length - before;
}

// Effective power of one card on one pier: tide doubles/halves by suit,
// surge and anchor abilities add their bonus on the right water.
export function effectivePower(game, instance, pierIndex) {
  const def = defOf(instance);
  const water = game.tide[pierIndex];
  let power = def.power;
  let mult = '';
  if (water === 'flood' && def.suit === 'Tide') { power *= 2; mult = '×2'; }
  if (water === 'flood' && def.suit === 'Ember') { power = Math.ceil(power / 2); mult = '½'; }
  if (water === 'ebb' && def.suit === 'Ember') { power *= 2; mult = '×2'; }
  if (water === 'ebb' && def.suit === 'Tide') { power = Math.ceil(power / 2); mult = '½'; }
  if (def.ability === 'surge' && water === 'flood') power += 2;
  if (def.ability === 'anchor' && water === 'ebb') power += 2;
  return { power, mult };
}

// Harmony: two or more cards of one suit on the same pier side sing for +3.
export function pierScore(game, pierIndex, side) {
  const cards = game.piers[pierIndex][side];
  let total = 0;
  const suitCounts = {};
  for (const instance of cards) {
    total += effectivePower(game, instance, pierIndex).power;
    const suit = defOf(instance).suit;
    suitCounts[suit] = (suitCounts[suit] || 0) + 1;
  }
  const harmonySuits = Object.keys(suitCounts).filter((suit) => suitCounts[suit] >= 2);
  total += harmonySuits.length * 3;
  return { total, harmonySuits };
}

export function canPlay(game, handIndex) {
  const instance = game.player.hand[handIndex];
  if (!instance || game.phase !== 'play' || game.screen !== 'battle') return false;
  return defOf(instance).cost <= game.player.pearls;
}

// Play a hand card onto a pier; returns true when the play was legal.
export function playCard(game, sideName, handIndex, pierIndex) {
  const side = game[sideName];
  const instance = side.hand[handIndex];
  if (!instance) return false;
  const def = defOf(instance);
  if (def.cost > side.pearls) return false;
  side.pearls -= def.cost;
  side.hand.splice(handIndex, 1);
  game.piers[pierIndex][sideName].push(instance);
  if (sideName === 'player') game.stats.played += 1;
  if (def.ability === 'draw') drawCards(game, side, 1);
  if (def.ability === 'mend') side.life = Math.min(MAX_LIFE, side.life + 2);
  const score = pierScore(game, pierIndex, sideName);
  if (sideName === 'player') {
    game.stats.biggestPier = Math.max(game.stats.biggestPier, score.total);
    if (score.harmonySuits.length > 0) game.stats.harmony += 1;
  }
  return true;
}

// Resolve one pier clash: the stronger side wounds the loser for half
// the difference, rounded up — big piers hurt, but no single round ends it.
export function resolvePier(game, pierIndex) {
  const mine = pierScore(game, pierIndex, 'player').total;
  const theirs = pierScore(game, pierIndex, 'admiral').total;
  const diff = mine - theirs;
  const damage = Math.ceil(Math.abs(diff) / 2);
  if (diff > 0) {
    game.admiral.life -= damage;
    game.stats.damageDealt += damage;
    game.floaters.push({ pier: pierIndex, side: 'admiral', text: '-' + damage, kind: 'hit' });
  } else if (diff < 0) {
    game.player.life -= damage;
    game.stats.damageTaken += damage;
    game.floaters.push({ pier: pierIndex, side: 'player', text: '-' + damage, kind: 'hurt' });
  } else if (mine > 0) {
    game.floaters.push({ pier: pierIndex, side: 'mid', text: 'CLASH!', kind: 'clash' });
  }
  return { mine, theirs, diff, damage };
}

export function clearPiers(game) {
  for (const pier of game.piers) {
    for (const instance of pier.player) game.player.discard.push(instance.cardId);
    for (const instance of pier.admiral) game.admiral.discard.push(instance.cardId);
    pier.player = [];
    pier.admiral = [];
  }
}

export function startRound(game) {
  game.tide = tideForRound(game.round);
  const pearls = pearlsForRound(game.round);
  game.player.maxPearls = pearls;
  game.player.pearls = pearls;
  game.admiral.maxPearls = pearls + (game.difficulty === 'storm' ? 1 : 0);
  game.admiral.pearls = game.admiral.maxPearls;
  game.selected = -1;
  game.phase = 'play';
  game.clashPier = -1;
  drawUpTo(game, game.player, 5);
  drawUpTo(game, game.admiral, 5);
}

export function checkGameOver(game) {
  if (game.admiral.life <= 0 && game.player.life > 0) game.screen = 'victory';
  else if (game.player.life <= 0) game.screen = 'defeat';
  else return false;
  game.phase = 'over';
  return true;
}
