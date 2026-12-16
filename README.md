<p align="center">
  <a href="https://github.com/k03mad/pi-cmd-btw">btw</a>
  <a href="https://github.com/k03mad/pi-cmd-context">context</a>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-tool-background">background</a>
  <a href="https://github.com/k03mad/pi-tool-recall">recall</a>
  <a href="https://github.com/k03mad/pi-tool-todo">todo</a>
  <a href="https://github.com/k03mad/pi-tool-web">web</a>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-ui-bell">bell</a>
  <a href="https://github.com/k03mad/pi-ui-clean-copy">copy</a>
  <a href="https://github.com/k03mad/pi-ui-edit">edit</a>
  <a href="https://github.com/k03mad/pi-ui-footer">footer</a>
  <a href="https://github.com/k03mad/pi-ui-timer">timer</a>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-session-name">name</a>
  <a href="https://github.com/k03mad/pi-session-temp">temp</a>&thinsp;│&thinsp;<strong><code>fast</code></strong>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-config-backup">backup</a>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-prompt-code-audit">audit</a>
  <a href="https://github.com/k03mad/pi-prompt-codex-image">image</a>
</p>

# Pi OpenAI Fast

Toggle [OpenAI fast mode](https://developers.openai.com/codex/speed/) in [Pi](https://pi.dev) with `/openai-fast`. Pi remembers your choice across sessions.

![Pi confirms “Fast mode on” and shows fast in the default footer](./screenshot.png)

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
