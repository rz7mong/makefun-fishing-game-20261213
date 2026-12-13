// main.ts — build entry: copy game/ and screenshots/ into the output
// directory and write dossier.json from them. The output directory itself
// is never deleted (it may be a mount); only its entries are cleared, so
// repeated runs are byte-identical.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(output, { recursive: true });
for (const entry of readdirSync(output)) {
  rmSync(join(output, entry), { recursive: true, force: true });
}

for (const dir of ['game', 'screenshots']) {
  const src = join(here, dir);
  if (existsSync(src)) cpSync(src, join(output, dir), { recursive: true });
}

const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(output, 'dossier.json'), dossier);
console.log('dossier.json written to ' + output + ' (' + dossier.length + ' bytes)');
