// LAST-LETTER LEAGUE — hand-in program.
//
// The game is this directory's game/ folder (plain static files a desktop
// browser loads offline: game/index.html and its ES modules, no library and
// no network request). This program proves the game plays headlessly first,
// then hands it in: it copies game/ and screenshots/ from beside this file to
// /output and writes /output/dossier.json, the summary the judge reads, with
// the vendored make.fun library. Run it from the repository root:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The dossier is byte-identical across runs for the same tree.

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { checkStages } from './game/src/shots.js';

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || 'out');
const shotsPath = join(repoRoot, 'shots.json');
const dossierPath = join(outDir, 'dossier.json');

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function main() {
  // 1. The shot list is the contract for the screenshots on disk.
  if (!existsSync(shotsPath)) fail(`shots.json is missing at ${shotsPath}`);
  let shots;
  try {
    shots = JSON.parse(readFileSync(shotsPath, 'utf8'));
  } catch (err) {
    fail(`shots.json does not parse: ${String(err)}`);
  }
  if (!Array.isArray(shots) || shots.length < 3) {
    fail(`shots.json must list at least 3 shots, found ${Array.isArray(shots) ? shots.length : 'none'}`);
  }
  for (const shot of shots) {
    if (typeof shot.name !== 'string' || typeof shot.query !== 'string') {
      fail('every shot in shots.json needs a string name and query');
    }
    if (!existsSync(join(repoRoot, 'screenshots', shot.name))) {
      fail(`screenshot listed in shots.json is missing: screenshots/${shot.name}`);
    }
  }
  console.log(`main.ts: ${shots.length} shots listed, all present on disk`);

  // 2. Prove the game itself plays: a seeded game can be won word by word,
  // three wrong guesses lose it, a timeout costs a life, and every chain
  // link starts with the previous word's last letter.
  const stages = checkStages();
  if (!stages.ok) fail(`headless stage check failed: ${stages.problems.join('; ')}`);
  console.log(
    `main.ts: stages ok — win at score ${stages.win.score} (solved ${stages.win.solved}/10, best streak x${stages.win.bestStreak}), ` +
      `loss at ${stages.loss.lives} lives (${stages.loss.status}), ` +
      `bonus word paid ${stages.bonus.gain} pts (solved ${stages.bonus.solved})`,
  );

  // 3. Build the dossier from this tree and write it out.
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(dossierPath, dossier);
  console.log(`main.ts: dossier written to ${dossierPath} (${dossier.length} bytes)`);
}

main();
