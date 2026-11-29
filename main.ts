// Lullock entry 2: hand the game in to the output directory.
//
// Copies game/ and screenshots/ from this repository into the output
// directory (the grader's /output, or MAKEFUN_OUTPUT_DIR outside the
// grader) and writes dossier.json there with buildDossier from
// vendor/makefun-game.ts, exactly as the task spec in the kit's RULES.txt
// describes.
//
// The output directory itself is never removed: in the grader /output is
// a mounted volume, and removing it fails with "Device or resource busy"
// and kills the run before anything is copied. Only the entries inside
// it are cleared, and the directory is created (recursively) when missing.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Create the output directory when it is missing; never remove it.
mkdirSync(outDir, { recursive: true });

// Clear only the entries inside the output directory, never the
// directory itself (the grader hands it empty; this only matters on a
// re-run against a directory that already holds an earlier hand-in).
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Lullock handed in: ${join(outDir, 'game')}, ${join(outDir, 'screenshots')}, dossier.json (${dossier.length} bytes)`);
