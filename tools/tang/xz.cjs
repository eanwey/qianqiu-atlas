// 维基百科“唐朝行政区划”的表：每行 州（链接到哪个词条）、别称、州治所（链接到哪个词条）
const fs = require('fs'); const t = JSON.parse(fs.readFileSync('wiki/wikipedia-唐朝行政区划.json', 'utf8')).text;
const tab = t.slice(t.indexOf('==道州列表=='), t.indexOf('== 注释 =='));
const link = s => { const m = s.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/); return m ? [m[1].trim(), (m[2] || m[1]).trim()] : [null, s.replace(/\{\{efn[\s\S]*?\}\}/g, '').trim()]; };
const rows = []; let dao = '';
for (const row of tab.split(/\n\|-/)) { const cells = row.replace(/\{\{efn\|(?:[^{}]|\{\{[^{}]*\}\})*\}\}/g, '').split(/\n\||\|\|/).map(s => s.trim()).filter(s => s && !s.startsWith('+') && !s.startsWith('{|'));
  const d = cells.filter(c => /^rowspan/.test(c)); if (d.length) dao = link(d[0])[1]; const c = cells.filter(c => !/^rowspan/.test(c) && !c.startsWith('!'));
  if (c.length < 4) continue; const [zl, zn] = link(c[0]), [sl, sn] = link(c[2]); rows.push({ dao, zhou: zn, zlink: zl, alt: link(c[1])[1], seat: sn, slink: sl, n: c[3] }); }
module.exports = rows;
if (require.main === module) { console.log(rows.length, [...new Set(rows.map(r => r.dao))].join(' ')); console.log(rows.slice(0, 4), rows.filter(r => !r.zlink || !r.slink).length, '行缺链接'); }
