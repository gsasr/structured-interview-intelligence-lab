# Model card

O experimento executou **Qwen2.5 1.5B** na tag `qwen2.5:1.5b`, usando **Ollama 0.30.11**. O [resultado bruto](../evaluation/final-qwen2-5-1-5b.json) registra o digest completo, a quantização declarada pelo runtime, os parâmetros, as saídas e a latência por chamada. [Cartão do modelo base](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct).

O adaptador chama `/api/chat` sem streaming, com temperatura 0, seed 42, contexto de 4096 tokens, limite de geração de 900 tokens, `think: false` e permanência de cinco minutos. Cada cenário corresponde a uma chamada independente, sem ferramentas. O esquema fecha os campos do JSON, com validação posterior de IDs, citações e perguntas. Uma resposta válida como JSON pode conter um ID inventado ou reproduzir incorretamente a fonte.

No teste final, o tempo total por chamada medido no cliente foi de 7,871 a 22,037 segundos. O P50 por vizinho superior foi 10,206 segundos. Houve 0/8 falhas de JSON ou esquema e 8/8 falhas nas verificações referenciais ou lógicas. Veja [comparação e exemplos](evaluation.md).

O modelo permanece como experimento local, com revisão humana obrigatória e entradas limitadas aos casos sintéticos versionados. O modelo e o laboratório não foram validados para uso em decisões reais de emprego.
