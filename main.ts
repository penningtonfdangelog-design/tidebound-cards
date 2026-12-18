// Tidebound — Cards of the Turning Shore: ride the flood, pair suits for
// harmony, and sink the Drowned Admiral. A make.fun best-card-game entry.
// Node 22, standard library only. Copies game/ and screenshots/ beside this
// file into /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// dossier.json with the kit's vendored buildDossier, unchanged.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: dossier text, at most 4 screenshots of 256 KiB,
// and the game tree limits the gate enforces.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Tidebound dossier written to ' + join(out, 'dossier.json'));
} catch (err) {
  console.error('Tidebound dossier refused: ' + (err instanceof Error ? err.message : String(err)));
  process.exitCode = 1;
}
