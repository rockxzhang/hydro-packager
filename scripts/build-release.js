// scripts/build-release.js - build the installer into a version-named folder
// Each run bumps the release version (default V1.0.1000) and outputs to release/<version>/
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const relDir = path.join(__dirname, '..', 'release');
const verFile = path.join(relDir, 'version.json');
if (!fs.existsSync(relDir)) fs.mkdirSync(relDir, { recursive: true });

let cur = 1000;                       // 软件版本起始：V1.0.1000
try { cur = JSON.parse(fs.readFileSync(verFile, 'utf8')).current; } catch (e) {}
const n = cur;
fs.writeFileSync(verFile, JSON.stringify({ current: cur + 1 }));
const V = 'V1.0.' + n;
const out = path.join(relDir, V);

process.env.APP_VERSION = V;
// 运行 electron-builder：安装包名带版本号，输出到 release/<V>/
const cmd = 'npx electron-builder --win nsis ' +
  '-c.artifactName=Hydro题包打包器-${env.APP_VERSION}.${ext} ' +
  '-c.directories.output=' + out;
execSync(cmd, { stdio: 'inherit', env: process.env });

// 把说明文档 PDF 一并生成到该版本文件夹（需要本机有 Python + reportlab）
const pdfOut = path.join(out, 'Hydro题包打包器-' + V + '.pdf');
try {
  process.env.MANUAL_OUT = pdfOut;
  process.env.APP_VERSION = V;
  execSync('python make_manual.py', { cwd: path.join(__dirname, '..'), stdio: 'inherit', env: process.env });
  if (fs.existsSync(pdfOut)) console.log('PDF ->', pdfOut);
} catch (e) {
  console.log('（生成 PDF 失败，忽略：' + (e.message || e) + '）');
}
console.log('RELEASED', V, '->', out);
