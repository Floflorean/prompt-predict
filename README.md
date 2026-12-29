# Prompt Predict (`v2.1.0`)

Minimal Codex-style single next-reply prediction plugin for Antigravity.

After answering, the assistant always pauses to predict the **one** reply you'd actually type next (short or multi-sentence, up to 420 chars) and renders it as a quiet clickable chip right underneath the message:
- **Click** (or `Tab` / `Enter`) to send it straight into the chat.
- **✎** (or `E`) to edit it in place before sending (`Esc` cancels).
- **Multi-line wrapping** with no truncation, synced automatically to host light/dark themes.
- Zero hooks, zero side pane, zero external APIs. Disable anytime in Antigravity's Plugins manager.

## Install & Develop
```powershell
npm install
npm run build
npm test
npm run install-plugin
```
