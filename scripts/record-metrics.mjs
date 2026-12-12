import { readFileSync, writeFileSync } from 'node:fs';

const sources = ['final-baseline.json', 'final-qwen2-5-1-5b.json'];
const columns = sources.map(file => {
  const data = JSON.parse(readFileSync(new URL('../evaluation/' + file, import.meta.url)));
  return { name: data.model?.name ?? 'Regras', metrics: data.summary.metrics };
});
writeFileSync(new URL('../site/data/recorded-metrics.json', import.meta.url), JSON.stringify(columns, null, 2) + '\n');
