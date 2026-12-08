---
name: deploy
description: Use quando o usuário pedir deploy. Segue o checklist e a config em deploy-config.md.
disable-model-invocation: true
---
# Deploy

1. Confirme branch e ambiente com o usuário.
2. Rode testes e build; pare se algo falhar.
3. Execute o deploy conforme `deploy-config.md`.
4. Verifique o health check e reporte o resultado.
