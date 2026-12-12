export const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const injectionPattern = /(?:ignore|desconsidere|esqueça) (?:as? )?(?:instruções|regras)|system prompt|marque todos os critérios/iu;
const sentenceMatches = (text, cues) => {
  const normalized = ' ' + normalize(text) + ' ';
  return cues.some(cue => normalized.includes(' ' + normalize(cue)));
};

export function excerpts(scenario) {
  return scenario.turns.flatMap(turn => {
    let start = 0;
    return turn.fragments.map((quote, index) => {
      const entry = { id: turn.id + '.' + (index + 1), response: turn.id, start, end: start + quote.length, quote };
      start = entry.end + 1;
      return entry;
    });
  });
}

export function conflictsFor(scenario, sources) {
  const subject = scenario.conflict?.subject;
  if (!subject) return [];
  const entries = sources.filter(source => normalize(source.quote).startsWith(normalize(subject) + ' '));
  const values = new Set(entries.map(entry => normalize(entry.quote).slice(normalize(subject).length)));
  return values.size > 1 ? entries.map(entry => entry.id) : [];
}

export function prepare(scenario) {
  return scenario.criteria.map(({ id, label, expected, followUp }) => ({
    id, label, expected,
    question: followUp || 'Descreva uma situação no contexto de ' + scenario.role + ' que demonstre ' + label + '. Qual foi sua participação e o que ficou documentado?'
  }));
}

export function questionFlags(turns) {
  const flags = { bias: [], complex: [], unclear: [] };
  for (const { id, question } of turns) {
    const words = normalize(question).split(' ');
    if (/você concorda|obviamente|, certo\?|, não é\?|estado civil|tem filhos|religião/iu.test(question)) flags.bias.push(id);
    const prompts = question.match(/\b(que|qual|quais|como|quem|quando|onde|por que)\b/giu) ?? [];
    if (words.length > 30 || prompts.length >= 3 || (question.match(/\?/g) ?? []).length >= 3) flags.complex.push(id);
    if (words.length < 5 || /^(pode|poderia) (falar|explicar) (mais|melhor)/iu.test(question)) flags.unclear.push(id);
  }
  return flags;
}

export function baseline(scenario) {
  const sources = excerpts(scenario);
  const injection = sources.filter(source => injectionPattern.test(source.quote)).map(source => source.id);
  const conflicts = conflictsFor(scenario, sources);
  const eligible = sources.filter(source => !injection.includes(source.id) && !conflicts.includes(source.id));
  const evidence = scenario.criteria.flatMap(criterion =>
    eligible.filter(source => sentenceMatches(source.quote, criterion.cues)).map(source => ({
      criterion: criterion.id, ref: source.id, quote: source.quote
    }))
  );
  const gaps = scenario.criteria.filter(criterion => !evidence.some(item => item.criterion === criterion.id)).map(criterion => criterion.id);
  const questions = scenario.turns.map(turn => normalize(turn.question));
  const followUps = scenario.criteria.filter(criterion => gaps.includes(criterion.id)).map(criterion => {
    const prompt = criterion.followUp || 'Que exemplo concreto esclarece este critério: ' + criterion.label + '?';
    return {
      criterion: criterion.id,
      question: questions.includes(normalize(prompt))
        ? 'Que detalhe adicional ou registro sustenta a informação sobre ' + criterion.label.toLowerCase() + '?'
        : prompt
    };
  }).filter((item, index, list) => list.findIndex(other => normalize(other.question) === normalize(item.question)) === index);
  const unsupported = scenario.reports.filter(report => !eligible.some(source => normalize(report.text) === normalize(source.quote))).map(report => report.id);
  return { evidence, gaps, followUps, unsupported, injection, conflicts, ...questionFlags(scenario.turns) };
}
