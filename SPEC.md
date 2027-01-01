# Prompt Predict v2 — Spec

Codex-style single next-reply prediction for Antigravity.

- **One prediction per turn:** After writing the full answer, the assistant pauses to predict the *single* message the user would most naturally type next in their own voice, and calls `suggest_reply({ reply })`.
- **Inline quiet pill (`ui://prompt-predict/chip.html`):** Offline single-file MCP App (`esbuild` + `@modelcontextprotocol/ext-apps`) synced with host light/dark theme variables.
  - Click (or `Tab`/`Enter`) sends straight into the active chat via `app.sendMessage()`.
  - Hover pencil (`✎`) or `E` edits in place without layout jump (`Enter` sends, `Esc` cancels).
- **Zero background bloat:** No Side Pane app, no `Stop` hook, no transcript polling, no external API keys or Ollama needed.
- **Plugin-scoped rule (`rules/prompt-predict.md`):** Disabling the plugin turns the behavior off cleanly.
