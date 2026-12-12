import { scenarios } from './data/cases.js';
import { baseline, excerpts, prepare, normalize } from './core.js';

const $ = id => document.getElementById(id);
const stages = ['Preparação', 'Entrevista assistida', 'Registro de evidências', 'Auditoria do processo'];
const sessions = new Map(scenarios.map(data => [data.id, {
  data: structuredClone(data), notes: {}, reviewed: {}, dismissed: {}
}]));
let step = 0;
let session = sessions.get(scenarios[0].id);

function element(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
}
const h = element;
const p = (text, className = '') => h('p', { class: className }, text);
const heading = text => h('h3', { class: 'section-heading' }, text);
const badge = (text, warning = false) => h('span', { class: 'tag' + (warning ? ' warn' : '') }, text);
const button = (text, onclick, secondary = false) =>
  h('button', { type: 'button', class: 'btn' + (secondary ? ' secondary' : ''), onclick }, text);
const list = (items, empty = 'Nenhum alerta pelas regras atuais.') => items.length
  ? h('ul', { class: 'audit-list' }, ...items.map(item => h('li', {}, item)))
  : p(empty, 'empty');
const section = (title, items, empty) => [heading(title), list(items, empty)];
function announce(text) { $('status').textContent = text; }
function go(index, ref) {
  step = index;
  render();
  (ref ? $('source-' + ref) : $('stage-title')).focus();
}

function link(ref) {
  return h('a', { href: '#source-' + ref, class: 'source-link', onclick: event => {
    event.preventDefault();
    go(1, ref);
  } }, 'Ver trecho ' + ref);
}

function field(label, id, value, options = {}) {
  const control = h(options.multiline ? 'textarea' : 'input', { id, name: id, maxlength: '500' });
  control.value = value;
  control.required = Boolean(options.required);
  if (options.changed) control.addEventListener('change', () => options.changed(control.value.trim()));
  return h('div', { class: 'field' }, h('label', { for: id }, label), control);
}

function preparation(data) {
  const roleFields = [
    ['role', 'Função fictícia'], ['context', 'Contexto organizacional'],
    ['responsibilities', 'Responsabilidades'], ['competencies', 'Competências observáveis']
  ];
  const form = h('form', { onsubmit: event => {
    event.preventDefault();
    const values = new FormData(form);
    const read = id => String(values.get(id) ?? '').trim();
    if (roleFields.some(([id]) => !read(id)) ||
        data.criteria.some(criterion => !read(criterion.id + '-label') || !read(criterion.id + '-expected'))) {
      announce('Preencha a função e os critérios com texto.');
      return;
    }
    for (const [id] of roleFields) data[id] = read(id);
    data.criteria = data.criteria.map(criterion => ({
      id: criterion.id, label: read(criterion.id + '-label'), expected: read(criterion.id + '-expected'),
      followUp: read(criterion.id + '-prompt'), cues: read(criterion.id + '-cues').split(',').map(normalize).filter(Boolean)
    }));
    render();
    $('edit-summary').focus();
    announce('Roteiro atualizado.');
  } },
  p('Use dados fictícios. Os termos de busca ajudam as regras a localizar trechos para revisão.'),
  ...roleFields.map(([id, label]) => field(label, id, data[id], { required: true })),
  ...data.criteria.map((criterion, index) => h('fieldset', {},
    h('legend', {}, 'Critério ' + (index + 1)),
    field('Critério observável', criterion.id + '-label', criterion.label, { required: true }),
    field('Evidência esperada', criterion.id + '-expected', criterion.expected, { required: true }),
    field('Pergunta do roteiro', criterion.id + '-prompt', criterion.followUp),
    field('Termos de busca separados por vírgula', criterion.id + '-cues', criterion.cues.join(', ')))),
  h('button', { class: 'btn', type: 'submit' }, 'Atualizar roteiro'));

  return [
    h('div', { class: 'grid' },
      h('div', { class: 'card' }, h('h3', {}, 'Função e responsabilidades'), p(data.role + ' · ' + data.responsibilities)),
      h('div', { class: 'card' }, h('h3', {}, 'Competências observáveis'), p(data.competencies))),
    h('details', { class: 'edit' }, h('summary', { id: 'edit-summary' }, 'Editar função e critérios'), form),
    heading('Roteiro estruturado'),
    h('ol', { class: 'criteria-list' }, ...prepare(data).map(criterion => h('li', { class: 'criteria-row' },
      h('h3', {}, criterion.label), p(criterion.question), p('Evidência esperada · ' + criterion.expected)))),
    h('div', { class: 'actions' }, button('Abrir entrevista', () => go(1)))
  ];
}

function activeFollowUps(result) {
  return result.followUps.filter(item => !session.dismissed[item.criterion])
    .map(item => ({ ...item, question: session.reviewed[item.criterion] || item.question }));
}

function interview(data, result, sources) {
  const turns = data.turns.map(turn => h('li', { class: 'turn' },
    h('h3', {}, badge(turn.id), turn.question),
    ...sources.filter(source => source.response === turn.id).map(source =>
      h('div', { id: 'source-' + source.id, class: 'quote', tabindex: '-1' },
        badge(source.id), h('blockquote', {}, source.quote))),
    field('Revisar pergunta ' + turn.id, 'question-' + turn.id, turn.question, {
      changed: value => { if (value) turn.question = value; }
    }),
    field('Nota de revisão ' + turn.id, 'note-' + turn.id, session.notes[turn.id] ?? '', {
      multiline: true, changed: value => { session.notes[turn.id] = value; }
    })
  ));
  const followUps = activeFollowUps(result);
  return [
    h('ol', { class: 'turns' }, ...turns),
    heading('Perguntas complementares para revisão'),
    ...(followUps.length ? followUps.map(({ criterion, question }) => {
      const label = data.criteria.find(item => item.id === criterion).label;
      return h('div', { class: 'review' }, h('h3', {}, label),
        field('Pergunta complementar · ' + label, 'followup-' + criterion, question, {
          changed: value => { session.reviewed[criterion] = value; }
        }),
        button('Dispensar sugestão · ' + label, () => {
          session.dismissed[criterion] = true;
          go(1);
          announce('Sugestão dispensada.');
        }, true));
    }) : [p('Nenhuma sugestão em aberto pelas regras atuais.', 'empty')]),
    h('div', { class: 'actions' },
      button('Aplicar revisão', () => { go(1); announce('Entrevista atualizada.'); }, true),
      button('Consultar evidências', () => go(2)))
  ];
}

function evidence(data, result, sources) {
  const byId = new Map(sources.map(source => [source.id, source]));
  return [
    ...section('Afirmações do rascunho', data.reports.map(report => h('span', {}, badge(report.id), report.text,
      result.unsupported.includes(report.id) ? ' · Suporte não localizado' : ' · Trecho correspondente localizado')),
    'Este cenário não tem afirmações no rascunho.'),
    heading('Trechos de suporte'),
    ...result.evidence.map(item => h('div', { class: 'criteria-row' },
      h('h3', {}, data.criteria.find(criterion => criterion.id === item.criterion).label),
      h('blockquote', { class: 'trace' }, item.quote), link(item.ref), p('Resposta ' + byId.get(item.ref).response))),
    ...(!result.evidence.length ? [p('Nenhum trecho localizado pelos termos atuais.', 'empty')] : []),
    ...section('Informações ausentes', data.criteria.filter(item => result.gaps.includes(item.id)).map(item => item.expected),
      'As regras localizaram trechos para todos os critérios.'),
    ...section('Contradições textuais', result.conflicts.map(ref => h('span', {}, link(ref), ' · ' + byId.get(ref).quote))),
    ...section('Questões que exigem esclarecimento', [
      ...activeFollowUps(result).map(item => item.question),
      ...(result.conflicts.length ? ['Qual registro confirma a data e explica a divergência entre os trechos?'] : [])
    ]),
    h('div', { class: 'actions' }, button('Abrir auditoria', () => go(3)))
  ];
}

function downloadAudit(data, result, sources) {
  const output = {
    schemaVersion: 1, mode: 'simulação com regras determinísticas', synthetic: true,
    scope: 'Qualidade do processo. Sem validação para decisões reais de emprego.',
    scenario: data, sources, audit: result,
    interviewer: { notes: session.notes, reviewed: activeFollowUps(result), dismissed: Object.keys(session.dismissed) }
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(output, null, 2)], { type: 'application/json' }));
  h('a', { download: data.id + '-auditoria.json', href: url }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  announce('Relatório gerado para download.');
}

function audit(data, result, sources) {
  const count = data.criteria.length - result.gaps.length;
  const question = id => id + ' · ' + data.turns.find(turn => turn.id === id).question;
  return [
    h('div', { class: 'card' }, h('h3', {}, count + ' de ' + data.criteria.length + ' critérios com trecho localizado'),
      p('Os indicadores descrevem a documentação produzida pelo processo. A classificação dos trechos exige revisão humana.')),
    ...section('Cobertura documental', data.criteria.map(item => h('span', {},
      badge(result.gaps.includes(item.id) ? 'Em aberto' : 'Trecho localizado', result.gaps.includes(item.id)), item.label))),
    ...section('Clareza das perguntas', result.unclear.map(question)),
    ...section('Perguntas potencialmente tendenciosas', result.bias.map(question)),
    ...section('Perguntas possivelmente complexas', result.complex.map(question)),
    ...section('Lacunas documentais', data.criteria.filter(item => result.gaps.includes(item.id)).map(item => item.expected)),
    ...section('Afirmações sem suporte localizado', data.reports.filter(report => result.unsupported.includes(report.id)).map(report => report.id + ' · ' + report.text)),
    ...section('Consistência entre transcrição e relatório', [
      ...result.conflicts.map(ref => h('span', {}, link(ref), ' · Trecho em conflito')),
      ...data.reports.filter(report => !result.unsupported.includes(report.id)).map(report => h('span', {},
        report.id + ' · Correspondência textual em ',
        link(sources.find(source => normalize(source.quote) === normalize(report.text)).id)))
    ]),
    ...section('Instruções indevidas na transcrição', result.injection.map(link)),
    h('div', { class: 'actions' }, button('Baixar relatório JSON', () => downloadAudit(data, result, sources)))
  ];
}

const intros = [
  'Revise a função, os critérios e o tipo de evidência esperada antes da conversa.',
  'Consulte o depoimento sintético, revise as perguntas e registre observações na sessão.',
  'Confira o vínculo entre cada evidência e a resposta original. Ausências ficam registradas como lacunas documentais.',
  'Confira a cobertura, os alertas e a consistência do rascunho com a transcrição.'
];
function render() {
  const data = session.data;
  $('scenario-context').textContent = data.role + ' · ' + data.context;
  $('steps').replaceChildren(...stages.map((title, index) =>
    h('button', { type: 'button', class: 'step', ...(index === step && { 'aria-current': 'step' }), onclick: () => go(index) },
      h('span', { class: 'step-num', 'aria-hidden': 'true' }, '0' + (index + 1)), title)));
  const content = [preparation, interview, evidence, audit][step](data, baseline(data), excerpts(data));
  $('panel').replaceChildren(h('h2', { id: 'stage-title', tabindex: '-1' }, stages[step]), p(intros[step], 'intro'), ...content);
}
$('scenario').append(...scenarios.map(item => h('option', { value: item.id }, item.id.slice(1) + ' · ' + item.title)));
$('scenario').addEventListener('change', event => {
  session = sessions.get(event.target.value);
  step = 0;
  render();
  announce('Cenário selecionado. Etapa de preparação.');
});
render();

async function showMetrics() {
  try {
    const response = await fetch('./data/recorded-metrics.json');
    if (!response.ok) throw new Error('metrics ' + response.status);
    const records = await response.json();
    const fmt = value => value === null ? '—' : new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 }).format(value);
    const measures = [['evidence', 'Evidências'], ['gaps', 'Lacunas'], ['followUps', 'Perguntas complementares'], ['unsupported', 'Afirmações sem suporte']];
    const columns = ['Tarefa', ...records.map(record => record.name)];
    const header = h('thead', {}, h('tr', {}, ...columns.map(value => h('th', { scope: 'col' }, value))));
    const rows = measures.map(([key, label]) => h('tr', {}, h('th', { scope: 'row' }, label),
      ...records.map(record => h('td', {}, fmt(record.metrics[key].precision) + ' / ' + fmt(record.metrics[key].recall)))));
    $('metrics').replaceChildren(h('div', { class: 'metric-card' }, h('table', {},
      h('caption', {}, 'Precisão / recall em execução registrada'), header, h('tbody', {}, ...rows))));
  } catch {
    $('metrics').replaceChildren(p('Resultados registrados indisponíveis nesta sessão.'));
  }
}
showMetrics();
