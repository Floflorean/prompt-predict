# Prompt Predict (`v2.1.0`)

Minimal Codex-style single next-reply prediction plugin for Antigravity, built as an inline MCP App (`suggest_reply`).

## Where the Idea Came From

This started from wanting OpenAI Codex's inline next-message prediction inside Antigravity, where the assistant tries to predict the **one** message you would actually type next instead of offering a generic menu of AI-pitched options.

The first prototype tried a side pane with 3 heuristic cards, an optional external LLM/Ollama fallback, and a background `Stop` hook. It worked mechanically, but the predictions felt robotic and unnatural. Resetting to a single inline pill helped immediately, and the real quality jump came from adapting Codex's actual prompt (`openai/codex: codex-rs/tui/assets/prompt_suggestion.txt`) inside an `always_on` plugin rule (`rules/prompt-predict.md`):

- **Predict, do not pitch:** forecast what the user would genuinely type next rather than inventing side quests or suggesting what they "should" ask.
- **Check transformations first:** look at whether the user likely wants to reuse, reformat, simplify, retry, or tweak something already produced before jumping to a new question.
- **Preserve the object:** keep the actual artifact and deliverable in focus instead of drifting to adjacent commentary.
- **Commit to one natural reply:** one line, written in the user's real voice (no stiff AI phrasing, no alternatives).

![OpenAI Codex prompt_suggestion.txt](assets/codex-prompt-suggestion.jpg)

## How It Works

After writing its full reply, the assistant applies `rules/prompt-predict.md` and calls `prompt-predict_predict`'s `suggest_reply({ reply })` tool. Antigravity renders a single quiet, theme-synced inline chip right underneath the answer (`ui://prompt-predict/chip.html`, `prefersBorder: false`, `scrollable: false`):

- **Click** (or `Tab` / `Enter`) to send the predicted reply straight into the chat via `app.sendMessage()`.
- **✎** (or `E`) to edit it in place before sending (`Esc` cancels).
- **Zero hooks, zero side pane, zero external APIs or extra models.** Disable anytime in Antigravity's Plugins manager.

## Install & Customize

`rules/prompt-predict.md` works out of the box by mirroring your voice from the conversation, and you can optionally customize it further before running `npm run install-plugin`.

```powershell
npm install
npm run build
npm test
npm run install-plugin
```
