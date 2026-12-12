# Arquitetura

A camada pública é uma aplicação estática HTML, CSS e módulos JavaScript. O GitHub Pages recebe somente `site/` pelo workflow de validação e publicação. A aplicação usa os oito cenários públicos do corpus versionado, estado de revisão em memória por cenário e exportação local do relatório JSON.

| Componente | Entrada | Saída |
| --- | --- | --- |
| Preparação | Função, contexto, responsabilidades, competências e critérios editáveis | Roteiro, perguntas e evidência esperada |
| Entrevista | Transcrição fictícia e critérios | Sugestões revisáveis e notas de sessão |
| Registro | Fragmentos, IDs de critérios e termos de busca | Citações, lacunas, divergências e pontos para esclarecimento |
| Auditoria | Transcrição, critérios e afirmações sintéticas do rascunho | Cobertura, alertas e relatório JSON |
| CLI Ollama | Caso versionado selecionado por ID | Inferência com validação de esquema e referências |
| Benchmarks | Referências pré-anotadas, regras ou Ollama | Saídas por caso e métricas versionadas |

`core.js` contém funções puras. `app.js` renderiza texto e guarda alterações da sessão. `model.mjs` usa `127.0.0.1:11434`, sem configuração de endpoint remoto. `evaluate.mjs` compara as respostas com referências em disco. `record-metrics.mjs` projeta as métricas registradas para a interface. A sugestão é recalculada com base nos critérios sem trecho e nas perguntas já feitas. A revisão humana permanece separada do resultado automático no JSON exportado.

Um ID como `R1.2` aponta para o segundo fragmento da resposta `R1` no cenário atual. As respostas são representadas como fragmentos separados por um espaço. O intervalo `[start, end)` usa unidades UTF-16 nesse texto completo. O navegador mostra o trecho e leva o foco à fonte. O modelo referencia os mesmos IDs, e a validação verifica se a citação consta literalmente no trecho identificado.

A regra de suporte textual compara afirmações do rascunho com trechos normalizados. Contradições são verificadas no campo declarado no cenário S05. As heurísticas de clareza, indução e complexidade emitem sinalizações de processo para revisão.
