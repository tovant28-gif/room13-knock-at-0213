// Room 13: Knock at 02:13 — hand-in program (Node 22, standard library only).
// The playable game is the static site in game/ (open game/index.html in a
// desktop browser; it needs no network). This program copies game/ and the
// four screenshots/ into the output directory and writes dossier.json, the
// summary the make.fun judge reads, using the vendored kit library.
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Local play:   node serve.ts   (then http://localhost:8080)
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage the deliverable exactly as the grader will unpack it.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's gate: at most 4 screenshots of 256 KiB each and a
// bounded game/ tree, so a local run refuses anything the grader would.
const room13Caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, room13Caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('Room 13 dossier written:', join(outputDir, 'dossier.json'));
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Room 13 dossier refused:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
