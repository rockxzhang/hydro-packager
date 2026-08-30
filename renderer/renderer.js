// renderer.js
const $ = (id) => document.getElementById(id);
const api = window.api;

function cfg() {
  return {
    ownerStart: +$('ownerStart').value || 1000,
    bankDir: $('bankDir').value,
    tags: [...document.querySelectorAll('#tagbox input')].map(i => i.value).filter(Boolean),
    testPoints: +((document.querySelector('input[name="tp"]:checked') || {}).value || 50),
  };
}

let filePaths = [];

async function init() {
  const c = await api.cfgLoad();
  $('ownerStart').value = c.ownerStart; $('bankDir').value = c.bankDir;
  document.querySelector('input[name="tp"][value="' + c.testPoints + '"]').checked = true;
  if (c.tags && c.tags.length) { fillTags(c.tags); } else { addTag(''); }
  showVersion();
  loadRecords();
}
async function showVersion() {
  const cur = await api.versionCurrent();
  $('curVer').textContent = 'V1.0.' + cur;
}

function fillTags(tags) {
  $('tagbox').innerHTML = '';
  tags.forEach(t => addTag(t));
}
function addTag(v) {
  const box = $('tagbox');
  const input = document.createElement('input');
  input.placeholder = '如 CSP-J'; input.value = v || '';
  box.appendChild(input);
}
$('addTagBtn').addEventListener('click', () => addTag(''));

$('pickDirBtn').addEventListener('click', async () => {
  const p = await api.pickDir(); if (p) { $('bankDir').value = p; await api.cfgSave(cfg()); }
});
$('pickFileBtn').addEventListener('click', async () => {
  filePaths = await api.pickFile();
  $('fileList').textContent = filePaths.length ? (filePaths.map(p => p.split(/[\\/]/).pop()).join(', ')) : '未选择';
  $('runBtn').disabled = !filePaths.length;
});

$('runBtn').addEventListener('click', async () => {
  if (!filePaths.length) return;
  await api.cfgSave(cfg());
  $('log').textContent = '开始...';
  $('runBtn').disabled = true;
  try {
    const res = await api.runBuild(cfg(), filePaths);
    $('log').textContent = '';
    if (res && res.results) {
      res.results.forEach(r => app(r));
      await api.recordsAdd; // no-op; records added server-side
    }
    loadRecords();
    showVersion();
    if (res && res.bank) $('log').textContent = '完成。题包位于：' + res.bank;
  } finally { $('runBtn').disabled = false; }
});

api.onLog((m) => { const lg = $('log'); lg.textContent += (lg.textContent === '（暂无）' ? '' : '\n') + m; lg.scrollTop = lg.scrollHeight; });

function app(r) {
  // append one row
}

async function loadRecords() {
  const list = await api.recordsLoad();
  const b = $('recBody'); b.innerHTML = '';
  list.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.owner}</td><td>${esc(r.title)}</td><td><span class="pill ${r.ok===false?'bad':'ok'}">${r.verify||r.error||''}</span></td><td>${esc((r.tags||[]).join(' · '))}</td>`;
    b.appendChild(tr);
  });
}
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
init();
