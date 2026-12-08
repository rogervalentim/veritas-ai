Execute uma revisão completa antes do commit:

1. Rode `npm run typecheck` e `npm run lint`.
2. Rode `npm test` para validar a suíte Jest.
3. Acione os subagentes `design-auditor`, `code-reviewer` e `security-auditor` nos arquivos alterados.
4. Apresente um resumo objetivo das correções necessárias.
