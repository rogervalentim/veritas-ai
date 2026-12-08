---
name: apple-hig
description: Diretrizes de design baseadas no Apple Human Interface Guidelines (HIG) para aplicações profissionais desktop/web (referências: Xcode, Instruments, macOS System Settings). Ativar em qualquer tarefa de UI, CSS, layout ou criação de componentes.
---

# Apple HIG — Design System & Direção de Arte

## 1. Pilares Fundamentais (Apple Design)

1. **Clarity (Clareza):** Tipografia altamente legível em qualquer tamanho, ícones precisos (traço fino e uniforme, estilo SF Symbols / Lucide `strokeWidth={1.5}`), espaçamento generoso e ausência de ruído visual.
2. **Deference (Deferência):** A interface ajuda o usuário a compreender e controlar os dados do agente sem competir com o conteúdo. Superfícies sutis e camadas hierárquicas substituem caixas pesadas.
3. **Depth (Profundidade):** Camadas visuais distintas usando materiais translúcidos (`backdrop-blur`), elevação sutil e divisórias ultrafinas (`1px` com baixa opacidade) que comunicam hierarquia espacial.

## 2. Proibições Estritas (Zero AI Slop)

- **PROIBIDO** usar gradientes roxos, magenta ou ciano neon em fundos, botões ou títulos.
- **PROIBIDO** usar sombras coloridas ou efeitos de brilho (_glow_).
- **PROIBIDO** textos promocionais vagos ou emojis na interface do console.
- **PROIBIDO** sobrecarga de bordas grossas: prefira contraste de superfície e separadores sutis (`border-white/[0.08]` no dark / `border-black/[0.08]` no light).

## 3. Regras de Construção de Layout (macOS Pro-App Style)

1. **Tipografia Nativa Apple:**
   - Interface e títulos: pilha nativa Apple (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif`) com `tracking-[-0.015em]` em títulos e suavização `antialiased`.
   - Métricas, latência (`ms`), tokens, IDs e JSON: `"SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace` com `tabular-nums` obrigatório.
2. **Materiais e Camadas (Vibrancy):**
   - Sidebar esquerda com material translúcido sutil (`bg-zinc-900/75 backdrop-blur-xl` no dark ou `bg-zinc-100/80 backdrop-blur-xl` no light).
   - Área principal (`canvas`) sólida e limpa (`#000000` ou `#141416` no dark; `#FFFFFF` no light).
   - Inspetor direito elevado (`#1C1C1E` no dark; `#F5F5F7` no light).
3. **Geometria & Controles:**
   - Raios de borda consistentes e orgânicos: `rounded-[8px]` para controles/inputs, `rounded-[10px]` para cards internos e `rounded-[12px]` para painéis/modais.
   - Controles segmentados (_Segmented Controls_) estilo macOS para alternar abas e filtros de status.
4. **Cores Semânticas do Sistema Apple:**
   - Ação Primária / Execução ativa: Apple System Blue (`#0A84FF` dark / `#007AFF` light).
   - Aguardando Aprovação (HITL): Apple System Orange (`#FF9F0A` dark / `#FF9500` light).
   - Concluído / Aprovado: Apple System Green (`#30D158` dark / `#34C759` light).
   - Erro / Rejeitado: Apple System Red (`#FF453A` dark / `#FF3B30` light).
5. **Acessibilidade & Teclado:**
   - Anel de foco estilo macOS (`focus-visible:ring-2 focus-visible:ring-[#0A84FF]/60 focus-visible:outline-none`).
   - Suporte completo a VoiceOver/leitores de tela (`aria-live="polite"`) e atalhos exibidos com `<kbd>`.
