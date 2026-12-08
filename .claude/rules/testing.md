# Padrões de Testes (Jest + Testing Library)

- Toda transição de estado na store Zustand (`idle` -> `streaming` -> `awaiting_approval` -> `completed` / `rejected`) deve ter cobertura de testes unitários.
- Teste o parser de eventos SSE com chunks fragmentados e malformados.
- Teste o fluxo de aprovação HITL garantindo que a edição de payload JSON inválido bloqueie o envio e exiba mensagem de validação.
