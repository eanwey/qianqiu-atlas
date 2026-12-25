// 收集页面上会出现的、要转成繁体的文字（古书引文除外），给 fanti.py 用。在仓库根目录运行
const fs=require('fs');const f=[...fs.readFileSync('index.html','utf8').matchAll(/"data\/([^"]+)"/g)].map(m=>m[1]).filter(x=>x!=='fanti.js');const X=new Function(f.map(x=>fs.readFileSync('data/'+x,'utf8')).join('\n')+'\nreturn {MORE,ERAS,SIMPLE,SOURCES,PERIODS,REGIMES,XIA_KINGS:typeof XIA_KINGS==="undefined"?null:XIA_KINGS,FIRST_ERA}')();
const B=fs.readFileSync('basemap.js','utf8');const S=new Set(),add=s=>{if(typeof s==='string'&&/\p{Script=Han}/u.test(s))S.add(s)};
for(const e of Object.values(X.ERAS)){for(const k of ['name','when','intro','top','unit','city','seat','atlas'])add(e[k]);add(e.capital?.name);for(const a of e.around||[])add(a[0]);for(const g of e.groups)add(g.name);for(const s of Object.values(e.shared)){add(s.say);for(const v of s.ev||[]){add(v[2]);if(v[0][0]==='w')add(v[1])}}
for(const u of e.units){for(const k of ['name','origin','textNote','king','zhou'])add(u[k]);add(u.seat.name);add(u.now.say);add(u.now.why);add(u.now.atlas);if(u.src[0]==='w')add(u.text);const evs=[...u.seat.ev,...(u.now.ev||[]),...(u.founded?.ev||[]),...u.now.spots.flatMap(s=>s.ev)];add(u.founded?.say);for(const s of u.now.spots){add(s.place);add(s.note)}for(const v of evs){add(v[2]);if(v[0][0]==='w')add(v[1])}}}
for(const r of X.REGIMES){add(r.name);for(const x of [...r.rulers,...r.eras]){add(x[0]);add(x[3]);if(x[4]!=='约')add(x[4])}}add(X.FIRST_ERA.ev);if(X.XIA_KINGS){add(X.XIA_KINGS.ev);X.XIA_KINGS.names.forEach(add)}
for(const s of Object.values(X.SOURCES)){add(s.title);add(s.by)}for(const p of X.PERIODS)add(p.name);
for(const m of B.matchAll(/"([^"]*\p{Script=Han}[^"]*)"/gu))add(m[1]);
for(const n of ['realm.js','realm-xihan.js','realm-sanguo.js','realm-xijin.js','realm-qin.js','realm-zhanguo.js','realm-chunqiu.js','realm-early.js'])for(const m of fs.readFileSync(n,'utf8').matchAll(/"name":"([^"]+)"/g))add(m[1]);
for(const s of ['app.js','index.html'])for(const l of fs.readFileSync(s,'utf8').split(/\r?\n/)){const c=l.replace(/^\s*\/\/.*$|\s\/\/ .*$/,'');for(const m of c.matchAll(/[^\x00-\x7f][^`'"<>]*/g))add(m[0])}
add(X.MORE.say);for(const n of X.MORE.years){add(n.short);add(n.say)}for(const r of X.REGIMES)for(const e of r.eras)add(e[5]);for(const g of [...X.MORE.states,...X.MORE.zhou])for(const f of g.facts)add(f[0]);
console.log(JSON.stringify([...S]))
