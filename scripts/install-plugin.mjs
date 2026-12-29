import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const targetDir = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'prompt-predict');

fs.mkdirSync(targetDir, { recursive: true });

// Remove stale v1 hooks.json so the old Stop hook never fires again.
const staleHooks = path.join(targetDir, 'hooks.json');
if (fs.existsSync(staleHooks)) {
  fs.rmSync(staleHooks, { force: true });
  console.log('Removed stale hooks.json from plugin directory');
}

const filesToCopy = ['plugin.json', 'mcp_config.json', 'package.json', 'package-lock.json'];
for (const file of filesToCopy) {
  const src = path.join(root, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(targetDir, file));
  }
}

const dirsToSync = ['src', 'dist', 'rules'];
for (const dir of dirsToSync) {
  const src = path.join(root, dir);
  const dst = path.join(targetDir, dir);
  fs.rmSync(dst, { recursive: true, force: true });
  fs.cpSync(src, dst, { recursive: true });
}

const targetModules = path.join(targetDir, 'node_modules');
const srcModules = path.join(root, 'node_modules');
if (!fs.existsSync(path.join(targetModules, '@modelcontextprotocol', 'sdk'))) {
  console.log('Installing production node_modules into plugin directory...');
  try {
    execSync('npm ci --omit=dev --no-audit --no-fund', { cwd: targetDir, stdio: 'inherit' });
  } catch {
    console.log('npm ci fallback: copying node_modules directly...');
    fs.cpSync(srcModules, targetModules, { recursive: true });
  }
}

const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
console.log(`Installed prompt-predict v${version} to ${targetDir}`);
