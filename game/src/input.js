// Tidebound input and turn flow: mouse clicks, keyboard, the Admiral's
// reply, lane-by-lane clashes, and the every-third-round draft.
import {
  createGame, playCard, canPlay, resolvePier, clearPiers, startRound,
  checkGameOver, defOf, PIER_NAMES,
} from './state.js';
import { admiralIntent, admiralTurn } from './ai.js';
import { CARD_POOL } from './cards.js';
import { playSound } from './audio.js';
import { render } from './render.js';

export function createController(root, seed) {
  let game = createGame(seed, 'calm');
  let busy = false;

  function draw() { render(game, root); }
  function later(fn, ms) { setTimeout(fn, ms); }

  function beginBattle(difficulty) {
    const muted = game.muted;
    game = createGame(seed + Math.floor(Math.random() * 100000), difficulty);
    game.muted = muted;
    game.screen = 'battle';
    game.intent = admiralIntent(game);
    game.log = 'Round 1 — the FLOOD takes the WEST PIER. Tide cards strike double there!';
    playSound(game, 'tide');
    draw();
  }

  function selectCard(index) {
    if (busy || game.screen !== 'battle' || game.phase !== 'play') return;
    if (!game.player.hand[index]) return;
    game.selected = game.selected === index ? -1 : index;
    if (game.selected >= 0 && !canPlay(game, index)) {
      game.log = defOf(game.player.hand[index]).name + ' costs ' + defOf(game.player.hand[index]).cost
        + ' Pearls — you have ' + game.player.pearls + '.';
    } else if (game.selected >= 0) {
      game.log = defOf(game.player.hand[index]).name + ' ready — choose a pier (Q / W / E).';
    }
    playSound(game, 'select');
    draw();
  }

  function placeOnPier(pierIndex) {
    if (busy || game.screen !== 'battle' || game.phase !== 'play') return;
    if (game.selected < 0) {
      game.log = 'Select a card from your hand first (keys 1–5).';
      draw();
      return;
    }
    const def = defOf(game.player.hand[game.selected]);
    if (def.cost > game.player.pearls) {
      game.log = 'Not enough Pearls for ' + def.name + ' (costs ' + def.cost + ').';
      playSound(game, 'hurt');
      draw();
      return;
    }
    const before = game.stats.harmony;
    playCard(game, 'player', game.selected, pierIndex);
    game.selected = -1;
    game.log = def.name + ' takes the ' + PIER_NAMES[pierIndex] + '.';
    playSound(game, game.stats.harmony > before ? 'harmony' : 'place');
    draw();
  }

  function offerDraft() {
    const picks = [];
    const pool = CARD_POOL.filter((c) => c.cost >= 2);
    while (picks.length < 3) {
      const card = pool[Math.floor(game.rng() * pool.length)];
      if (!picks.some((p) => p.cardId === card.id)) picks.push({ uid: 9000 + picks.length, cardId: card.id });
    }
    game.draftChoices = picks;
    game.screen = 'draft';
    playSound(game, 'draft');
    draw();
  }

  function takeDraft(index) {
    const pick = game.draftChoices[index];
    if (!pick) return;
    game.player.deck.push(pick.cardId);
    game.stats.drafted += 1;
    game.log = 'Drafted ' + defOf(pick).name + ' into your deck!';
    game.screen = 'battle';
    playSound(game, 'harmony');
    draw();
  }

  function endTurn() {
    if (busy || game.screen !== 'battle' || game.phase !== 'play') return;
    busy = true;
    game.selected = -1;
    game.phase = 'clash';
    game.floaters = [];
    const played = admiralTurn(game);
    game.log = played.length
      ? 'The Admiral plays: ' + played.join(' · ')
      : 'The Admiral holds his cards and smiles.';
    playSound(game, 'place');
    draw();
    // Piers clash one at a time so the damage numbers land lane by lane.
    [0, 1, 2].forEach((pier, step) => {
      later(() => {
        game.clashPier = pier;
        const result = resolvePier(game, pier);
        if (result.diff !== 0) playSound(game, result.diff > 0 ? 'clash' : 'hurt');
        game.log = PIER_NAMES[pier] + ': ' + result.mine + ' vs ' + result.theirs
          + (result.diff > 0 ? ' — the Admiral takes ' + result.damage + ' damage!'
            : result.diff < 0 ? ' — you take ' + result.damage + ' damage!'
            : ' — dead even.');
        draw();
      }, 650 + step * 750);
    });
    later(() => {
      game.clashPier = -1;
      clearPiers(game);
      busy = false;
      if (checkGameOver(game)) {
        playSound(game, game.screen === 'victory' ? 'victory' : 'defeat');
        draw();
        return;
      }
      const finishedRound = game.round;
      game.round += 1;
      startRound(game);
      game.intent = admiralIntent(game);
      const flood = PIER_NAMES[game.tide.indexOf('flood')];
      game.log = 'Round ' + game.round + ' — the tide turns: FLOOD on the ' + flood + '. Pearls refilled to ' + game.player.maxPearls + '.';
      playSound(game, 'tide');
      draw();
      if (finishedRound % 3 === 0) later(offerDraft, 500);
    }, 650 + 3 * 750 + 350);
  }

  function handleAction(action, el) {
    if (action === 'start-calm') beginBattle('calm');
    else if (action === 'start-storm') beginBattle('storm');
    else if (action === 'restart') beginBattle(game.difficulty);
    else if (action === 'to-title') { game.screen = 'title'; draw(); }
    else if (action === 'end-turn') endTurn();
    else if (action === 'draft') takeDraft(Number(el.dataset.index));
    else if (action === 'rules') { game.showRules = true; draw(); }
    else if (action === 'close-rules') { game.showRules = false; draw(); }
    else if (action === 'mute') { game.muted = !game.muted; draw(); }
  }

  root.addEventListener('click', (event) => {
    const actionEl = event.target.closest('[data-action]');
    if (actionEl) { handleAction(actionEl.dataset.action, actionEl); return; }
    const cardEl = event.target.closest('.hand .card');
    if (cardEl) { selectCard(Number(cardEl.dataset.hand)); return; }
    const pierEl = event.target.closest('.pier');
    if (pierEl) placeOnPier(Number(pierEl.dataset.pier));
  });

  window.addEventListener('keydown', (event) => {
    if (game.showRules && (event.key === 'Escape' || event.key === 'Enter')) {
      game.showRules = false; draw(); return;
    }
    if (game.screen === 'title' && event.key === 'Enter') { beginBattle('calm'); return; }
    if ((game.screen === 'victory' || game.screen === 'defeat') && event.key === 'Enter') {
      beginBattle(game.difficulty); return;
    }
    if (game.screen === 'draft' && ['1', '2', '3'].includes(event.key)) {
      takeDraft(Number(event.key) - 1); return;
    }
    if (['1', '2', '3', '4', '5', '6', '7'].includes(event.key)) selectCard(Number(event.key) - 1);
    else if (event.key === 'q' || event.key === 'Q') placeOnPier(0);
    else if (event.key === 'w' || event.key === 'W') placeOnPier(1);
    else if (event.key === 'e' || event.key === 'E') placeOnPier(2);
    else if (event.key === 'Enter') endTurn();
    else if (event.key === 'Escape') { game.selected = -1; draw(); }
  });

  return {
    get game() { return game; },
    setGame(next) { game = next; draw(); },
    draw,
    beginBattle,
  };
}
