// 收集页面上会出现的、要转成繁体的文字（古书引文除外），给 fanti.py 用。在仓库根目录运行
const fs=require('fs');const f=[...fs.readFileSync('index.html','utf8').matchAll(/"data\/([^"]+)"/g)].map(m=>m[1]).filter(x=>x!=='text/fanti.js');const X=new Function(f.map(x=>fs.readFileSync('data/'+x,'utf8')).join('\n')+'\nreturn {EVENTS,MORE,ERAS,SIMPLE,SOURCES,PERIODS,REGIMES,XIA_KINGS:typeof XIA_KINGS==="undefined"?null:XIA_KINGS,FIRST_ERA,MOVES}')();
const B=fs.readFileSync('map/basemap.js','utf8');const S=new Set(),add=s=>{if(typeof s==='string'&&/\p{Script=Han}/u.test(s))S.add(s)};
for(const e of Object.values(X.ERAS)){for(const k of ['name','when','intro','top','unit','city','seat','atlas'])add(e[k]);for(const c of [e.capital||[]].flat())add(c.name);for(const n of e.snaps||[]){add(n.when);add(n.say)}add(e.extent?.say);add(e.extent?.left);add(e.extent?.unread);for(const r of e.extent?.rows||[]){add(r.note);for(const n of r.of)add(n)}for(const a of e.around||[])add(a[0]);for(const g of e.groups)add(g.name);for(const s of Object.values(e.shared)){add(s.say);for(const v of s.ev||[]){add(v[2]);if(v[0][0]==='w')add(v[1])}}
for(const u of e.units){for(const k of ['name','origin','textNote','king','zhou'])add(u[k]);add(u.seat.name);add(u.now.say);add(u.now.why);add(u.now.atlas);if(u.src[0]==='w')add(u.text);const evs=[...u.seat.ev,...(u.now.ev||[]),...(u.founded?.ev||[]),...u.now.spots.flatMap(s=>s.ev)];add(u.founded?.say);for(const s of u.now.spots){add(s.place);add(s.note)}for(const v of evs){add(v[2]);if(v[0][0]==='w')add(v[1])}}}
for(const r of X.REGIMES){add(r.name);for(const x of [...r.rulers,...r.eras]){add(x[0]);add(x[3]);if(x[4]!=='约')add(x[4])}}add(X.FIRST_ERA.ev);if(X.XIA_KINGS){add(X.XIA_KINGS.ev);X.XIA_KINGS.names.forEach(add)}
for(const s of Object.values(X.SOURCES)){add(s.title);add(s.by)}for(const p of X.PERIODS)add(p.name);
for(const m of B.matchAll(/"([^"]*\p{Script=Han}[^"]*)"/gu))add(m[1]);
for(const n of ['map/realm/donghan.js','map/realm/xihan.js','map/realm/sanguo.js','map/realm/xijin.js','map/realm/dongjin.js','map/realm/nanbeichao.js','map/realm/sui.js','map/realm/tang.js','map/realm/wudai.js','map/realm/qin.js','map/realm/zhanguo.js','map/realm/chunqiu.js','map/realm/early.js'])for(const m of fs.readFileSync(n,'utf8').matchAll(/"name":"([^"]+)"/g))add(m[1]);
for(const s of ['src/helpers.js','src/panel.js','src/city.js','src/music.js','src/events.js','src/map.js','src/timeline.js','src/reign.js','src/search.js','src/start.js','index.html'])for(const l of fs.readFileSync(s,'utf8').split(/\r?\n/)){const c=l.replace(/^\s*\/\/.*$|\s\/\/ .*$/,'');for(const m of c.matchAll(/[^\x00-\x7f][^`'"<>]*/g))add(m[0])}
add(X.MORE.say);add(X.MORE.fates.say);for(const f of X.MORE.fates.rows){for(const x of [f.from,f.to])if(x)add(x[1]);for(const g of f.gaps||[]){add(g[2]);add(g[5])}if(f.note)add(f.note[0])}add(X.MORE.chuhan.say);for(const r of X.MORE.reigns){add(r.name);for(const k of r.rulers)add(k[0])}for(const n of X.MORE.years){add(n.short);add(n.say)}for(const r of X.REGIMES)for(const e of r.eras)add(e[5]);for(const g of [...X.MORE.states,...X.MORE.zhou])for(const f of g.facts)add(f[0]);
// 分组（道、镇）自己的话、圆点分几等的说法、大事
for(const e of Object.values(X.ERAS)){for(const g of [...e.groups,...(e.snaps||[]).flatMap(s=>s.groups||[])]){add(g.name);add(g.say);add(g.note)}for(const w of Object.values(e.rank?.words||{}))add(w)}
add(X.EVENTS.basis.say);for(const e of X.EVENTS.rows){add(e.name);add(e.what);add(e.then);for(const s of e.steps||[])add(s[2]);for(const r of e.routes||[])add(r[0])}
// 先后的都城（data/shared/moves.js）、唐的都护府
for(const m of Object.values(X.MOVES).flat()){add(m.say);if(m.seat){add(m.seat.name);add(m.now.say);add(m.now.why)}for(const v of m.ev)if(v[0][0]==='w')add(v[1])}
for(const e of Object.values(X.ERAS))for(const p of e.posts||[]){add(p.name);add(p.say);add(p.place)}
// 图上大名字的说明（data/shared/notes.js）
for(const e of Object.values(X.ERAS))for(const n of e.notes||[]){add(n.title);n.names.forEach(add);for(const r of n.rows){add(r[0]);add(r[1])}}
// 文言文对照的右边（data/text/wenyan/），繁体下也要转
{const W=require(require('path').resolve('data/text/wenyan/rules.js'));for(const n of fs.readdirSync('data/text/wenyan'))if(n!=='rules.js')new Function('WENYAN',fs.readFileSync('data/text/wenyan/'+n,'utf8'))(W);for(const r of [...W.same,...Object.values(W.eras).flat()])add(r[1]);for(const r of W.rules)add(String(r[1]).replace(/\$\d/g,' '))}
console.log(JSON.stringify([...S]))
