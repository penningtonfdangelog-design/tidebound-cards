[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/penningtonfdangelog-design/tidebound-cards/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/penningtonfdangelog-design/tidebound-cards/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

# Tidebound — Cards of the Turning Shore

![Tidebound mid-battle: flood and ebb piers clash](screenshots/1-cover.jpg)

A complete original card duel for the make.fun best-card-game contest.
Out-play **The Drowned Admiral** across three piers while the tide turns
under your cards every round.

## How to play

- You and the Admiral start at 20 life, with a hand of 5 cards.
- Spend **Pearls** (3 in round 1, growing to 6) to play cards onto the
  West, Bell and East piers. Card cost is the pearl, power is the shield.
- **The tide turns:** each round one pier **FLOODS** (Tide ≈ power ×2,
  Ember ▲ ½), one **EBBS** (Ember ×2, Tide ½), and one is calm. The
  central gauge shows the flood, the ebb, and next round's flood.
- **Harmony:** two cards of the same suit on your side of a pier sing
  for +3 power.
- **END TURN:** the Admiral plays his hand (his intent is telegraphed),
  then each pier clashes — the difference in totals wounds the loser.
- Survive every 3rd round to **draft 1 of 3** new cards into your deck.
- Keys: `1–5` select a card, `Q/W/E` choose a pier, `Enter` ends the
  turn. Mouse: click a card, then a pier. Hover enlarges a card.
- Difficulty: Calm Sea or Storm (the Admiral gets an extra Pearl and
  always takes his best line). `?seed=` replays a deterministic shuffle.

## Layout

- `game/index.html` — static page, no network requests, desktop Chrome
- `game/src/cards.js` — the 24-card pool across Ember/Tide/Thorn/Star
- `game/src/state.js` — decks, piers, tide rotation, clash maths
- `game/src/ai.js` — the Admiral's intent and greedy play
- `game/src/render.js` — board, cards, title/draft/end screens
- `game/src/input.js` — mouse, keyboard and turn flow
- `game/src/audio.js` — synthesised WebAudio bleeps, no audio files
- `game/src/shots.js` — `?shot=cover|title|victory|defeat` staging
- `screenshots/` — four real renders, cover first
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` via the vendored kit library

Serve `game/` with any static server and open it in a browser to play.
