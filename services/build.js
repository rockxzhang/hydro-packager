// services/build.js - write the Hydro package (bank/<owner>) + zip it
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

function writePackage(cfg, bankDir, owner, model) {
  const d = path.join(bankDir, String(owner));
  fs.mkdirSync(path.join(d, 'std'), { recursive: true });
  fs.mkdirSync(path.join(d, 'testdata'), { recursive: true });
  const tags = (cfg.tags || []).filter(t => t && t.trim());
  let tagBlock = '';
  for (const t of tags) tagBlock += '  - ' + JSON.stringify(t.trim()) + '\n';
  fs.writeFileSync(path.join(d, 'problem.yaml'),
`owner: ${owner}
title: ${JSON.stringify(model.title || '未命名')}
tag:
${tagBlock}nSubmit: ${cfg.nSubmit || 0}
nAccept: ${cfg.nAccept || 0}
`, 'utf8');
  fs.writeFileSync(path.join(d, 'problem_zh.md'), model.stmt || '', 'utf8');
  fs.writeFileSync(path.join(d, 'std', 'std.cpp'), model.ref || '', 'utf8');
  fs.writeFileSync(path.join(d, 'testdata', 'config.yaml'), `time: ${cfg.timeS || '1'}s\nmemory: ${cfg.memMb || '512'}m\n`, 'utf8');
  const cases = model.cases || [];
  cases.forEach((c, i) => {
    fs.writeFileSync(path.join(d, 'testdata', (i + 1) + '.in'), c.in, 'utf8');
    fs.writeFileSync(path.join(d, 'testdata', (i + 1) + '.out'), String(c.out).replace(/\n?$/, '\n'), 'utf8');
  });
  return d;
}

function zipFolder(srcDir, zipPath) {
  return new Promise((resolve, reject) => {
    const out = fs.createWriteStream(zipPath);
    const z = archiver('zip', { zlib: { level: 9 } });
    out.on('close', () => resolve(zipPath));
    z.on('error', reject);
    z.pipe(out);
    z.directory(srcDir, path.basename(srcDir));
    z.finalize();
  });
}
module.exports = { writePackage, zipFolder };
