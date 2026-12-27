// 取各州在维基百科上的词条：表里的链接 + 按名字猜的几个题目。存 pg.json
import fs from 'fs';
const B=JSON.parse(fs.readFileSync('b.json','utf8')),W={};for(const f of ['宋朝行政区划'])W[f]=JSON.parse(fs.readFileSync(`wiki/${f}.json`,'utf8')).text;
const links=[...W['宋朝行政区划'].matchAll(/\[\[([^\]|]+)\|([^\]]+)\]\]/g)].map(m=>[m[2].replace(/'''/g,''),m[1]]);const need=B.filter(o=>!o.at||o.at[0]);
const T={};for(const o of need){const s=new Set();for(const [,n,tr] of o.names){const k=tr.replace(/[州府軍監]$/,'');for(const [a,b] of links)if([k,n.replace(/[州府军监]$/,''),tr,n].includes(a))s.add(b);for(const x of ['',' (北宋)',' (古代)'])s.add(n+x);}
 if(o.ss){s.add(o.ss+'县');}T[o.names[0][1]+'@'+o.lus]=[...s];}
const w=[...new Set(fs.readFileSync('want.txt','utf8').split('\n').flatMap(l=>(l.split(':')[1]||'').split('|')).filter(Boolean))];
const all=[...new Set([...Object.values(T).flat(),...w])],out=fs.existsSync('pg.json')?JSON.parse(fs.readFileSync('pg.json','utf8')).out:{};
const todo=all.filter(t=>!(t in out)).slice(0,+process.argv[2]||1e9);console.log(all.length,'待取',todo.length);
for(let i=0;i<todo.length;i+=50){const b=todo.slice(i,i+50);let j;for(let k=0;k<6&&!j;k++){try{j=await(await fetch('https://zh.wikipedia.org/w/api.php',{method:'POST',headers:{'User-Agent':'atlas-check/0.1','content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({format:'json',formatversion:'2',action:'query',prop:'revisions|pageprops|coordinates',rvprop:'ids|content',rvslots:'main',titles:b.join('|'),redirects:'1',converttitles:'1'})})).json();}catch(e){await new Promise(d=>setTimeout(d,45000));}}
 const to={};for(const r of [...(j.query.converted||[]),...(j.query.normalized||[]),...(j.query.redirects||[])])to[r.from]=r.to;
 for(const t of b){let k=t;for(let n=0;n<5&&to[k];n++)k=to[k];const p=j.query.pages.find(p=>p.title===k);if(!p)console.log('?',t);const c=p?.revisions?.[0]?.slots?.main?.content;out[t]=p?.missing||!p?null:c===undefined?undefined:{title:p.title,rev:p.revisions[0].revid,wd:p.pageprops?.wikibase_item,dis:'disambiguation' in (p.pageprops||{}),text:c};}
 fs.writeFileSync('pg.json',JSON.stringify({T,out}));await new Promise(d=>setTimeout(d,7000));}
const v=Object.values(out);console.log(v.length,'有',v.filter(Boolean).length,'漏',v.filter(x=>x===undefined).length);
