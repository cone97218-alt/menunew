import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const MODULE_ORDER = [
  'src/constants.js',
  'src/host.js',
  'src/store.js',
  'src/themes/engine.js',
  'src/themes/default-smart.js',
  'src/themes/jjwxc.js',
  'src/themes/weread.js',
  'src/themes/paper-book.js',
  'src/themes/kindle.js',
  'src/themes/bilibili.js',
  'src/themes/xiaohongshu.js',
  'src/themes/veil-atelier.js',
  'src/themes/ins-lux.js',
  'src/themes/x-timeline.js',
  'src/themes/ao3-archive.js',
  'src/themes/nature-journal.js',
  'src/themes/pica-comic.js',
  'src/themes/ph-hub.js',
  'src/core/tt-bridge.js',
  'src/core/parser.js',
  'src/core/search.js',
  'src/core/bookmarks.js',
  'src/core/floor-flags.js',
  'src/core/navigator.js',
  'src/core/batch-ops.js',
  'src/core/hot-reload.js',
  'src/ui/styles.js',
  'src/ui/modals.js',
  'src/ui/find-bar.js',
  'src/ui/row-actions.js',
  'src/ui/settings-drawer.js',
  'src/ui/panel.js',
  'src/ui/entries.js',
  'src/index.js',
];

const parts = MODULE_ORDER.map((rel) => {
  const full = path.join(rootDir, rel);
  const content = fs.readFileSync(full, 'utf8').replace(/^\uFEFF/, '');
  return `// === ${rel} ===\n${content.trim()}\n`;
});

const rawBody = parts.join('\n');
const buildHash = crypto.createHash('sha1').update(rawBody).digest('hex').slice(0, 8);
const builtAt = new Date().toISOString();

const bundle = `// ST-Catalog Bundle | build ${buildHash} | ${builtAt}
(function () {
  'use strict';
  const BUILD_HASH = '${buildHash}';

${rawBody}
})();
`;

fs.mkdirSync(distDir, { recursive: true });
const bundlePath = path.join(distDir, 'st-catalog.bundle.js');
const versionPath = path.join(distDir, 'version.json');

fs.writeFileSync(bundlePath, bundle, 'utf8');
fs.writeFileSync(
  versionPath,
  JSON.stringify({ buildHash, builtAt, file: 'dist/st-catalog.bundle.js' }, null, 2) + '\n',
  'utf8'
);

// Fail-fast syntax validation
execFileSync(process.execPath, ['--check', bundlePath], { stdio: 'inherit' });

const kb = (Buffer.byteLength(bundle, 'utf8') / 1024).toFixed(1);
console.log(`[build] OK -> dist/st-catalog.bundle.js (${kb} KB, hash ${buildHash})`);
