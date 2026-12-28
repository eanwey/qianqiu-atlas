const fs=require('fs');process.chdir('D:/Projects/Qianqiu-Atlas');const h=fs.readFileSync('index.html','utf8');const f=[...h.matchAll(/"(data\/[^"?]+)[^"]*"/g)].map(m=>m[1]);
const X=new Function(f.map(x=>fs.readFileSync(x,'utf8')).join('\n')+'\nreturn {ERAS}')();process.chdir(__dirname);
const M=JSON.parse(fs.readFileSync('mz.json','utf8')),T=[];
for(const [e,w] of [['yuan',0],['nansong',1],['beisong',2],['tang',3],['wudai',4]])for(const u of X.ERAS[e].units){const s=u.now?.spots?.[0];if(!s||/都城|京城/.test(u.zhou)||/^(ns-|bs-)/.test(u.id))continue;for(const n of new Set([u.trad,...(u.names||[]).map(n=>n[2])]))if(n)T.push({n,e,w,id:u.id,name:u.name,place:s.place,lon:s.lon,lat:s.lat,seat:u.seat?.trad})}
const go=(o,first,seat)=>{const c=[],add=(t,b)=>{for(const x of T)if(x.n===t&&!c.some(y=>Math.hypot(y.lon-x.lon,y.lat-x.lat)<.02))c.push({...x,b})};
 const tok=[...first.slice(0,90).matchAll(/元([一-鿿]{1,6}?)(路|府|州|宣撫司|軍民府)/g)].map(m=>m[1]+m[2]);for(const t of tok){add(t,0);add(t.replace(/路$/,'府路'),0);add(t+'軍民總管府',0);add(t+'軍民府',0)}
 const s=o.name.replace(/(軍民府|御夷府|御夷州|府|州)$/,'');for(const t of [o.name,s+'路',s+'府',s+'州',s+'軍'])add(t,1);
 c.sort((a,b)=>a.b-b.b||(b.seat===seat&&!!seat)-(a.seat===seat&&!!seat)||a.w-b.w);return c.slice(0,3)};
const out=[];for(const o of M.U){o.c=go(o,o.first,o.seat);out.push(`${o.s} ${o.name}/${o.seat} → ${o.c.map(c=>`${c.b?'~':''}${c.name}(${c.seat},${c.place},${c.lon.toFixed(1)},${c.lat.toFixed(1)})`).join(' ')||'？'}`)}
for(const o of M.S)o.c=go(o,o.first,'');fs.writeFileSync('mm.json',JSON.stringify(M));fs.writeFileSync('mm.txt',out.join('\n'));console.log(M.U.filter(o=>o.c.length).length,M.U.length,M.S.filter(o=>o.c.length).length,M.S.length)
