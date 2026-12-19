<p align="center">
  <a href="https://github.com/k03mad/pi-cmd-btw">cmd-btw</a> · <a href="https://github.com/k03mad/pi-cmd-context">cmd-context</a><br>
  <a href="https://github.com/k03mad/pi-prompt-code-audit">prompt-code-audit</a> · <a href="https://github.com/k03mad/pi-prompt-codex-image">prompt-codex-image</a> · <a href="https://github.com/k03mad/pi-prompt-deps-rollout">prompt-deps-rollout</a><br>
  <a href="https://github.com/k03mad/pi-tool-background">tool-background</a> · <a href="https://github.com/k03mad/pi-tool-recall">tool-recall</a> · <a href="https://github.com/k03mad/pi-tool-reload">tool-reload</a> · <a href="https://github.com/k03mad/pi-tool-todo">tool-todo</a> · <a href="https://github.com/k03mad/pi-tool-web">tool-web</a><br>
  <a href="https://github.com/k03mad/pi-ui-bell">ui-bell</a> · <a href="https://github.com/k03mad/pi-ui-clean-copy">ui-clean-copy</a> · <a href="https://github.com/k03mad/pi-ui-edit">ui-edit</a> · <a href="https://github.com/k03mad/pi-ui-footer">ui-footer</a> · <a href="https://github.com/k03mad/pi-ui-rounded">ui-rounded</a> · <a href="https://github.com/k03mad/pi-ui-shell">ui-shell</a> · <a href="https://github.com/k03mad/pi-ui-sidebar">ui-sidebar</a> · <a href="https://github.com/k03mad/pi-ui-timer">ui-timer</a><br>
  <a href="https://github.com/k03mad/pi-session-name">session-name</a> · <a href="https://github.com/k03mad/pi-session-temp">session-temp</a><br>
  <a href="https://github.com/k03mad/pi-agents-md">agents-md</a> · <a href="https://github.com/k03mad/pi-config-backup">config-backup</a> · <strong><code>openai-fast</code></strong>
</p>

# Pi OpenAI Fast

Toggle [OpenAI fast mode](https://developers.openai.com/codex/speed/) in [Pi](https://pi.dev) with `/openai-fast`. Pi remembers your choice across sessions.

![Pi confirms “Fast mode on” and shows fast in the default footer](./screenshot.svg)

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
