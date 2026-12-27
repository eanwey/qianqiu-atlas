// node wdq.mjs in.txt out.json：今地名（或词条名）→ 维基数据坐标
import fs from 'fs';
const fetch0=globalThis.fetch;const fetch=async(u,o)=>{for(let n=0;;n++){const r=await fetch0(u,o),t=await r.text();if(t[0]==='{')return{json:async()=>JSON.parse(t)};if(n>5)throw t.slice(0,80);await new Promise(d=>setTimeout(d,30000*(n+1)))}};
const [i,o]=process.argv.slice(2),out=fs.existsSync(o)?JSON.parse(fs.readFileSync(o)):{},todo=[...new Set(fs.readFileSync(i,'utf8').split('\n').filter(Boolean))].filter(n=>!(n in out));
const get=async(h,p)=>(await fetch(`https://${h}/w/api.php?`+new URLSearchParams({format:'json',formatversion:'2',...p}),{headers:{'User-Agent':'atlas-check/0.1'}})).json(),wait=()=>new Promise(d=>setTimeout(d,8000));
for(let k=0;k<todo.length;k+=45){const b=todo.slice(k,k+45),j=await get('zh.wikipedia.org',{action:'query',prop:'pageprops',ppprop:'wikibase_item|disambiguation',titles:b.join('|'),redirects:'1',converttitles:'1'});
const to={};for(const r of [...(j.query.converted||[]),...(j.query.normalized||[]),...(j.query.redirects||[])])to[r.from]=r.to;
for(const t of b){let q=t;for(let n=0;n<5&&to[q];n++)q=to[q];const p=j.query.pages.find(p=>p.title===q);out[t]={title:p?.missing?null:p?.title,wd:p?.pageprops?.wikibase_item,dis:!!p?.pageprops&&'disambiguation' in p.pageprops}}
await wait();const ids=[...new Set(b.map(t=>out[t].wd).filter(Boolean))];if(ids.length){const e=(await get('www.wikidata.org',{action:'wbgetentities',ids:ids.join('|'),props:'claims|descriptions',languages:'zh|zh-cn|zh-hans'})).entities;for(const t of b){const v=e[out[t].wd];if(!v)continue;const c=v.claims.P625?.[0]?.mainsnak.datavalue?.value;out[t].desc=(v.descriptions['zh-cn']||v.descriptions.zh||v.descriptions['zh-hans'])?.value;if(c){out[t].lon=c.longitude;out[t].lat=c.latitude}}}
fs.writeFileSync(o,JSON.stringify(out));await wait()}
const v=Object.entries(out);console.log(v.length,'无坐标',v.filter(x=>x[1].lon===undefined).map(x=>x[0]+(x[1].dis?'(歧)':'')).join(' '));console.log(v.filter(x=>x[1].title&&x[1].title!==x[0]).map(x=>x[0]+'→'+x[1].title).join(' '))
