# Data card

Corpus inteiramente autoral e sintético em [cases.js](../site/data/cases.js). Inclui RH, operações, dados, comercial e projetos. Nenhum caso representa uma pessoa, uma vaga real ou um processo proprietário.

| Divisão | IDs | Uso |
| --- | --- | --- |
| Desenvolvimento | D01–D04 | Verificar formatos e comportamento das regras |
| Teste final e simulação | S01–S08 | Medir o desempenho congelado e explorar os mesmos cenários na demo |

Cada cenário inclui organização fictícia, responsabilidades, competências, critérios, duas respostas segmentadas e, quando aplicável, afirmações de rascunho para revisão. Os casos abrangem relatos completos, incompletos, vagos, contraditórios e potencialmente enganosos, incluindo uma atribuição causal insuficiente e uma instrução indevida no depoimento.

As [referências](../evaluation/reference.json) e a [rubrica](../evaluation/follow-up-rubric.json) foram versionadas com o corpus no commit local `f848f3b`, antes da obtenção das previsões. Os arquivos de resultado registram SHA-256 das versões lidas. Os rótulos representam julgamento de uma única anotação de laboratório, sem medição de concordância entre avaliadores. Os cenários finais foram isolados dos de desenvolvimento e publicados com as referências para reprodução. Eles são conhecidos publicamente e não servem como teste cego futuro.
