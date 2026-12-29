import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

const state = {
  reply: '',
  canMessage: true,
  sending: false,
  sent: false,
  editing: false,
};

let pillEl;
let sendBtn;
let glyphEl;
let textEl;
let hintEl;
let editBtn;
let editorEl;
let inputEl;
let editorSendBtn;
let statusEl;

function applyTheme(ctx) {
  if (!ctx) return;
  if (ctx.theme) {
    applyDocumentTheme(ctx.theme);
    document.documentElement.setAttribute('data-theme', ctx.theme);
  }
  if (ctx.styles?.variables) {
    applyHostStyleVariables(ctx.styles.variables);
  }
}

function showStatus(msg, ms = 2200) {
  statusEl.textContent = msg;
  statusEl.hidden = !msg;
  if (msg && ms > 0) {
    setTimeout(() => {
      if (statusEl.textContent === msg) statusEl.hidden = true;
    }, ms);
  }
}

function render() {
  if (!state.reply) {
    pillEl.hidden = true;
    editorEl.hidden = true;
    return;
  }

  if (state.editing && !state.sent) {
    pillEl.hidden = true;
    editorEl.hidden = false;
    return;
  }

  editorEl.hidden = true;
  pillEl.hidden = false;
  pillEl.classList.toggle('is-sent', state.sent);
  sendBtn.disabled = state.sending || state.sent;
  glyphEl.textContent = state.sent ? '✓' : '↳';
  textEl.textContent = state.reply;
  hintEl.hidden = state.sent;
  hintEl.textContent = state.canMessage ? 'Tab' : 'Copy';
  editBtn.hidden = state.sent;
  sendBtn.title = state.sent
    ? 'Sent'
    : state.canMessage
      ? 'Click or press Tab to send'
      : 'Click to copy';
}

function enterEdit() {
  if (state.sent || !state.reply) return;
  state.editing = true;
  inputEl.value = state.reply;
  editorSendBtn.disabled = !state.reply.trim();
  render();
  inputEl.focus();
  inputEl.select();
}

function exitEdit() {
  state.editing = false;
  render();
}

const app = new App({ name: 'Prompt Predict', version: '2.0.0' }, {});

async function sendText(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed || state.sending || state.sent) return;

  if (!state.canMessage) {
    try {
      await navigator.clipboard.writeText(trimmed);
      showStatus('Copied to clipboard.');
    } catch {
      enterEdit();
      showStatus('Clipboard unavailable — ready to copy.');
    }
    return;
  }

  state.sending = true;
  editorSendBtn.disabled = true;
  render();

  try {
    const res = await app.sendMessage({
      role: 'user',
      content: [{ type: 'text', text: trimmed }],
    });
    if (res?.isError) {
      showStatus('Host declined sending this message.');
      return;
    }
    state.reply = trimmed;
    state.sent = true;
    state.editing = false;
  } catch (err) {
    showStatus(`Send failed: ${err?.message || err}`, 3600);
  } finally {
    state.sending = false;
    editorSendBtn.disabled = !inputEl.value.trim();
    render();
  }
}

function setReply(value) {
  const text = String(value || '').trim();
  if (!text) return;
  state.reply = text;
  state.sent = false;
  state.editing = false;
  render();
}

function buildDom() {
  const wrap = document.createElement('div');
  wrap.className = 'wrap';

  pillEl = document.createElement('div');
  pillEl.className = 'pill';
  pillEl.hidden = true;

  sendBtn = document.createElement('button');
  sendBtn.type = 'button';
  sendBtn.className = 'pill-send';

  glyphEl = document.createElement('span');
  glyphEl.className = 'glyph';
  glyphEl.textContent = '↳';

  textEl = document.createElement('span');
  textEl.className = 'reply-text';

  hintEl = document.createElement('span');
  hintEl.className = 'pill-hint';
  hintEl.textContent = 'Tab';

  sendBtn.append(glyphEl, textEl, hintEl);
  sendBtn.addEventListener('click', () => sendText(state.reply));

  editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'pill-edit';
  editBtn.textContent = '✎';
  editBtn.title = 'Edit before sending (E)';
  editBtn.setAttribute('aria-label', 'Edit predicted reply');
  editBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    enterEdit();
  });

  pillEl.append(sendBtn, editBtn);

  editorEl = document.createElement('form');
  editorEl.className = 'pill-editor';
  editorEl.hidden = true;

  inputEl = document.createElement('input');
  inputEl.type = 'text';
  inputEl.className = 'pill-input';
  inputEl.placeholder = 'Edit reply and press Enter...';

  editorSendBtn = document.createElement('button');
  editorSendBtn.type = 'submit';
  editorSendBtn.className = 'editor-send';
  editorSendBtn.textContent = 'Send';

  editorEl.append(inputEl, editorSendBtn);

  inputEl.addEventListener('input', () => {
    editorSendBtn.disabled = !inputEl.value.trim();
  });
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      exitEdit();
    }
  });
  editorEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendText(inputEl.value);
  });

  statusEl = document.createElement('div');
  statusEl.className = 'status';
  statusEl.hidden = true;

  wrap.append(pillEl, editorEl, statusEl);
  document.body.appendChild(wrap);

  document.addEventListener('keydown', (e) => {
    if (state.editing || state.sent || !state.reply) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Tab' || e.key === 'Enter') {
      e.preventDefault();
      sendText(state.reply);
    } else if (e.key.toLowerCase() === 'e') {
      e.preventDefault();
      enterEdit();
    }
  });
}

buildDom();

// Register handlers BEFORE connect() so initial payload is never missed.
app.ontoolinput = ({ arguments: args } = {}) => {
  if (typeof args?.reply === 'string') setReply(args.reply);
};
app.ontoolresult = (result) => {
  if (typeof result?.structuredContent?.reply === 'string') {
    setReply(result.structuredContent.reply);
  }
};
app.onhostcontextchanged = (ctx) => applyTheme(ctx);

(async () => {
  try {
    await app.connect();
    applyTheme(app.getHostContext());
    state.canMessage = Boolean(app.getHostCapabilities()?.message);
    render();
  } catch (err) {
    showStatus(`Host connection unavailable: ${err?.message || err}`, 0);
  }
})();
