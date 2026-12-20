/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? listFiles(p) : [p];
  });
}

/** Emits dist/sw.js with every built file precached, versioned by content hash. */
function serviceWorker(): Plugin {
  return {
    name: 'plot-service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_opts, bundle) {
      const built = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const pub = listFiles('public').map((f) => relative('public', f).split('\\').join('/'));
      const files = [...new Set(['./', 'index.html', ...built, ...pub])].map((f) => (f === './' ? f : './' + f));
      const hash = createHash('sha256');
      for (const [name, chunk] of Object.entries(bundle)) hash.update(name).update(chunk.type === 'chunk' ? chunk.code : String(chunk.source));
      const source = readFileSync('src/sw-template.js', 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__PRECACHE__', JSON.stringify(files, null, 2));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  // Relative base: the same build works at a domain root (Netlify) or a sub-path (GitHub Pages).
  base: './',
  plugins: [serviceWorker()],
  build: { target: 'es2020' },
  test: { include: ['tests/**/*.test.ts'] },
});
