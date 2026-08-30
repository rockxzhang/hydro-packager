// services/util.js - fs + helpers
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const IMG = ['png','jpg','jpeg','bmp','gif','webp'];
const DOC = ['pdf','docx','doc','md','txt','html','htm'];

function ensureBank(base) {
  // create <base>/bank
  const bank = path.join(base, 'bank');
  if (!fs.existsSync(bank)) fs.mkdirSync(bank, { recursive: true });
  return bank;
}
function openFolder(p) {
  if (!fs.existsSync(p)) return false;
  const cmd = process.platform === 'win32' ? 'explorer' : 'xdg-open';
  try { execFileSync(cmd, [p]); return true; } catch (e) { return false; }
}
function ext(name) { return path.extname(name || '').replace('.', '').toLowerCase(); }
function isImage(ext) { return IMG.includes(ext); }
function isDoc(ext) { return DOC.includes(ext); }
module.exports = { ensureBank, openFolder, ext, isImage, isDoc, IMG, DOC };
