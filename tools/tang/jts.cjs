// 把《旧唐书·地理志》四卷拆成 道 → 州 → 第一个县、旧领、天宝数字。node jts.cjs > jts.json 时只输出 JSON；加 -v 看摘要
const fs = require('fs'); const out = [];
const NUM = '[一二三四五六七八九十百千萬零〇]+';
for (const v of [38, 39, 40, 41]) { const pg = JSON.parse(fs.readFileSync(`wiki/wikisource-舊唐書_卷${v}.json`, 'utf8')); let dao = '', t = pg.text;
  const parts = t.split(/^(==+[^=\n]+==+)\s*$/m);
  for (let i = 1; i < parts.length; i += 2) { const h = parts[i], lv = h.match(/^=+/)[0].length, name = h.replace(/=/g, '').trim(), body = parts[i + 1];
    if (lv === 2) { dao = name; continue; }
    const paras = body.split(/\n+/).map(s => s.trim()).filter(Boolean), head = paras[0] || '';
    const xian = paras.slice(1).map(p => p.match(/^\{\{專\|\{\{\+\|([^}|]+)\}\}\}\}/)?.[1]).filter(Boolean);
    const m = k => head.match(new RegExp(k + '領縣(' + NUM + ')(?:，戶(' + NUM + '))?(?:，口(' + NUM + '))?'));
    const xq = (paras.slice(1).find(p => /^\{\{專\|\{\{\+\|/.test(p)) || '').replace(/\{\{專\|\{\{\+\|([^}|]+)\}\}\}\}/g, '$1').replace(/\{\{YL\|([^}]*)\}\}/g, '$1').replace(/\{\{!\|([^{}|]*)\|[^{}]*\}\}/g, '$1').replace(/\{\{\*\|([^{}]*)\}\}/g, '$1').replace(/\{\{[^{}]*\}\}/g, '').replace(/[^\p{Script=Han}]/gu, '').slice(0, 12);
    out.push({ v, rev: pg.rev, dao, name, lv, head, xian, xq, old: m('舊')?.slice(1), tb: m('天寶')?.slice(1) });
  } }
if (process.argv[2] === '-v') { let d = ''; for (const o of out) { if (o.dao !== d) { d = o.dao; console.log('\n■', d, out.filter(x => x.dao === d).length); } process.stdout.write(`${o.name}(${o.xian[0] || '?'}${o.old ? '' : '·无旧领'}${o.tb ? '' : '·无天宝'}) `); } console.log('\n总数', out.length); }
else console.log(JSON.stringify(out));
