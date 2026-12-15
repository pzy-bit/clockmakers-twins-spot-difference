// The Clockmaker's Twins — entry program (Node 22, standard library only).
// Hands in the offline spot-the-difference game under game/ plus its
// screenshots, and writes the judge's dossier with the vendored make.fun
// library. Play locally:  node serve.ts   then open http://localhost:8080
// Dry-run the hand-in:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });

// Only real screenshot images go to the judge — never placeholder files.
const shotsOut = join(out, 'screenshots');
mkdirSync(shotsOut, { recursive: true });
const shotsIn = join(here, 'screenshots');
if (existsSync(shotsIn)) {
  for (const name of readdirSync(shotsIn)) {
    if (/\.(jpe?g|png)$/i.test(name)) copyFileSync(join(shotsIn, name), join(shotsOut, name));
  }
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier written:', join(out, 'dossier.json'));
} catch (err) {
  if (err instanceof DossierError) console.error('dossier refused:', err.message);
  else console.error(err);
  process.exitCode = 1;
}
