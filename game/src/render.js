// Tidebound rendering: the whole shore is rebuilt from state each change,
// so screenshots always show real game state, never a mock-up.
import { SUITS } from './cards.js';
import { creatureGlyph, abilityTag, captainGrade } from './art.js';
import { defOf, effectivePower, pierScore, PIER_NAMES, PIER_KEYS, MAX_LIFE, tideForRound } from './state.js';

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

export function cardHtml(game, instance, options) {
  const opts = options || {};
  const def = defOf(instance);
  const suit = SUITS[def.suit];
  const eff = opts.pier === undefined ? null : effectivePower(game, instance, opts.pier);
  const shownPower = eff ? eff.power : def.power;
  const classes = ['card', 'suit-' + def.suit.toLowerCase()];
  if (opts.mini) classes.push('mini');
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.draft) classes.push('draft-card');
  const badge = eff && eff.mult
    ? '<div class="mult-badge ' + (eff.mult === '×2' ? 'up' : 'down') + '">' + eff.mult + '</div>'
    : '';
  const keyHint = opts.keyHint ? '<div class="key-hint">' + opts.keyHint + '</div>' : '';
  return '<div class="' + classes.join(' ') + '" data-hand="' + (opts.handIndex ?? '') + '" style="--suit:' + suit.color + ';--deep:' + suit.deep + '">'
    + badge + keyHint
    + '<div class="card-top"><div class="cost-pearl" title="Pearl cost">' + def.cost + '</div>'
    + '<div class="card-name">' + esc(def.name) + '</div>'
    + '<div class="power-shield" title="Power">' + shownPower + '</div></div>'
    + '<div class="card-art art-' + def.art + '"><span class="art-glyph">' + creatureGlyph(def.art) + '</span>'
    + '<span class="art-suit-mark">' + suit.glyph + '</span>'
    + (abilityTag(def.ability) ? '<span class="ability-tag">' + abilityTag(def.ability) + '</span>' : '')
    + '<span class="art-ring"></span><span class="art-waves">≈≈≈</span></div>'
    + '<div class="card-suit">' + suit.glyph + ' ' + suit.label + '</div>'
    + '<div class="card-text">' + esc(def.text) + '</div>'
    + '</div>';
}

function cardBackHtml(count) {
  let backs = '';
  for (let i = 0; i < count; i++) {
    backs += '<div class="card-back" style="--tilt:' + ((i - (count - 1) / 2) * 4) + 'deg"><span>≈</span></div>';
  }
  return '<div class="admiral-hand">' + backs + '</div>';
}

function lifeHtml(life, label) {
  const pct = Math.max(0, Math.min(100, (life / MAX_LIFE) * 100));
  return '<div class="life-box"><div class="life-heart">♥<span>' + life + '</span></div>'
    + '<div class="life-bar"><div class="life-fill" style="width:' + pct + '%"></div></div>'
    + '<div class="life-label">' + label + '</div></div>';
}

function tideGaugeHtml(game) {
  const floodPier = game.tide.indexOf('flood');
  const ebbPier = game.tide.indexOf('ebb');
  const next = tideForRound(game.round + 1);
  const nextFlood = PIER_NAMES[next.indexOf('flood')].replace(' PIER', '');
  return '<div class="tide-gauge" title="The tide turns every round">'
    + '<div class="gauge-ring"><div class="gauge-water"></div>'
    + '<div class="gauge-word">TIDE</div><div class="gauge-arrow">⇅</div></div>'
    + '<div class="gauge-caption"><b class="flood-text">FLOOD ' + PIER_NAMES[floodPier].replace(' PIER', '') + '</b>'
    + '<span>≈×2&nbsp; ▲½</span><b class="ebb-text">EBB ' + PIER_NAMES[ebbPier].replace(' PIER', '') + '</b>'
    + '<span>▲×2&nbsp; ≈½</span><i>next flood: ' + nextFlood + '</i></div></div>';
}

function pierHtml(game, pierIndex) {
  const water = game.tide[pierIndex];
  const mine = pierScore(game, pierIndex, 'player');
  const theirs = pierScore(game, pierIndex, 'admiral');
  const waterLabel = water === 'flood' ? '🌊 FLOOD — Tide ×2 · Ember ½'
    : water === 'ebb' ? '☀ EBB — Ember ×2 · Tide ½' : '· CALM WATER ·';
  const enemyCards = game.piers[pierIndex].admiral
    .map((inst) => cardHtml(game, inst, { mini: true, pier: pierIndex })).join('')
    || '<div class="empty-slot">— open water —</div>';
  const myCards = game.piers[pierIndex].player
    .map((inst) => cardHtml(game, inst, { mini: true, pier: pierIndex })).join('')
    || '<div class="empty-slot">click a card, then this pier</div>';
  const harmony = (score, side) => score.harmonySuits.length
    ? '<div class="harmony-badge ' + side + '">✦ HARMONY +3</div>' : '';
  const floaters = game.floaters.filter((f) => f.pier === pierIndex)
    .map((f) => '<div class="floater ' + f.kind + ' at-' + f.side + '">' + f.text + '</div>').join('');
  const winning = mine.total > theirs.total ? 'mine' : theirs.total > mine.total ? 'theirs' : 'even';
  // Damage preview: the clash loser wounds for half the difference,
  // so the stakes of every pier read at a glance before END TURN.
  const diff = mine.total - theirs.total;
  const wound = Math.ceil(Math.abs(diff) / 2);
  const preview = diff > 0 ? 'ADMIRAL −' + wound + ' ♥'
    : diff < 0 ? 'YOU −' + wound + ' ♥' : 'EVEN — NO WOUND';
  const nextWater = tideForRound(game.round + 1)[pierIndex];
  const nextChip = '<span class="next-tide next-' + nextWater + '">next: '
    + (nextWater === 'flood' ? '🌊 FLOOD' : nextWater === 'ebb' ? '☀ EBB' : 'calm') + '</span>';
  return '<section class="pier water-' + water + (game.clashPier === pierIndex ? ' clashing' : '') + '" data-pier="' + pierIndex + '">'
    + '<div class="pier-water"></div>'
    + '<header class="pier-head"><span class="pier-key">' + PIER_KEYS[pierIndex] + '</span>'
    + '<span class="pier-name">' + PIER_NAMES[pierIndex] + '</span>' + nextChip + '</header>'
    + '<div class="water-label">' + waterLabel + '</div>'
    + '<div class="pier-row enemy-row">' + enemyCards + harmony(theirs, 'enemy') + '</div>'
    + '<div class="vs-bar ' + winning + '"><span class="vs-side"><small>ADMIRAL</small>'
    + '<span class="vs-num enemy-num">' + theirs.total + '</span></span>'
    + '<span class="vs-mid"><span class="vs-word">⚔ CLASH ⚔</span>'
    + '<span class="wound-preview ' + winning + '">' + preview + '</span></span>'
    + '<span class="vs-side"><small>YOU</small>'
    + '<span class="vs-num my-num">' + mine.total + '</span></span></div>'
    + '<div class="pier-row my-row">' + myCards + harmony(mine, 'mine') + '</div>'
    + floaters + '</section>';
}

function pearlsHtml(side) {
  let pearls = '';
  for (let i = 0; i < side.maxPearls; i++) {
    pearls += '<span class="pearl' + (i < side.pearls ? ' full' : ' spent') + '"></span>';
  }
  return '<div class="pearls">' + pearls + '<b>' + side.pearls + '/' + side.maxPearls + '</b></div>';
}

function titleHtml(game) {
  const sampleIds = ['storm-serpent', 'kiln-knight', 'dawn-titan'];
  const samples = sampleIds.map((id) => cardHtml(game, { uid: 0, cardId: id }, {})).join('');
  return '<div class="overlay title-overlay"><div class="title-panel">'
    + '<div class="title-left"><div class="title-kicker">⚓ A CARD DUEL ON THE TURNING SHORE ⚓</div>'
    + '<h1 class="game-title">TIDEBOUND</h1>'
    + '<div class="title-sub">Cards of the Turning Shore</div>'
    + '<p class="title-blurb">Out-play <b>The Drowned Admiral</b> across three piers. '
    + 'Every round the <b class="flood-text">FLOOD</b> and <b class="ebb-text">EBB</b> move — '
    + 'ride the water, pair suits for <b>✦ HARMONY +3</b>, and sink his 20 life before he sinks yours.</p>'
    + '<div class="how-steps"><div><b>1</b> Spend Pearls, play cards to piers <i>(keys 1–5, then Q W E)</i></div>'
    + '<div><b>2</b> Flood doubles Tide ≈, halves Ember ▲ — Ebb reverses it</div>'
    + '<div><b>3</b> END TURN: piers clash, half the difference wounds the loser</div></div>'
    + '<div class="suit-legend">'
    + Object.values(SUITS).map((s) => '<span style="--suit:' + s.color + '">' + s.glyph + ' ' + s.label + '</span>').join('')
    + '</div>'
    + '<div class="title-actions"><button class="big-btn start-btn" data-action="start-calm">▶ PLAY — CALM SEA</button>'
    + '<button class="big-btn storm-btn" data-action="start-storm">🌩 STORM (HARD)</button></div>'
    + '<div class="title-foot">Draft a new card every 3 rounds · Mouse or keyboard · ? for full rules</div></div>'
    + '<div class="title-cards"><div class="title-cards-label">★ DRAFT LEGENDS ★</div>' + samples + '</div>'
    + '</div></div>';
}

function draftHtml(game) {
  const choices = game.draftChoices
    .map((inst, i) => '<button class="draft-pick" data-action="draft" data-index="' + i + '">'
      + cardHtml(game, inst, { draft: true }) + '<span>DRAFT THIS CARD</span></button>').join('');
  return '<div class="overlay"><div class="draft-panel"><h2>✦ THE SHORE OFFERS A GIFT ✦</h2>'
    + '<p>Round ' + game.round + ' survived. Draft 1 card into your deck and hand:</p>'
    + '<div class="draft-row">' + choices + '</div></div></div>';
}

function endHtml(game) {
  const won = game.screen === 'victory';
  const s = game.stats;
  return '<div class="overlay end-overlay ' + (won ? 'won' : 'lost') + '"><div class="end-panel">'
    + '<div class="end-kicker">' + (won ? '⚓ THE ADMIRAL SINKS ⚓' : '🌊 THE SEA TAKES YOU 🌊') + '</div>'
    + '<h2 class="end-title">' + (won ? 'VICTORY!' : 'DEFEAT') + '</h2>'
    + '<div class="grade-row"><span class="grade-badge grade-' + captainGrade(game).letter + '">'
    + captainGrade(game).letter + '</span><span class="grade-title">'
    + captainGrade(game).title + '</span></div>'
    + '<div class="end-lives"><span>YOU ♥ ' + Math.max(0, game.player.life) + '</span><b>—</b>'
    + '<span>ADMIRAL ♥ ' + Math.max(0, game.admiral.life) + '</span></div>'
    + '<div class="end-stats">'
    + '<div><b>' + game.round + '</b><span>rounds</span></div>'
    + '<div><b>' + s.damageDealt + '</b><span>damage dealt</span></div>'
    + '<div><b>' + s.harmony + '</b><span>harmonies ✦</span></div>'
    + '<div><b>' + s.biggestPier + '</b><span>biggest pier</span></div>'
    + '<div><b>' + s.drafted + '</b><span>cards drafted</span></div>'
    + '<div><b>' + s.played + '</b><span>cards played</span></div></div>'
    + '<p class="end-line">' + (won
      ? 'The bells ring above the water again. The shore is yours, Captain.'
      : 'His lantern still burns under the waves. Shuffle up and sail again.') + '</p>'
    + '<button class="big-btn start-btn" data-action="restart">↻ PLAY AGAIN</button>'
    + '<button class="big-btn ghost-btn" data-action="to-title">TITLE</button>'
    + '</div></div>';
}

function rulesHtml() {
  return '<div class="overlay"><div class="rules-panel"><h2>⚓ HOW TIDEBOUND PLAYS</h2>'
    + '<ul>'
    + '<li><b>Goal:</b> reduce The Drowned Admiral from ♥20 to 0 across three piers.</li>'
    + '<li><b>Pearls:</b> your energy. 3 in round 1, +1 each round up to 6. Card cost is the pearl, top-left; power is the shield, top-right.</li>'
    + '<li><b>The tide turns:</b> each round one pier FLOODS (Tide ≈ power ×2, Ember ▲ ½), one EBBS (Ember ×2, Tide ½), one is calm. The gauge shows next round\'s flood — plan for it.</li>'
    + '<li><b>Harmony:</b> two cards of the same suit on your side of a pier sing for +3 power.</li>'
    + '<li><b>Clash:</b> END TURN and the Admiral plays, then each pier compares totals. The loser takes half the difference (rounded up) as damage. Piers clear, you draw back to 5.</li>'
    + '<li><b>Draft:</b> survive every 3rd round to draft 1 of 3 new cards into your deck.</li>'
    + '<li><b>Keys:</b> 1–5 select a card, Q / W / E choose a pier, Enter ends the turn. Or click card, then pier. Hover a card to enlarge it.</li>'
    + '<li><b>Abilities:</b> Surge +2 on Flood, Anchor +2 on Ebb, some cards draw or heal when played.</li>'
    + '</ul><button class="big-btn start-btn" data-action="close-rules">BACK TO THE SHORE</button></div></div>';
}

export function render(game, root) {
  const hand = game.player.hand.map((inst, i) => cardHtml(game, inst, {
    handIndex: i,
    keyHint: String(i + 1),
    selected: game.selected === i,
    unaffordable: defOf(inst).cost > game.player.pearls,
  })).join('');
  const overlay = game.showRules ? rulesHtml()
    : game.screen === 'title' ? titleHtml(game)
    : game.screen === 'draft' ? draftHtml(game)
    : (game.screen === 'victory' || game.screen === 'defeat') ? endHtml(game)
    : '';
  root.innerHTML =
    '<div class="shore"><div class="sky"></div><div class="sea-glow"></div>'
    + '<header class="top-bar">'
    + '<div class="admiral-box"><div class="portrait admiral-portrait">⚓</div>'
    + '<div><div class="fighter-name">THE DROWNED ADMIRAL</div>'
    + '<div class="intent">' + esc(game.intent) + '</div></div>'
    + lifeHtml(game.admiral.life, 'ADMIRAL LIFE') + '</div>'
    + cardBackHtml(game.admiral.hand.length)
    + tideGaugeHtml(game)
    + '<div class="top-right"><div class="round-badge">ROUND <b>' + game.round + '</b></div>'
    + '<div class="deck-count">His deck: ' + game.admiral.deck.length + ' cards</div>'
    + '<div class="top-buttons"><button data-action="rules" title="Rules">? RULES</button>'
    + '<button data-action="mute" title="Sound on/off">' + (game.muted ? '🔇 MUTED' : '🔊 SOUND') + '</button></div></div>'
    + '</header>'
    + '<main class="board">' + [0, 1, 2].map((pier) => pierHtml(game, pier)).join('') + '</main>'
    + '<div class="log-strip">' + esc(game.log) + '</div>'
    + '<footer class="bottom-bar">'
    + '<div class="player-box"><div class="portrait player-portrait">🧭</div>'
    + '<div><div class="fighter-name">YOU, CAPTAIN</div>' + pearlsHtml(game.player)
    + '<div class="deck-count">Your deck: ' + game.player.deck.length + ' · discard: ' + game.player.discard.length + '</div></div>'
    + lifeHtml(game.player.life, 'YOUR LIFE') + '</div>'
    + '<div class="hand">' + hand + '</div>'
    + '<div class="turn-box"><button class="end-turn" data-action="end-turn"'
    + (game.phase !== 'play' || game.screen !== 'battle' ? ' disabled' : '') + '>END<br>TURN ⏎</button>'
    + '<div class="turn-hint">1–5 select · Q W E pier</div></div>'
    + '</footer>' + overlay + '</div>';
}
