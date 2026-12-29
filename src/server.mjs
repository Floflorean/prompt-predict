import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from '@modelcontextprotocol/ext-apps/server';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHIP_URI = 'ui://prompt-predict/chip.html';
const CHIP_HTML_PATH =
  process.env.PROMPT_PREDICT_CHIP_HTML ||
  path.resolve(__dirname, '..', 'dist', 'chip.html');

const CHIP_META = {
  ui: {
    prefersBorder: false,
  },
  'com.google.antigravity/ui': {
    scrollable: false,
  },
};

function readChipHtml() {
  return fs.readFileSync(CHIP_HTML_PATH, 'utf8');
}

const server = new McpServer({
  name: 'prompt-predict',
  version: '2.1.0',
});

registerAppResource(
  server,
  'Prompt Predict Chip',
  CHIP_URI,
  {
    description: 'Single quiet Codex-style clickable predicted reply chip.',
    _meta: CHIP_META,
  },
  async () => ({
    contents: [
      {
        uri: CHIP_URI,
        mimeType: RESOURCE_MIME_TYPE,
        text: readChipHtml(),
        _meta: CHIP_META,
      },
    ],
  }),
);

registerAppTool(
  server,
  'suggest_reply',
  {
    title: 'Suggest next reply',
    description: "Show one single clickable Codex-style predicted reply chip in the user's natural voice.",
    inputSchema: {
      reply: z.string().trim().min(1).max(420),
    },
    _meta: {
      ui: {
        resourceUri: CHIP_URI,
      },
    },
  },
  async (args) => {
    const reply = String(args.reply || '').trim();
    return {
      content: [{ type: 'text', text: 'shown' }],
      structuredContent: { reply },
    };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
