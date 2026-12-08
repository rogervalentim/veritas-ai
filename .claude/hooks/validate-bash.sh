#!/usr/bin/env bash
set -euo pipefail

COMMAND=$(cat | jq -r '.tool_input.command // empty')

# Bloqueia comandos destrutivos ou exposição de segredos
if echo "$COMMAND" | grep -E -q '(rm -rf /|git push.*--force|cat \.env|printenv)'; then
  echo "Bloqueado pelo hook de segurança: comando não permitido." >&2
  exit 2
fi

# Impede commits com Co-Authored-By
if echo "$COMMAND" | grep -E -q 'git commit.*Co-Authored-By'; then
  echo "Bloqueado: remova Co-Authored-By da mensagem de commit." >&2
  exit 2
fi

exit 0