import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'dist');
fs.mkdirSync(outDir, { recursive: true });

const result = await esbuild.build({
  entryPoints: [path.join(root, 'ui', 'src', 'chip.js')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: true,
  write: false,
});

const jsBundle = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = fs.readFileSync(path.join(root, 'ui', 'src', 'chip.css'), 'utf8');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Prompt Predict</title>
  <style>${css}</style>
</head>
<body>
  <script>${jsBundle}</script>
</body>
</html>
`;

const outPath = path.join(outDir, 'chip.html');
fs.writeFileSync(outPath, html, 'utf8');
const bytes = Buffer.byteLength(html, 'utf8');
console.log(`Built ${outPath} (${(bytes / 1024).toFixed(1)} KB)`);
