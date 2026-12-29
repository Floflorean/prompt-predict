import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import readline from 'node:readline';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

test('stdio MCP server exposes only suggest_reply and serves offline chip resource', async () => {
  const serverPath = path.join(root, 'src', 'server.mjs');
  const child = spawn(process.execPath, [serverPath], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  const rl = readline.createInterface({ input: child.stdout });
  const pending = new Map();
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const msg = JSON.parse(trimmed);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  });

  let nextId = 1;
  const rpc = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      const timer = setTimeout(() => reject(new Error(`RPC timeout: ${method}`)), 5000);
      pending.set(id, (msg) => {
        clearTimeout(timer);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      });
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    });

  try {
    const init = await rpc('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'smoke-test', version: '2.1.0' },
    });
    assert.equal(init.serverInfo.name, 'prompt-predict');
    assert.equal(init.serverInfo.version, '2.1.0');

    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);

    const toolsRes = await rpc('tools/list');
    const tools = toolsRes.tools || [];
    assert.equal(tools.length, 1);
    assert.equal(tools[0].name, 'suggest_reply');
    assert.equal(tools[0]._meta?.ui?.resourceUri, 'ui://prompt-predict/chip.html');
    assert.equal(tools[0]._meta?.['com.google.antigravity/ui']?.entrypoints, undefined);

    const chipRead = await rpc('resources/read', { uri: 'ui://prompt-predict/chip.html' });
    const item = chipRead.contents[0];
    assert.equal(item.mimeType, 'text/html;profile=mcp-app');
    assert.equal(item._meta?.ui?.prefersBorder, false);
    assert.equal(item._meta?.['com.google.antigravity/ui']?.scrollable, false);
    assert.ok(item.text.includes('<!doctype html>'));
    assert.ok(!/<(?:script|link)[^>]+(?:src|href)\s*=\s*["']https?:\/\//i.test(item.text));

    const callRes = await rpc('tools/call', {
      name: 'suggest_reply',
      arguments: { reply: 'yep go ahead' },
    });
    assert.equal(callRes.content[0].text, 'shown');
    assert.deepEqual(callRes.structuredContent, { reply: 'yep go ahead' });

    const longReply = 'looks solid! now add dark mode polish, check the mobile spacing at 360px, and wire up the github actions build so we can test the apk right away on my phone without any manual steps.';
    const longRes = await rpc('tools/call', {
      name: 'suggest_reply',
      arguments: { reply: longReply },
    });
    assert.equal(longRes.content[0].text, 'shown');
    assert.deepEqual(longRes.structuredContent, { reply: longReply });
  } finally {
    rl.close();
    child.kill();
  }
});
