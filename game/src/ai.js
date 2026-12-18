// The Drowned Admiral: a readable opponent. His intent is telegraphed each
// round, and he plays greedily for pier wins, tide bonuses and harmony.
import { defOf, pierScore, playCard, PIER_NAMES } from './state.js';

// Score a hypothetical Admiral play without mutating the real board.
function evaluatePlay(game, handIndex, pierIndex) {
  const instance = game.admiral.hand[handIndex];
  const def = defOf(instance);
  const before = pierScore(game, pierIndex, 'admiral').total;
  game.piers[pierIndex].admiral.push(instance);
  const after = pierScore(game, pierIndex, 'admiral');
  game.piers[pierIndex].admiral.pop();
  const mine = pierScore(game, pierIndex, 'player').total;
  let value = (after.total - before) * 2 - def.cost;
  if (after.total > mine && before <= mine) value += 6; // flips the pier
  if (after.harmonySuits.length > 0) value += 3;
  if (def.ability === 'mend' && game.admiral.life <= 10) value += 3;
  if (def.ability === 'draw') value += 1;
  return value;
}

export function admiralIntent(game) {
  let best = null;
  game.admiral.hand.forEach((instance, handIndex) => {
    if (defOf(instance).cost > game.admiral.maxPearls) return;
    for (let pier = 0; pier < 3; pier++) {
      const value = evaluatePlay(game, handIndex, pier);
      if (!best || value > best.value) best = { value, pier, suit: defOf(instance).suit };
    }
  });
  if (!best) return 'The Admiral broods beneath the waves…';
  const water = game.tide[best.pier];
  const verb = water === 'flood' ? 'rides the FLOOD at' : water === 'ebb' ? 'strikes the EBB at' : 'musters at';
  return 'Intent: ' + best.suit + ' — he ' + verb + ' ' + PIER_NAMES[best.pier];
}

// Play the Admiral's whole turn. Calm makes occasional loose plays;
// Storm always takes the best line it can see.
export function admiralTurn(game) {
  const played = [];
  let guard = 0;
  while (guard++ < 8) {
    const options = [];
    game.admiral.hand.forEach((instance, handIndex) => {
      if (defOf(instance).cost > game.admiral.pearls) return;
      for (let pier = 0; pier < 3; pier++) {
        options.push({ handIndex, pier, value: evaluatePlay(game, handIndex, pier) });
      }
    });
    if (options.length === 0) break;
    options.sort((a, b) => b.value - a.value);
    let pick = options[0];
    if (game.difficulty === 'calm' && options.length > 2 && game.rng() < 0.35) {
      pick = options[Math.floor(game.rng() * Math.min(4, options.length))];
    }
    if (pick.value < -2 && played.length > 0) break; // hold weak cards back
    const name = defOf(game.admiral.hand[pick.handIndex]).name;
    if (!playCard(game, 'admiral', pick.handIndex, pick.pier)) break;
    played.push(name + ' → ' + PIER_NAMES[pick.pier]);
  }
  return played;
}
