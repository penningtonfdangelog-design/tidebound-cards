// Screenshot staging: ?shot=cover|title|victory|defeat builds a real
// mid-game state through the game's own state functions, so every shot
// is a true render of Tidebound as a player would see it.
import { createGame, makeInstance, tideForRound, pearlsForRound } from './state.js';
import { admiralIntent } from './ai.js';

function inst(cardId) { return makeInstance(cardId); }

// A dramatic round-4 board: flood harmony on the west pier, an ember
// pair riding the ebb in the east, the Admiral ahead on the bell pier.
export function stagedBattle(seed) {
  const game = createGame(seed, 'storm');
  game.screen = 'battle';
  game.round = 4;
  game.tide = tideForRound(4); // flood WEST, ebb EAST, calm BELL
  game.player.life = 14;
  game.admiral.life = 9;
  game.player.maxPearls = pearlsForRound(4);
  game.player.pearls = 2;
  game.admiral.maxPearls = 7;
  game.admiral.pearls = 1;
  game.piers[0].player = [inst('current-rider'), inst('moon-jelly')]; // Tide pair, flood-doubled + harmony
  game.piers[0].admiral = [inst('moss-archer')];
  game.piers[1].player = [inst('moss-archer')];
  game.piers[1].admiral = [inst('eclipse-owl'), inst('orbit-cat')]; // Star harmony for the Admiral
  game.piers[2].player = [inst('kiln-knight')]; // Ember on the ebb: doubled, plus anchor
  game.piers[2].admiral = [inst('puddle-pixie')]; // Tide halved by the ebb
  game.player.hand = [inst('storm-serpent'), inst('lantern-fox'), inst('nova-bard'), inst('briar-sprite'), inst('abyss-whale')];
  game.admiral.hand = [inst('void-dragon'), inst('reef-singer'), inst('comet-moth'), inst('elder-oak'), inst('cinder-imp')];
  game.selected = 1;
  game.intent = admiralIntent(game);
  game.log = '✦ HARMONY on the WEST PIER! Flood-doubled Tide leads 23–4. END TURN to clash!';
  game.stats = { played: 11, harmony: 3, damageDealt: 11, damageTaken: 6, drafted: 1, biggestPier: 23 };
  game.floaters = [];
  return game;
}

export function stagedShot(name, seed) {
  if (name === 'title') {
    const game = createGame(seed, 'calm');
    game.screen = 'title';
    return game;
  }
  const game = stagedBattle(seed);
  if (name === 'victory') {
    game.screen = 'victory';
    game.phase = 'over';
    game.admiral.life = 0;
    game.player.life = 11;
    game.round = 7;
    game.stats = { played: 19, harmony: 5, damageDealt: 23, damageTaken: 9, drafted: 2, biggestPier: 24 };
  } else if (name === 'defeat') {
    game.screen = 'defeat';
    game.phase = 'over';
    game.player.life = 0;
    game.admiral.life = 6;
    game.round = 8;
    game.stats = { played: 21, harmony: 3, damageDealt: 14, damageTaken: 20, drafted: 2, biggestPier: 18 };
  }
  return game;
}
