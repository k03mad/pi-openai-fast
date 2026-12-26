[cmd-btw](https://github.com/k03mad/pi-cmd-btw/blob/master/README.md) · [cmd-context](https://github.com/k03mad/pi-cmd-context/blob/master/README.md)\
[prompt-code-audit](https://github.com/k03mad/pi-prompt-code-audit/blob/master/README.md) · [prompt-codex-image](https://github.com/k03mad/pi-prompt-codex-image/blob/master/README.md) · [prompt-deps-rollout](https://github.com/k03mad/pi-prompt-deps-rollout/blob/master/README.md)\
[tool-background](https://github.com/k03mad/pi-tool-background/blob/master/README.md) · [tool-reload](https://github.com/k03mad/pi-tool-reload/blob/master/README.md) · [tool-subagent](https://github.com/k03mad/pi-tool-subagent/blob/master/README.md) · [tool-todo](https://github.com/k03mad/pi-tool-todo/blob/master/README.md) · [tool-web](https://github.com/k03mad/pi-tool-web/blob/master/README.md)\
[ui-bell](https://github.com/k03mad/pi-ui-bell/blob/master/README.md) · [ui-clean-copy](https://github.com/k03mad/pi-ui-clean-copy/blob/master/README.md) · [ui-edit](https://github.com/k03mad/pi-ui-edit/blob/master/README.md) · [ui-editor](https://github.com/k03mad/pi-ui-editor/blob/master/README.md) · [ui-footer](https://github.com/k03mad/pi-ui-footer/blob/master/README.md) · [ui-rounded](https://github.com/k03mad/pi-ui-rounded/blob/master/README.md) · [ui-shell](https://github.com/k03mad/pi-ui-shell/blob/master/README.md) · [ui-sidebar](https://github.com/k03mad/pi-ui-sidebar/blob/master/README.md)\
[session-memory](https://github.com/k03mad/pi-session-memory/blob/master/README.md) · [session-name](https://github.com/k03mad/pi-session-name/blob/master/README.md) · [session-temp](https://github.com/k03mad/pi-session-temp/blob/master/README.md)\
[agents-md](https://github.com/k03mad/pi-agents-md/blob/master/README.md) · [config-backup](https://github.com/k03mad/pi-config-backup/blob/master/README.md) · **`openai-fast`**

# [Pi OpenAI Fast](https://pi.dev/packages/@k03mad/pi-openai-fast)

Toggle [OpenAI fast mode](https://developers.openai.com/codex/speed/) in [Pi](https://pi.dev) with `/openai-fast`. Pi remembers your choice across sessions.

![Pi confirms “Fast mode on” and shows fast in the default footer](https://raw.githubusercontent.com/k03mad/pi-openai-fast/master/screenshot.svg)

## Install

```bash
pi install npm:@k03mad/pi-openai-fast
```

## Usage

Sign in with ChatGPT using `/login`, select a supported model, then run `/openai-fast`. Run the same command again to turn it off.

- When enabled, the extension requests `service_tier: "priority"` for `openai` and `openai-codex` models using OAuth. It leaves API key requests and other providers unchanged.
- Pi’s default footer shows `fast` on the extension status line. This means priority is requested, not that the server granted it. Custom footers can read the `openai-fast` status key.
- Availability depends on your plan and model. Fast mode can use more of your allowance or credits.

## Configuration

Fast mode is off by default. The command saves your preference in `~/.pi/agent/ext-config.json`:

```json
{
  "openai-fast": {
    "enabled": true
  }
}
```
