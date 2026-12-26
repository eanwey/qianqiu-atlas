// 自动规则没收的州：每个列出最像的一两句，人来挑。node cand.cjs 起 止
const fs = require('fs'); const { out, W, clean, simp: simp0 } = require('./m1.cjs');
const X2 = JSON.parse(fs.readFileSync('tx2.json', 'utf8')), TT = JSON.parse(fs.readFileSync('t2s-b.json', 'utf8')), simp = s => TT[s] ?? simp0(s);
const M = JSON.parse(fs.readFileSync('m2.json', 'utf8'));
const sents = t => clean(t).split(/[。；\n]/).map(s => s.trim()).filter(Boolean);
const res = [];
out.forEach((o, i) => { if (M[i].now) return; const r = o.row || {}, seat = M[i].seat, c = [];
  for (const [k, sp] of [['x', r.slink && W[r.slink]], ['x', X2[seat + '县']], ['z', r.zlink && W[r.zlink]]]) { if (!sp) continue;
    if (sp.dis) { sp.text.split('\n').filter(l => /^\*/.test(l) && /今/.test(l) && /唐|隋/.test(l)).slice(0, 2).forEach(l => c.push(['d', sp, clean(l).replace(/^\*+\s*/, '')])); continue; }
    const ss = sents(sp.text).filter(s => /今/.test(s) && s.length < 160);
    const pick = k === 'x' ? ss.slice(0, 2) : [ss.find(s => simp(s).includes(seat) && /治/.test(s)), ss.find(s => /唐|隋/.test(s) && /治/.test(s)), ss.find(s => /治/.test(s))].filter(Boolean).slice(0, 2);
    for (const s of new Set(pick)) c.push([k, sp, s]); }
  res.push({ i, name: o.name, seat, c }); });
fs.writeFileSync('cand.json', JSON.stringify(res.map(r => ({ ...r, c: r.c.map(([k, sp, s]) => ({ k, title: sp.title, rev: sp.rev, s })) }))));
const [a, b] = process.argv.slice(2).map(Number);
for (const r of res.slice(a, b)) console.log(`${r.i} ${r.name}(${r.seat})` + r.c.map(([k, , s], j) => `\n  ${j}${k} ${s.slice(0, 96)}`).join(''));
console.log('共', res.length);
