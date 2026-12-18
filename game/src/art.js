// Card art and end-of-voyage honours: every creature gets its own
// silhouette glyph so cards read apart at thumbnail size, every
// ability gets a labelled tag, and a finished duel earns a grade.

export const CREATURE_GLYPHS = {
  imp: '👺', fox: '🦊', knight: '♞', phoenix: '🦅', turtle: '🐢',
  giant: '🗿', pixie: '🧚', singer: '🧜', rider: '🏄', jelly: '🪼',
  serpent: '🐍', whale: '🐋', sprite: '🌱', archer: '🏹', warden: '🌳',
  bloom: '🌸', oak: '🌲', colossus: '🦣', moth: '🦋', cat: '🐈',
  bard: '🎵', owl: '🦉', dragon: '🐉', titan: '☀️',
};

export function creatureGlyph(artKey) {
  return CREATURE_GLYPHS[artKey] || '✦';
}

const ABILITY_TAGS = {
  surge: '🌊 SURGE +2',
  anchor: '⚓ ANCHOR +2',
  draw: '🃏 DRAW 1',
  mend: '♥ MEND 2',
};

export function abilityTag(ability) {
  return ABILITY_TAGS[ability] || '';
}

// A captain's grade for the end screen: fast, harmonious, untouched
// victories earn the gold S; a defeat still grades the fight put up.
export function captainGrade(game) {
  const s = game.stats;
  const won = game.screen === 'victory';
  const score = s.damageDealt + s.harmony * 4 + s.biggestPier
    + Math.max(0, game.player.life) * 2 - game.round * 2;
  if (won && score >= 85) return { letter: 'S', title: 'LEGEND OF THE SHORE' };
  if (won && score >= 68) return { letter: 'A', title: 'MASTER OF THE TIDES' };
  if (won) return { letter: 'B', title: 'CAPTAIN OF THE TURNING SHORE' };
  if (s.damageDealt >= 14) return { letter: 'C', title: 'THE ADMIRAL REMEMBERS YOU' };
  return { letter: 'D', title: 'SAIL AGAIN, CAPTAIN' };
}
