// 收集页面上要注音的名字，给 pinyin.py 用。在仓库根目录运行。names：时期、州、郡国、治所、诸侯王；people：政权、君主、年号
const fs=require('fs');const f=[...fs.readFileSync('index.html','utf8').matchAll(/"data\/([^"?]+)[^"]*"/g)].map(m=>m[1]).filter(x=>x!=='text/fanti.js'&&!x.startsWith('text/pinyin'));
const X=new Function(f.map(x=>fs.readFileSync('data/'+x,'utf8')).join('\n')+'\nreturn {ERAS,PERIODS,REGIMES,MORE,XIA_KINGS,MOVES,HOLDS}')();
const S=new Set(['千秋舆图']);for(const p of X.PERIODS)S.add(p.name);
for(const e of Object.values(X.ERAS)){S.add(e.name);for(const g of [...e.groups,...(e.snaps||[]).flatMap(s=>s.groups||[])])if(!/的/.test(g.name))S.add(g.name);for(const u of e.units){S.add(u.name);for(const a of Object.values(u.as||{}))S.add(a[0]);for(const a of u.names||[])S.add(a[1]);S.add(u.seat.name);if(u.king)S.add(u.king)}}
for(const m of Object.values(X.MOVES).flat())if(m.seat)S.add(m.seat.name);
const P=new Set();for(const r of [...X.REGIMES,...X.MORE.reigns]){P.add(r.name);for(const k of [...r.rulers,...r.eras])P.add(k[0]);
  const T=X.MORE.titles;for(const [n] of r.rulers){const t=T.one[`${r.name}/${n}`]||(T.by[r.name]&&!/[王帝]/.test(n)?T.by[r.name]+n:'');if(t)P.add(t)}}   // 补了身份的写法（src/reign.js 的 titled）
for(const h of Object.values(X.HOLDS).flat())if(h.who)P.add(h.who);   // 各地的割据（data/holds）
for(const n of X.XIA_KINGS.names)P.add(n);
console.log(JSON.stringify({names:[...S],people:[...P].filter(n=>!S.has(n))}))
