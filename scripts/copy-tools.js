// scripts/copy-tools.js - copy the bundled mingw g++ toolchain into the app's tools/ before packaging
const fs = require('fs');
const path = require('path');
function cp(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) cp(s, d); else fs.copyFileSync(s, d);
  }
}
// candidate mingw sources (try several likely locations)
const candidates = [
  path.join(__dirname, '..', '..', 'gesp-bank', 'tools', 'mingw64'),   // <projectParent>/gesp-bank
  path.join(__dirname, '..', '..', 'Hydro', 'gesp-bank', 'tools', 'mingw64'),  // workspace: D:\Hydro\gesp-bank
  'D:\\Hydro\\gesp-bank\\tools\\mingw64',                              // migrated workspace
];
const DST = path.join(__dirname, '..', 'tools', 'mingw64');
if (fs.existsSync(path.join(DST, 'bin', 'g++.exe'))) {
  console.log('tools/mingw64 already present ->', DST);
} else {
  const SRC = candidates.find((c) => fs.existsSync(c));
  if (SRC) { cp(SRC, DST); console.log('copied mingw64 ->', DST); }
  else { console.log('WARN: no mingw64 source found; use system g++ or place tools/mingw64'); }
}
