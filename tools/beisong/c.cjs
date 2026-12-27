const fs=require('fs'),X=require('./era.cjs'),{execFileSync}=require('child_process');const o={...JSON.parse(fs.readFileSync('pg2.json','utf8')).out,...JSON.parse(fs.readFileSync('pg.json','utf8')).out};for(const [k,v] of Object.entries(JSON.parse(fs.readFileSync('pg2.json','utf8')).out))if(v&&!o[k])o[k]=v;
const s0=fs.readFileSync('loc.cjs','utf8').match(/const plain=.*;\};/)[0];const plain=eval('('+s0.replace('const plain=','').replace(/;$/,'')+')');
const B=JSON.parse(fs.readFileSync('b.json','utf8')),A=JSON.parse(fs.readFileSync('at.json','utf8')),AL=JSON.parse(fs.readFileSync('atl.json','utf8'));
const rd=f=>Object.fromEntries(fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>{const [k,...r]=l.split('|');return [k,r];}));const OV=rd('ov.txt'),OL=rd('ovl.txt');
const pick=(k,r)=>{const [m,a,re,place]=r;if(m==='x')return null;if(m==='u')return a;if(m==='t'){const u=X.ERAS.tang.units.find(u=>u.name===a&&u.now.spots[0]?.lon!==undefined);if(!u)console.log('唐朝没有',a);return u?.id||null;}
 const p=o[a]||Object.values(o).find(p=>p&&p.title===a);if(!p){console.log('没有页',k,a);return null;}const q=plain(p.text).split(/[。；\n]/).map(s=>s.trim().replace(/^\*+\s*/,'')).find(s=>new RegExp(re).test(s)&&s.length<230);if(!q){console.log('没有句子',k,a,re);return null;}return {title:p.title,q,place,rev:p.rev};};
const at={};for(const b of B){const key=b.t+'@'+b.lu;const oldKey=b.t+'@'+b.lus;if(OV[b.t]&&OV[b.t][0])at[key]=pick(b.t,OV[b.t]);else if(b.at&&!b.at[0])at[key]=b.at[2];else at[key]=A[oldKey]||null;}
const L=JSON.parse(fs.readFileSync('liao.json','utf8')),al={};for(const [k,r] of Object.entries(AL))al[k]=r;for(const [k,r] of Object.entries(OL)){if(r[0]==='b')al[k]=at[k+'@雲中府路'];else al[k]=pick(k,r);}
const places=[...new Set([...Object.values(at),...Object.values(al)].filter(x=>x&&typeof x==='object').map(x=>x.place))];
const pl={};for(const p of places){const v=o[p]||Object.values(o).find(x=>x&&x.title===p);pl[p]=v?.wd||null;}
fs.writeFileSync('fin.json',JSON.stringify({at,al,pl},null,1));const none=Object.entries(pl).filter(x=>!x[1]).map(x=>x[0]);console.log('地名',places.length,'缺词条',none.join(' '));
console.log('宋',B.length,'有今地',Object.values(at).filter(Boolean).length,'没有：',Object.entries(at).filter(x=>!x[1]).map(x=>x[0]).join(' '));
