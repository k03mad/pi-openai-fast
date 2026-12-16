#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."

agent=$(mktemp -d "${TMPDIR:-/tmp}/pi-demo.XXXXXXXX")
trap 'rm -rf -- "$agent"' EXIT
export PI_CODING_AGENT_DIR="$agent"
unset OPENAI_API_KEY
printf '%s\n' '{"theme":"dark","quietStartup":true,"tuiMode":"fullscreen"}' > "$agent/settings.json"
printf '%s\n' '{"openai-codex":{"type":"oauth","access":"demo","refresh":"demo","expires":4102444800000}}' > "$agent/auth.json"

pi --offline --model openai-codex/gpt-6.3-astra --no-session --no-extensions --no-mcp --no-approve \
  --no-skills --no-context-files --no-prompt-templates -e ./index.ts -e ./demo/preview.ts
