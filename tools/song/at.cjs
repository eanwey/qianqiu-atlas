const fs=require('fs'),A=JSON.parse(fs.readFileSync('acc.json')),W=JSON.parse(fs.readFileSync('wdnb.json')),o={};
for(const k in A){const [rev,t,q,p]=A[k],w=W[p==='河东区'?'河东区 (临沂市)':p];if(!w||w.lon===undefined){console.log('没有坐标',k,p);continue}o[k]=[rev,t,q,p,+w.lon.toFixed(5),+w.lat.toFixed(5),w.wd]}
fs.writeFileSync('at.json',JSON.stringify(o));
const q=JSON.parse(fs.readFileSync('qi.json')).out,w=JSON.parse(fs.readFileSync('wei.json')).out,s=JSON.parse(fs.readFileSync('sqw.json'));const {ERAS}=require('./eras.cjs');
const z={};q.forEach((r,i)=>z[s.q[i]]='齐'+r.zhou);w.forEach((r,i)=>z[s.w[i]]='魏'+r.zhou);ERAS.nanbeichao.units.forEach(u=>{if(u.id.startsWith('so-'))z[u.id]='宋'+u.sub});
const g={};for(const k in o)(g[z[k]]??=[]).push(k);const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const n in g){const x=med(g[n].map(k=>o[k][4])),y=med(g[n].map(k=>o[k][5]));for(const k of g[n]){const d=Math.hypot((o[k][4]-x)*95,(o[k][5]-y)*111);if(d>330)console.log('离得远',n,k,o[k][3],Math.round(d))}}
