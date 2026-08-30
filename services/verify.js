// services/verify.js - compile the reference C++ with the bundled g++ and run every case
const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

function norm(s) { return String(s).replace(/\r\n/g, '\n').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim(); }

function verify(pkgDir, gxx, incDir, binDir) {
  const src = path.join(pkgDir, 'std', 'std.cpp');
  const exe = path.join(pkgDir, 'std', 'a.exe');
  const env = Object.assign({}, process.env, { PATH: [binDir, process.env.PATH].filter(Boolean).join(path.delimiter) });
  // compile
  let r = spawnSync(gxx, ['-O2', '-std=c++14', '-I', incDir, '-o', exe, src], { encoding: 'utf8', env });
  if (r.status !== 0) return { ok: false, total: 0, error: '编译失败: ' + (r.stderr || '').slice(0, 300) };
  let ok = 0, total = 0;
  for (let i = 1; ; i++) {
    const inp = path.join(pkgDir, 'testdata', i + '.in');
    const out = path.join(pkgDir, 'testdata', i + '.out');
    if (!fs.existsSync(inp) || !fs.existsSync(out)) break;
    total++;
    r = spawnSync(exe, [], { input: fs.readFileSync(inp), encoding: 'buffer', env, timeout: 4000 });
    if (r.error && r.error.code === 'ETIMEDOUT') { return { ok: false, total, error: 'case ' + i + ' 超时' }; }
    const got = norm(r.stdout ? r.stdout.toString('utf8') : '');
    const exp = norm(fs.readFileSync(out, 'utf8'));
    if (got === exp) ok++; else return { ok: false, total, error: 'case ' + i + ' 不一致' };
  }
  return { ok: ok === total && total > 0, total, error: '' };
}
module.exports = { verify };
