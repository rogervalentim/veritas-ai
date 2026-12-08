# Regras de Estilo de Código

- Use `interface` para props de componentes e `type` para uniões discriminadas (ex.: eventos SSE do agente).
- Separe lógica de streaming/estado (hooks e stores Zustand) da camada de apresentação (componentes TSX).
- Em componentes que renderizam chunks de streaming, isole o texto em um componente filho memoizado para evitar re-renderizar botões de feedback e cabeçalhos a cada token.
- Todo elemento interativo deve ser navegável via teclado e possuir rótulo acessível (`aria-label` quando não houver texto visível).
