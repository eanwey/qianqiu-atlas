// 《隋书·地理志》三卷 → 州、郡、统县数、户数、各县（带不带“帶郡”）；再对上“隋朝行政区划”表里郡和县的词条名。输出 sui/a.json
const fs = require('fs'), rd = f => JSON.parse(fs.readFileSync('wiki/' + f + '.json', 'utf8'));
const out = [];
for (const v of [29, 30, 31]) { const { rev, text } = rd('s-隋書_卷' + v); let zhou = '';
  for (const part of text.split(/\n(?===)/)) { const h = part.match(/^(=+)\s*(.+?)\s*=+/); if (!h) continue;
    if (h[1].length === 2) { zhou = h[2]; continue; }
    if (h[1].length !== 3 || !/郡$/.test(h[2])) continue;
    const body = part.slice(h[0].length), tong = body.match(/統縣([一二三四五六七八九十]+)，[戶戸]([一二三四五六七八九十百千萬]+)/), lead = body.split('\n').find(l => l.includes('統縣')) || '';
    const xian = body.split('\n').map(l => l.trim()).filter(l => l && !l.includes('統縣') && !/^[{<=_]/.test(l)).map(l => { const m = l.match(/^[　\s]*([^{（(　\s]+)\s*(?:\{\{\*\|([\s\S]*)\}\}\s*)?$/); return m && { name: m[1], note: m[2] || '' }; }).filter(Boolean);
    out.push({ vol: v, rev, zhou, name: h[2], tong: tong?.[0], lead: lead.replace(/^[　\s]+/, ''), xian }); } }
// 维基百科的表：郡 → 郡词条名，各县 → 县词条名
const T = rd('p-隋朝行政区划'), link = {}, rows = T.text.split('\n|-').slice(1);
for (const r of rows) { const ls = [...r.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)].map(m => [m[1].trim(), (m[2] || m[1]).trim()]), j = ls.find(l => /郡$/.test(l[1])); if (j) link[j[1]] = { jun: j[0], xian: ls.filter(l => /[县縣]$/.test(l[1])) }; }
fs.writeFileSync('sui/a.json', JSON.stringify({ out, link, wrev: T.rev }));
console.log('郡', out.length, '没有统县', out.filter(o => !o.tong).map(o => o.name).join(' '), '| 没有县', out.filter(o => !o.xian.length).map(o => o.name).join(' '));
console.log([...new Set(out.map(o => o.zhou))].map(z => z + out.filter(o => o.zhou === z).length).join(' '), '| 表里的郡', Object.keys(link).length);
console.log('带郡', out.filter(o => o.xian.some(x => /帶郡/.test(x.note))).length, '带郡不在第一', out.filter(o => o.xian.findIndex(x => /帶郡/.test(x.note)) > 0).map(o => o.name + ':' + o.xian.find(x => /帶郡/.test(x.note)).name).join(' '));
console.log(JSON.stringify(out[0]).slice(0, 600));
