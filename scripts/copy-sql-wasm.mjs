import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
const destDir = join(root, 'public');
const dest = join(destDir, 'sql-wasm.wasm');

if (existsSync(src)) {
  mkdirSync(destDir, { recursive: true });
  copyFileSync(src, dest);
  console.log('[runcode] Copied sql-wasm.wasm to public/sql-wasm.wasm');
} else {
  console.warn('[runcode] sql-wasm.wasm not found; skipping copy.');
}
