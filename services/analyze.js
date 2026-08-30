// services/analyze.js - call the configured LLM to produce {title, stmt, ref, cases}
const cfg = require('./config');

async function callLLM(cfgObj, contentParts) {
  const body = {
    model: cfgObj.llmModel,
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: contentParts }],
    temperature: 0.2,
  };
  const res = await fetch(cfgObj.llmEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfgObj.llmApiKey },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('LLM HTTP ' + res.status);
  const data = await res.json();
  const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  const m = String(content || '').match(/\{[\s\S]*\}/);
  if (!m) throw new Error('LLM 未返回 JSON');
  const obj = JSON.parse(m[0]);
  if (!Array.isArray(obj.cases)) obj.cases = [];
  return obj;
}

const SYSTEM = `你是信息学奥赛出题助手。根据用户给的题目材料（图片/PDF/Word/Markdown 文本，其中数字可能因字体/截图丢失，需按题意合理推断），生成一道可提交的 Hydro 编程题。
只输出一个 JSON 对象，字段：
{
  "title": "题目名（若材料有则用材料中的名字，否则自拟）",
  "stmt": "Markdown 题目描述（含 题目描述/输入格式/输出格式/样例/数据范围；数据范围数字若丢失则合理重建）",
  "ref": "一份参考 C++ 解法源码（g++ -std=c++14；修正转义与 include；算法正确）",
  "cases": [ {"in":"输入的完整字符串","out":"该输入对应的正确答案"}, ... ]
}
cases 数量要与用户要求的测试点数一致（10 或 50），覆盖：最小边界、最大边界、特殊值、典型值、随机在界值；每个样例不超题目数据范围、不溢出参考程序类型；input/output 都是字符串，格式与【输入格式】【输出格式】严格一致，输出末尾带换行。
参考程序 ref 必须在所有 cases 上产出与 out 完全一致的输出（你生成的 out 就是正确答案，ref 也要做到一致）。不要输出 JSON 之外的任何内容。`;

async function analyze(cfgObj, fileInfo, testPoints) {
  const contentParts = [{ type: 'text', text: `请为下面这道题生成题包。要求生成 ${testPoints} 个测试点。\n题目材料：\n` + (fileInfo.text || '(图片，见下方)') }];
  if (fileInfo.b64) {
    contentParts.push({ type: 'image_url', image_url: { url: 'data:image/' + fileInfo.ext + ';base64,' + fileInfo.b64 } });
  }
  return callLLM(cfgObj, contentParts);
}
module.exports = { analyze };
