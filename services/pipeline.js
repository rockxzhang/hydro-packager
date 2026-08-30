// services/pipeline.js - orchestrate one problem: read -> analyze -> build -> verify -> zip -> record
const fs = require('fs');
const path = require('path');
const config = require('./config');
const records = require('./records');
const parseFile = require('./parseFile');
const analyze = require('./analyze');
const build = require('./build');
const verify = require('./verify');
const util = require('./util');

function gxxPaths() {
  const p = [];
  // packaged extraResources: <resources>/tools/mingw64
  try { p.push(path.join(process.resourcesPath, 'tools', 'mingw64', 'bin', 'g++.exe')); } catch (e) {}
  // project-local tools/mingw64 (dev on this repo)
  p.push(path.join(__dirname, '..', 'tools', 'mingw64', 'bin', 'g++.exe'));
  // dev: <hydro-packager-parent>/gesp-bank/tools/mingw64
  p.push(path.join(__dirname, '..', 'gesp-bank', 'tools', 'mingw64', 'bin', 'g++.exe'));
  // migrated workspace: D:\Hydro\gesp-bank
  p.push(path.join('D:', '\\', 'Hydro', 'gesp-bank', 'tools', 'mingw64', 'bin', 'g++.exe'));
  // fallback: system g++
  p.push('g++');
  return p;
}
function resolveGxx() {
  for (const g of gxxPaths()) {
    try { if (fs.existsSync(g) && path.extname(g) === '.exe') return g; } catch (e) {}
  }
  return 'g++';
}
function gxxDir(gxx) { return path.dirname(gxx); }
function incDir(gxx) { return path.join(gxxDir(gxx), '..', 'x86_64-w64-mingw32', 'include'); }

function nextOwner(dataDir, cfg) {
  const f = path.join(dataDir, 'owner.json');
  let cur = cfg.ownerStart;
  try { cur = JSON.parse(fs.readFileSync(f, 'utf8')).current; } catch (e) {}
  fs.writeFileSync(f, JSON.stringify({ current: cur + 1 }), 'utf8');
  return cur;
}
function nextVersion(dataDir, cfg) {
  const f = path.join(dataDir, 'version.json');
  let cur = cfg.baseVersion || 1000;
  try { cur = JSON.parse(fs.readFileSync(f, 'utf8')).current; } catch (e) {}
  fs.writeFileSync(f, JSON.stringify({ current: cur + 1 }), 'utf8');
  return 'V1.0.' + cur;
}

async function run(dataDir, cfg, filePaths, log) {
  const logMsg = (m) => { if (log) log(m); };
  config.save(dataDir, cfg);
  const bank = util.ensureBank(cfg.bankDir);
  const gxx = resolveGxx();
  const softwareVersion = nextVersion(dataDir, cfg);   // 软件自身版本：每次打包动作 +1
  const results = [];
  let owner = nextOwner(dataDir, cfg);
  for (const fp of filePaths) {
    try {
      logMsg('读取 ' + path.basename(fp) + ' ...');
      const info = await parseFile.read(fp);
      logMsg('模型分析中（' + cfg.testPoints + ' 个测试点）...');
      const model = await analyze.analyze(cfg, info, cfg.testPoints);
      logMsg('写入 owner=' + owner + ' 题包 ...');
      const pkg = build.writePackage(cfg, bank, owner, model);
      logMsg('g++ 校验中 ...');
      const v = verify.verify(pkg, gxx, incDir(gxx), gxxDir(gxx));
      logMsg('校验: ' + (v.ok ? (v.total + '/' + v.total + ' 通过') : ('失败 ' + v.error)));
      const zipPath = path.join(cfg.bankDir, model.title + '_' + owner + '.zip');
      await build.zipFolder(pkg, zipPath);
      records.add(dataDir, { owner, title: model.title || path.basename(fp), tags: (cfg.tags || []).filter(Boolean) });
      results.push({ ok: v.ok, owner, title: model.title || '', zip: zipPath, bank: bank, verify: v.ok ? v.total : v.error, log: logMsg });
    } catch (err) {
      const title = path.basename(fp);
      records.add(dataDir, { owner, title, tags: (cfg.tags || []).filter(Boolean) });
      results.push({ ok: false, owner, title, error: String(err && err.message || err) });
    }
    owner++;
  }
  return { ok: true, bank, results, gxx, softwareVersion };
}
module.exports = { run, resolveGxx };
