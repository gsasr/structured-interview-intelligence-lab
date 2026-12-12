import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const docs = (await readdir(new URL('../docs/', import.meta.url))).filter(file => file.endsWith('.md')).map(file => 'docs/' + file);
const files = ['README.md', 'site/index.html', ...docs];
const external = new Set();
const failures = [];
let checked = 0;
for (const file of files) {
  const body = await readFile(resolve(root, file), 'utf8');
  const anchors = new Set([...body.matchAll(/^#{1,6}\s+(.+)$/gm)].map(m => m[1].toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-')));
  for (const pattern of [/\]\(([^)]+)\)/g, /(?:href|src)="([^"]+)"/g]) {
    for (const [, link] of body.matchAll(pattern)) {
      if (link.startsWith('https://')) { external.add(link); continue; }
      if (link.startsWith('data:')) continue;
      const [path, fragment] = link.split('#');
      checked += 1;
      if (!path) {
        if (!anchors.has(fragment) && !body.includes('id="' + fragment + '"')) failures.push(file + ' → ' + link);
      } else if (!(await stat(resolve(root, dirname(file), path)).catch(() => null))) failures.push(file + ' → ' + link);
    }
  }
}
if (process.argv.includes('--external')) {
  await Promise.all([...external].map(async link => {
    try {
      const response = await fetch(link, { signal: AbortSignal.timeout(20000) });
      await response.body?.cancel();
      if (!response.ok) failures.push('HTTP ' + response.status + ' → ' + link);
      checked += 1;
    } catch (error) { failures.push(link + ' → ' + error.message); }
  }));
}
console.log(checked + ' referências verificadas.');
for (const failure of failures) console.error(failure);
if (failures.length) process.exitCode = 1;
