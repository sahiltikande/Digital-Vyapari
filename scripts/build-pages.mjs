// Builds the static GitHub Pages version: Demo Mode only, served from /Digital-Vyapari/.
import { execSync } from 'node:child_process';
import { copyFileSync, writeFileSync } from 'node:fs';

execSync('npx vite build --outDir dist-pages --emptyOutDir', {
  stdio: 'inherit',
  env: { ...process.env, GH_PAGES: 'true', VITE_DEMO_ONLY: 'true' },
});

// Single-page app: unknown paths fall back to the app; .nojekyll keeps files as-is.
copyFileSync('dist-pages/index.html', 'dist-pages/404.html');
writeFileSync('dist-pages/.nojekyll', '');
