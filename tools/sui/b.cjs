// 治所：《隋书》写“帶郡”的那个县，没有写的取排在第一的县；和维基百科表里划线的县比一比。输出 sui/b.json（郡、治所、县词条名）
const fs = require('fs'), { out, link, wrev } = JSON.parse(fs.readFileSync('sui/a.json', 'utf8')), T = JSON.parse(fs.readFileSync('wiki/p-隋朝行政区划.json', 'utf8')).text;
const under = {}; for (const r of T.split('\n|-').slice(1)) { const j = [...r.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)].map(m => (m[2] || m[1]).trim()).find(n => /郡$/.test(n)), u = r.match(/<u>\s*\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/); if (j && u) under[j] = (u[2] || u[1]).trim(); }
const norm = s => s.replace(/[县縣]$/, '').replace(/[戸戶]/g, '户');
const variants = JSON.parse(fs.existsSync('sui/t2s.json') ? fs.readFileSync('sui/t2s.json', 'utf8') : '{}'), simp = s => variants[s] || s;
const res = out.map(o => { const i = Math.max(0, o.xian.findIndex(x => /帶郡/.test(x.note))), L = link[o.name] || Object.entries(link).find(([k]) => simp(k) === simp(o.name))?.[1]; let seat = o.xian[i].name;
  const hit = n => L?.xian.find(l => simp(norm(l[1])) === simp(n));
  if (!hit(seat)) for (const k of [1, 2, 3]) if (seat.length > k && hit(seat.slice(0, k))) { seat = seat.slice(0, k); break; }   // 维基文库这一行没有用注文的标记，县名后面连着注文
  const x = hit(seat); return { zhou: o.zhou, name: o.name, vol: o.vol, rev: o.rev, tong: o.tong, lead: o.lead, n: o.xian.length, seat, dai: /帶郡/.test(o.xian[i].note), first: o.xian[0].name, under: under[o.name] || (Object.entries(under).find(([k]) => simp(k) === simp(o.name)) || [])[1], jlink: L?.jun, xlink: x?.[0] }; });
fs.writeFileSync('sui/b.json', JSON.stringify(res)); fs.writeFileSync('sui/names.json', JSON.stringify([...new Set(res.flatMap(r => [r.name, r.seat, r.zhou, r.under, r.first].filter(Boolean)).concat(Object.keys(link), Object.values(link).flatMap(l => l.xian.map(x => norm(x[1])))))]));
const diff = res.filter(r => r.under && simp(norm(r.under)) !== simp(r.seat));
console.log('郡', res.length, '表里有这个郡', res.filter(r => r.jlink).length, '有治所县词条名', res.filter(r => r.xlink).length, '表里划线的和《隋书》取的不同', diff.length, diff.map(r => `${r.name}:${r.seat}/${r.under}`).join(' '));
console.log('表里没有的郡', res.filter(r => !r.jlink).map(r => r.name).join(' '));
