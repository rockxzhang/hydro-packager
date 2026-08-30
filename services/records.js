// services/records.js - incremental local record list (owner / title / tag)
const fs = require('fs');
const path = require('path');
const FNAME = 'records.json';

function f(dir) { return path.join(dir, FNAME); }
function load(dir) {
  try { return JSON.parse(fs.readFileSync(f(dir), 'utf8')); } catch (e) { return []; }
}
function add(dir, rec) {
  const list = load(dir);
  const r = { owner: rec.owner, title: rec.title || '', tags: rec.tags || [], time: new Date().toISOString() };
  list.unshift(r);
  fs.writeFileSync(f(dir), JSON.stringify(list, null, 2), 'utf8');
  return list;
}
module.exports = { load, add };
