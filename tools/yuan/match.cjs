const fs=require('fs');process.chdir('D:/Projects/Qianqiu-Atlas');const h=fs.readFileSync('index.html','utf8');const f=[...h.matchAll(/"(data\/[^"?]+)[^"]*"/g)].map(m=>m[1]);
const X=new Function(f.map(x=>fs.readFileSync(x,'utf8')).join('\n')+'\nreturn {ERAS,SOURCES}')();process.chdir(__dirname);
const Y=JSON.parse(fs.readFileSync('yz.json','utf8')),T=[];
for(const [e,w] of [['nansong',0],['beisong',1],['tang',2],['wudai',3]])for(const u of X.ERAS[e].units){const s=u.now?.spots?.[0];if(!s||u.zhou==='都城'||/^(ns-|bs-)/.test(u.id))continue;for(const n of [u.trad,...(u.names||[]).map(n=>n[2])])if(n)T.push([n,e,w,u.id,u.name,s.place,s.lon,s.lat,u.seat?.trad])}
const sim=n=>n;let ok=0;const R=[];
for(const o of Y){const b=o.bare.slice(o.name.length),tok=[...b.matchAll(/([一-鿿]{1,3}?[州府軍])(?=[，。、；]|因之|$)/g)].map(m=>m[1].replace(/^.*?(為|改|升|置|曰|復|屬|隸|唐|宋|金|遼|元|仍|又|號|本|初|故|更|析|陞|立)+/,''));
 const c=[];for(const t of [...tok].reverse()){for(const x of T)if(x[0]===t&&!c.some(y=>y[3]===x[3]))c.push(x)}
 const self=o.name.replace(/(路軍民總管府|路軍民府|府路|路)$/,'');for(const x of T)if((x[0]===self+'州'||x[0]===self+'府'||x[0]===o.name)&&!c.some(y=>y[3]===x[3]))c.push(x);
 // 治所同县的优先
 c.sort((a,b)=>(b[8]===o.seat)-(a[8]===o.seat)||a[2]-b[2]);o.c=c.slice(0,4);if(c.length)ok++;R.push(`${o.v} ${o.name} 治${o.seat||'—'} → ${c.slice(0,3).map(x=>`${x[4]}(${x[8]||''},${x[5]},${x[1].slice(0,2)})`).join(' / ')||'？'}`)}
fs.writeFileSync('ym.json',JSON.stringify(Y));fs.writeFileSync('ym.txt',R.join('\n'));console.log(ok,Y.length);
