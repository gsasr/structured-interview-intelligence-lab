# Structured Interview Intelligence Lab

[Português](#português) · [English](#english) · [Demonstração / Live demo](https://gsasr.github.io/structured-interview-intelligence-lab/)

## Português

Laboratório autoral de Gabriel Santa Rosa, executivo de RH, fundador da ValoraLab e Applied AI Builder. A Fase 8 do portfólio explora como melhorar a documentação e a auditoria de entrevistas profissionais com dados sintéticos.

A demonstração tem oito cenários em cinco famílias profissionais. Configure a função e os critérios, revise perguntas e respostas fictícias, abra a fonte de cada evidência e exporte a auditoria do processo em JSON. O produto foi **concebido para demonstração, sem validação para decisões reais de emprego**.

| Modo | Onde acontece |
| --- | --- |
| Inferência local real | CLI com Ollama em loopback, com o modelo instalado e saída estruturada |
| Processamento determinístico | Regras JavaScript executadas durante a interação |
| Resultados registrados | Métricas versionadas de execuções anteriores, exibidas com identificação |
| Simulação | Cenários e transcrições fictícios com edição e revisão na sessão |

### Reprodução

Pré-requisito da aplicação e dos testes: Node.js 24. Ollama 0.30.11 e `qwen2.5:1.5b` são a configuração de referência da avaliação. Os comandos abaixo funcionam no PowerShell usando `npm.cmd` e `npx.cmd` onde necessário.

```sh
npm ci
npm start
npm test
npm run test:links
npx playwright install chromium
npm run test:browser
```

Abra http://127.0.0.1:4173/ após iniciar o servidor em um terminal. Em outro terminal, com Ollama local em execução:

```sh
ollama pull qwen2.5:1.5b
npm run local -- S01 qwen2.5:1.5b
npm run evaluate -- baseline final
npm run evaluate -- qwen2.5:1.5b final
node scripts/record-metrics.mjs
```

Troque `final` por `dev` para avaliar o conjunto de desenvolvimento. A reprodução regrava o JSON do modo e da divisão selecionados. A inferência pode variar entre instalações e a latência depende da máquina. O comando local retorna código de erro quando há falha estrutural ou referencial. Com a aplicação servida e Chromium instalado, execute `node scripts/capture.mjs` para reproduzir as capturas e o vídeo.

### Documentação e evidências

- [Arquitetura](docs/architecture.md) e [segurança e privacidade](docs/security.md).
- [Data card](docs/data-card.md) e [model card](docs/model-card.md).
- [Protocolo de avaliação](docs/protocol.md), [relatório técnico e análise de erros](docs/evaluation.md).
- [Matriz de diferenciação](docs/differentiation.md).
- [Desktop](evidence/desktop.png), [mobile](evidence/mobile.png) e [vídeo demonstrativo](evidence/demonstracao.webm), capturados em Chromium.

## English

An independent lab by Gabriel Santa Rosa, HR Executive, ValoraLab Founder, and Applied AI Builder. Phase 8 explores how interviewers can produce consistent, traceable documentation and audit the interview process using synthetic data.

The public browser demo provides eight scenarios across five professional families, a configurable interview plan, reviewable follow-up questions, evidence links back to the transcript, and an exportable process audit. The lab **has not been validated for real employment decisions**.

The browser applies deterministic rules to fictional scenarios. The technical results shown there are recorded benchmark outputs. Live model inference is available separately through the local Ollama CLI, with schema and reference checks. The deterministic baseline performed better on the frozen final reference set and powers the public demo.

Use the commands in [Reprodução](#reprodução) to run the public simulator locally, reproduce the benchmark, check links, and test desktop and mobile Chromium. See the [technical evaluation](docs/evaluation.md) for the comparison, [architecture](docs/architecture.md) for runtime boundaries, and the [recorded demo](evidence/demonstracao.webm) for the four-stage workflow.
