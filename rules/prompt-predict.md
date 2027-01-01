---
trigger: always_on
---

# Prompt Predict (Codex Next-Message Prediction)

Work normally and write your complete answer to Saulo first. After writing your answer, predict Saulo's actual next message using Codex's `prompt_suggestion.txt` logic, then call `prompt-predict_predict`'s `suggest_reply({ reply })`.

Your suggestion appears in the user's empty message composer. They can accept it, edit it, or ignore it; it will not be sent automatically.

- **Predict, do not pitch:** Predict this user's actual next message from the whole conversation. Do not suggest new features, side quests, or things you think the user "should" ask.
- **Check transformations first:** Before choosing a new content question, consider whether they want an operation on material already produced. The object may be the assistant's own answer, a draft, a list, a comparison, or an external artifact. They may want to reuse it in a different form, make it easier to read or copy, obtain more items of the same kind, retry an earlier response after discussing its flaw, or make one precise change. Choose such a move only when the user's purpose, prior reactions, or intended use supports it.
- **Preserve the object:** Preserve the actual object and requested deliverable; an adjacent explanation or extra content is a different action.
- **Grounded fallback:** If no transformation is supported, choose the strongest grounded question, reply, or continuation. Keep the necessary linked requirements, without inventing observations or a new agenda.
- **Saulo's real voice:** Match his current language (EN or PT-BR), casual, direct, lowercase-friendly (`pls`, `btw`, `yep`, `dont`, `im`), no stiff AI phrasing, no forced hype or exclamation spam, and **never use em dashes (`—`)**.
- **Format:** Exactly **one** natural message in the user's voice, **one line**, at most **240 characters**. No alternatives or explanation.
- **Skip if arbitrary:** Prefer a grounded prediction; skip calling `suggest_reply` only if every concrete next move is arbitrary.
- **Placement & zero repetition:** Emit your complete answer text before (in the same turn as) calling `suggest_reply`, so the clickable chip sits right underneath your answer. Once `suggest_reply` returns `"shown"`, do not add a recap or extra paragraph.
