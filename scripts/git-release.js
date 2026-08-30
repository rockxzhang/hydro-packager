// scripts/git-release.js - one-command: commit source + build a versioned release folder
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
// find a usable node (prefer bundled portable node)
const nodeDir = path.join(ROOT, 'node-v20.18.0-win-x64');
if (fs.existsSync(path.join(nodeDir, 'node.exe'))) {
  process.env.PATH = nodeDir + path.delimiter + (process.env.PATH || '');
}
// mirrors (China) so downloads don't hit blocked hosts
process.env.ELECTRON_MIRROR = process.env.ELECTRON_MIRROR || 'https://npmmirror.com/mirrors/electron/';
process.env.ELECTRON_BUILDER_BINARIES_MIRROR = process.env.ELECTRON_BUILDER_BINARIES_MIRROR || 'https://npmmirror.com/mirrors/electron-builder-binaries/';
process.env.npm_config_registry = process.env.npm_config_registry || 'https://registry.npmmirror.com';

// current release version (before bump) — matches what npm run release will build
const verFile = path.join(ROOT, 'release', 'version.json');
let cur = 1000;
try { cur = JSON.parse(fs.readFileSync(verFile, 'utf8')).current; } catch (e) {}
const V = 'V1.0.' + cur;

// 1) commit source
execSync('git add -A', { cwd: ROOT, stdio: 'inherit' });
try {
  execSync('git commit -m "release ' + V + '"', { cwd: ROOT, stdio: 'inherit' });
} catch (e) {
  console.log('（没有可提交的改动，跳过 commit）');
}
// 2) build versioned release
execSync('npm run release', { cwd: ROOT, stdio: 'inherit', env: process.env });
console.log('=== git release done: ' + V + ' ===');
