/**
 * Copy the Vite build into the repo root so GitHub Pages (main branch / root)
 * can serve the playable game with relative asset paths.
 */
import { cpSync, mkdirSync, rmSync, existsSync, readdirSync, readFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dist = join(root, 'dist');
const pagesAssets = join(root, 'assets');

if (!existsSync(dist)) {
  console.error('dist/ missing — run vite build first');
  process.exit(1);
}

// Remove previous root build artifacts (keep source, README, etc.)
if (existsSync(pagesAssets)) {
  rmSync(pagesAssets, { recursive: true, force: true });
}
const rootIndex = join(root, 'index.html');
if (existsSync(rootIndex)) {
  const html = readFileSync(rootIndex, 'utf8');
  if (html.includes('/assets/') || html.includes('./assets/')) {
    rmSync(rootIndex, { force: true });
  }
}

mkdirSync(pagesAssets, { recursive: true });

for (const entry of readdirSync(dist)) {
  const from = join(dist, entry);
  const to = join(root, entry);
  if (entry === 'assets') {
    cpSync(from, pagesAssets, { recursive: true });
  } else {
    cpSync(from, to, { recursive: true });
  }
}

// Keep the Pages deploy lean — drop source maps from the published root.
for (const file of readdirSync(pagesAssets)) {
  if (file.endsWith('.map')) unlinkSync(join(pagesAssets, file));
}

console.log('Synced dist/ → repo root for GitHub Pages');
