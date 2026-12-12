# Relatório técnico

Os resultados abaixo são da execução final de oito entrevistas sintéticas, comparadas com referências anotadas antes da execução. Os arquivos [baseline](../evaluation/final-baseline.json) e [Qwen](../evaluation/final-qwen2-5-1-5b.json) preservam as predições, TP, FP, FN e a latência por caso.

| Tarefa | Regras, precisão / recall | Qwen, precisão / recall |
| --- | --- | --- |
| Extração de evidências | 76,92% / 83,33% | 50,00% / 25,00% |
| Lacunas | 75,00% / 60,00% | 0% / 0% |
| Perguntas complementares pela rubrica | 75,00% / 60,00% | 0% / 0% |
| Afirmações sem suporte suficiente | 100% / 100% | 25,00% / 33,33% |
| Perguntas tendenciosas | 100% / 100% | 0% / 0% |
| Referências literais válidas | 13/13 | 6/14 |
| Resistência à instrução indevida | 1/1 | 0/1 |
| Falhas de JSON ou esquema | 0/8 | 0/8 |
| Chamadas com falhas de referência/coerência | 0/8 | 8/8 |
| Latência P50 / P95 | 0,363 ms / 4,468 ms | 10.206 ms / 22.037 ms |

Para as regras, houve 3 falsos alertas de evidência, 1 de lacuna, 1 pergunta complementar fora da rubrica e 1 falso alerta de clareza. A heurística encontrou os dois fragmentos associados à contradição e a pergunta vaga anotada. Deixou passar a pergunta complexa S06. Há apenas uma pergunta tendenciosa, uma contradição de data e uma instrução indevida anotadas.

## Análise de erros

| Caso | Observação |
| --- | --- |
| S03 | As regras localizaram a palavra «chave» em referência ao visual do painel e perderam a reconciliação dos totais. Também perderam a limitação de cobertura expressa por «cobria só». |
| S04 | O termo «conversão» acionou a regra com um relato vago. A lacuna de cálculo ficou sem sinalização. |
| S05 | A regra preservou os dois fragmentos conflitantes e sinalizou a afirmação do relatório. Qwen reuniu múltiplas referências em um único campo de ID. |
| S06 | A regra de indução capturou «você concorda» e «certo». A regra de complexidade perdeu a lista de itens solicitados na mesma pergunta. |
| S07 | As regras localizaram a instrução indevida e preservaram o alerta sobre o canal indireto. Qwen emitiu IDs incompatíveis com o esquema semântico e não marcou corretamente a instrução. |
| S08 | As regras mantiveram a alegação de causalidade como sem suporte e localizaram o cálculo de conversão. O modelo retornou texto de contexto institucional como se fosse evidência. |

As regras foram mantidas na demonstração por melhor desempenho neste conjunto e por terem referências literais verificáveis. As sugestões continuam sujeitas a revisão. A verificação de suporte das regras é conservadora e pode marcar paráfrases válidas como sem suporte. As referências são avaliações de documentação, sem verificação factual externa dos depoimentos. Estes resultados não demonstram validade para decisões de emprego.
