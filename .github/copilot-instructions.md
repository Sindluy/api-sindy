# Instruções do Copilot

- Este projeto é uma API Node.js com TypeScript, Fastify, PostgreSQL/Knex e LangGraph.
- Siga a organização existente em `src/routers`, `src/services`, `src/database` e `src/graph`.
- Use migrations Knex para mudanças no banco e respeite autenticação e permissões por condomínio.
- Preserve TypeScript estrito e os padrões existentes. Evite adicionar dependências sem necessidade.
- Ao alterar comportamento, atualize ou crie testes pertinentes e a documentação diretamente afetada.
- Execute os comandos a partir desta pasta: `npm run lint`, `npm run build` e `npm test`.
