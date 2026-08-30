// services/config.js - persisted settings
const fs = require('fs');
const path = require('path');

const FNAME = 'config.json';
// 模型与账号内嵌默认值：终端用户无需配置。
// 真实密钥不在源码里：
//   1) 优先读环境变量 DEEPSEEK_API_KEY；
//   2) 其次读本地 gitignored 文件 services/secrets.local.js（不入库，供本机开发）；
//   3) 都没有则用占位符（开源仓库中的样子）。
let localApiKey = null;
try { localApiKey = require('./secrets.local.js'); } catch (e) { /* 开源环境无本地 key */ }
const DEEPSEEK_API_KEY = (process.env.DEEPSEEK_API_KEY || localApiKey || 'YOUR_DEEPSEEK_API_KEY');
const DEFAULTS = {
  ownerStart: 1000,        // owner 起始编号
  bankDir: '',             // 保存目录（应用会在其下自动建 bank/）
  tags: [''],              // 标签，默认一个输入框
  testPoints: 50,          // 生成测试点 10 / 50
  llmEndpoint: 'https://api.deepseek.com/v1/chat/completions',  // 固定：OpenAI 兼容
  llmApiKey: DEEPSEEK_API_KEY,   // 内嵌密钥（制作者填写）
  llmModel: 'deepseek-v4-flash-vision-exp',  // 固定模型名
  baseVersion: 1000,       // 版本号起始（显示为 V1.0.1000），每次打包 +1
  nSubmit: 0,
  nAccept: 0,
  timeS: '1',
  memMb: '512',
};

function file(dir) { return path.join(dir, FNAME); }

function load(dir) {
  try {
    const raw = JSON.parse(fs.readFileSync(file(dir), 'utf8'));
    return Object.assign({}, DEFAULTS, raw);
  } catch (e) {
    return Object.assign({}, DEFAULTS);
  }
}
function save(dir, cfg) {
  fs.writeFileSync(file(dir), JSON.stringify(Object.assign({}, DEFAULTS, cfg), null, 2), 'utf8');
  return true;
}
module.exports = { load, save, DEFAULTS };
