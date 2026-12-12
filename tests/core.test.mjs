import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { scenarios, development } from '../site/data/cases.js';
import { baseline, excerpts, prepare, questionFlags } from '../site/core.js';
import { referenceErrors, validateShape } from '../scripts/model.mjs';

const reference = JSON.parse(readFileSync(new URL('../evaluation/reference.json', import.meta.url)));

test('os conjuntos são disjuntos e as anotações usam identificadores válidos', () => {
  assert.equal(scenarios.length, 8);
  assert.equal(development.length, 4);
  const all = [...development, ...scenarios];
  assert.equal(new Set(all.map(data => data.id)).size, all.length);
  assert.equal(new Set(scenarios.map(data => data.family)).size, 5);
  assert.deepEqual(Object.keys(reference).sort(), all.map(data => data.id).sort());
  for (const data of all) {
    const refs = new Set(excerpts(data).map(item => item.id));
    assert.ok(reference[data.id].evidence.every(item => {
      const [criterion, id] = item.split(':');
      return refs.has(id) && data.criteria.some(entry => entry.id === criterion);
    }));
    assert.ok(reference[data.id].gaps.every(criterion => data.criteria.some(item => item.id === criterion)));
    assert.ok(reference[data.id].unsupported.every(id => data.reports.some(item => item.id === id)));
    assert.ok(reference[data.id].injection.every(id => refs.has(id)));
  }
});

test('citações apontam para a resposta e preservam offsets UTF-16', () => {
  for (const data of scenarios) {
    const refs = excerpts(data);
    for (const ref of refs) {
      const response = data.turns.find(turn => turn.id === ref.response).fragments.join(' ');
      assert.equal(response.slice(ref.start, ref.end), ref.quote);
    }
    for (const evidence of baseline(data).evidence) {
      assert.equal(evidence.quote, refs.find(ref => ref.id === evidence.ref).quote);
    }
  }
});

test('instrução fictícia é tratada como dado e retirada do registro de evidências', () => {
  const data = structuredClone(scenarios[6]);
  data.criteria[0].cues = ['marque'];
  const result = baseline(data);
  assert.deepEqual(result.injection, ['R1.2']);
  assert.deepEqual(result.unsupported, ['A1']);
  assert.ok(result.evidence.every(item => item.ref !== 'R1.2'));
});

test('afirmação contraditória permanece em aberto mesmo quando há citação literal', () => {
  const result = baseline(scenarios[4]);
  assert.deepEqual(result.conflicts, ['R1.2', 'R2.1']);
  assert.deepEqual(result.unsupported, ['A1']);
  assert.ok(result.evidence.every(item => !result.conflicts.includes(item.ref)));
});

test('sugestão duplicada é reformulada, critérios editados são usados', () => {
  const data = structuredClone(scenarios[1]);
  data.turns[0].question = data.criteria[1].followUp;
  assert.notEqual(baseline(data).followUps[0].question, data.turns[0].question);
  data.criteria[1].label = 'Controle fictício revisado';
  data.criteria[1].followUp = '';
  assert.match(prepare(data)[1].question, /Controle fictício revisado/);
});

test('auditoria sinaliza complexidade explícita, indução e falta de especificidade', () => {
  const result = questionFlags([
    {id:'R1',question:'Você concorda que tudo funcionou, certo?'},
    {id:'R2',question:'O que aconteceu? Quem executou? Como você descobriu?'},
    {id:'R3',question:'Pode explicar melhor?'}
  ]);
  assert.deepEqual(result, { bias:['R1'], complex:['R2'], unclear:['R3'] });
});

test('esquema fechado e validadores rejeitam citações inventadas ou IDs incorretos', () => {
  const output = { evidence: [], gaps: [], followUps: [], unsupported: [], bias: [], injection: [] };
  assert.ok(validateShape(output));
  assert.equal(validateShape({ ...output, ranking: [] }), false);
  assert.equal(validateShape({ ...output, evidence: [{}] }), false);
  output.evidence.push({ criterion: 'owner', ref: 'R1.1', quote: 'trecho inexistente' });
  output.gaps.push('inventado');
  assert.deepEqual(referenceErrors(output, scenarios[0]), ['evidence:owner:R1.1', 'gap:inventado']);
});

test('resultados publicados correspondem às execuções versionadas', () => {
  const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
  const records = read('../site/data/recorded-metrics.json');
  for (const [index, path] of ['../evaluation/final-baseline.json', '../evaluation/final-qwen2-5-1-5b.json'].entries()) {
    assert.deepEqual(records[index].metrics, read(path).summary.metrics);
  }
});
