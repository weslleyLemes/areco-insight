# Discovery — Areco Insight

## Contexto

A plataforma descrita no desafio permite que empresas adaptem seu sistema de gestão por meio de telas, tabelas, consultas, relatórios, automações e permissões. Os usuários são analistas, gestores e consultores; não são necessariamente técnicos.

## Persona hipotética

**Mariana, 34 anos, analista de negócios.** Conhece processos e indicadores, precisa de respostas para decisões, mas não domina SQL nem necessariamente conhece a estrutura do banco. Depende de pessoas técnicas para consultas específicas. Esta persona foi criada para o exercício e não representa uma cliente real.

## Problema

Existe uma barreira entre a intenção de negócio e o acesso técnico aos dados: a pessoa sabe o que quer descobrir, mas não sabe traduzir essa intenção em tabelas, campos, relacionamentos e filtros.

## Hipótese

Se usuários de negócio formularem perguntas em linguagem natural e receberem consultas contextualizadas, explicadas e sujeitas a validação independente e aprovação humana, poderão reduzir a dependência de equipes técnicas sem perder controle e segurança.

## Jornada proposta

1. A pessoa descreve uma pergunta.
2. A IA identifica intenção, entidades e ambiguidades.
3. Se faltar critério, solicita esclarecimento.
4. A IA propõe SQL e explica os filtros.
5. O sistema valida sintaxe, tabelas, campos, permissões e limites.
6. A pessoa inspeciona e aprova ou descarta.
7. SQLite local executa a consulta somente após aprovação.
8. O resultado e os eventos ficam visíveis no histórico de sessão.

## Métricas experimentais

São metas hipotéticas para validação futura, não resultados alcançados:

- Reduzir em 50% o tempo de elaboração de consultas.
- Aumentar a taxa de consultas aprovadas sem correção.
- Zero execuções sem aprovação explícita.
- Zero execução de SQL inválido.
- Aumentar a compreensão dos usuários sobre os dados consultados.

## Referências conceituais

- **Snowflake Cortex Analyst:** referência para perguntas em linguagem natural sobre uma camada semântica. Aprendizado: semântica de negócio deve contextualizar a geração.
- **Microsoft Power BI Copilot:** referência para exploração de dados e filtros em linguagem natural. Aprendizado: explicar quais campos e filtros sustentam a resposta.
- **ThoughtSpot Spotter:** referência para aproximar conceitos de negócio da estrutura física dos dados. Aprendizado: termos familiares devem mapear para entidades e métricas definidas.
- **OWASP GenAI Security:** referência para riscos de prompt injection, excesso de autonomia e exposição de dados. Aprendizado: o modelo não deve ser a autoridade de segurança nem receber autonomia de execução.

Essas referências são conceituais; não foram realizadas entrevistas, benchmark empírico ou testes comparativos neste exercício.

## Fora do escopo

ERP e dados reais, escrita no banco, automações executáveis, construtor completo de telas, administração de infraestrutura, arquitetura multiagente e treinamento de modelo próprio.
