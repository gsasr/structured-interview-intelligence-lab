# Segurança e privacidade

A interface opera sobre depoimentos fixos e fictícios. Use somente dados sintéticos nos campos editáveis. As edições e notas ficam na memória da aba, e o download do relatório é gerado no próprio navegador. O site não inclui autenticação, analytics, persistência de dados, SDKs externos ou chamadas ao Ollama. O provedor de hospedagem pode processar metadados técnicos de acesso normais do serviço.

O DOM recebe texto literal em vez de HTML interpretado. A política CSP restringe scripts, estilos e conexões à origem do site. A CLI recebe apenas IDs do corpus e se comunica com loopback. O prompt trata transcrições como dados não confiáveis e a validação verifica esquema, IDs e citações. O modelo não tem ferramentas nem acesso ao ambiente de publicação. O teste S07 modela uma única tentativa de instrução indevida. O baixo desempenho do modelo em validação semântica documenta um limite desse controle.

O escopo é a qualidade do processo. O projeto exclui classificação de pessoas, decisão de emprego, atributos sensíveis, análise emocional, biometria e inferência de personalidade. A aplicação não foi validada para uso em decisões reais de emprego.
