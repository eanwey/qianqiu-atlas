// mm.json + fix.json → data/periods/mingzhou.js
import fs from 'fs';import {execFileSync} from 'child_process';
const R='D:/Projects/Qianqiu-Atlas/';const h=fs.readFileSync(R+'index.html','utf8');const f=[...h.matchAll(/"(data\/[^"?]+)[^"]*"/g)].map(m=>m[1]).filter(x=>!/ming(zhou)?\.js/.test(x));
const X=new Function(f.map(x=>fs.readFileSync(R+x,'utf8')).join('\n')+'\nreturn {ERAS,SOURCES}')();const M=JSON.parse(fs.readFileSync('mm.json','utf8')),F=JSON.parse(fs.readFileSync('fix.json','utf8'));
const E=['yuan','nansong','beisong','tang','wudai','sui'],find=(n,pl)=>{for(const e of E)for(const u of X.ERAS[e].units){const s=u.now?.spots?.[0];if(s&&s.place===pl&&!/都城|京城/.test(u.zhou)&&!/^(ns-|bs-)/.test(u.id)&&(u.name===n||u.names?.some(x=>x[1]===n)))return [u,e]}};
const strip=t=>t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/'''/g,'');const han=s=>s.replace(/[^\u3400-\u9fff0-9]/g,'');
let W={};try{W=JSON.parse(fs.readFileSync('wd.json','utf8'))}catch{}const bad=[];const need=[...new Set(Object.values(F.wiki).filter(Boolean).map(w=>w[2]))].filter(p=>!W[p]);
for(let i=0;i<need.length;i+=40)for(let k=0;k<6;k++){const r=await fetch('https://www.wikidata.org/w/api.php?format=json&'+new URLSearchParams({action:'wbgetentities',sites:'zhwiki',titles:need.slice(i,i+40).join('|'),props:'claims|sitelinks',redirects:'yes'}),{headers:{'User-Agent':'atlas-check/0.1'}});if(!r.ok){await new Promise(d=>setTimeout(d,7000));continue}for(const x of Object.values((await r.json()).entities)){const v=x.claims?.P625?.[0]?.mainsnak.datavalue?.value,t=x.sitelinks?.zhwiki?.title;if(v&&t)W[t]=[+v.longitude.toFixed(5),+v.latitude.toFixed(5),x.id]}break}
fs.writeFileSync('wd.json',JSON.stringify(W));
const FULL={天全六番招討司元六番招討司:'天全六番招討司',十崖宣撫司:'干崖宣撫司'},nm=o=>FULL[o.name]||o.name;
fs.writeFileSync('c_in.json',JSON.stringify(M.U.flatMap(o=>[nm(o),o.seat])));execFileSync('python',['-c','import sys,json;sys.path[:0]=["../lib"];from opencc import OpenCC;c=OpenCC("t2s");a=json.load(open("c_in.json",encoding="utf8"));json.dump([c.convert(x) for x in a],open("c_out.json","w",encoding="utf8"),ensure_ascii=False)'],{env:{...process.env,PYTHONUTF8:'1'}});
const S=JSON.parse(fs.readFileSync('c_out.json','utf8')).map(x=>x.replace(/衞/g,'卫').replace(/巂/g,'嶲').replace(/敍/g,'叙').replace(/車裏/,'车里').replace('车里','车里').replace('干崖','干崖'));
const rows=[],SRC={},rev={},cnt={};M.U.forEach((o,i)=>{const s=o.s;rev[o.v]=o.rev;cnt[s]=(cnt[s]||0)+1;let now=0;const key=o.name+(o.name==='太平府'?'@'+s:''),w=F.wiki[key],us=F.use[key];
 if(w){const pg=JSON.parse(fs.readFileSync(`../song/wiki/${w[0]}.json`,'utf8')),c=W[w[2]];if(!han(strip(pg.text)).includes(han(w[1])))bad.push('引文不对 '+o.name);if(!c)bad.push('没坐标 '+w[2]);else{SRC['w'+pg.rev]=['今人',`维基百科“${pg.title}”`,'w',pg.rev];now=['w'+pg.rev,w[1],w[2],...c]}}
 else if(w!==0&&us!==0){let u;if(us)u=find(...us.split('|'));else if(o.c.length&&!(o.c[0].b&&['保安州','永寧府','忠州'].includes(o.name))){const c=o.c[0];u=[X.ERAS[c.e].units.find(z=>z.id===c.id),c.e]}
  if(u){const [n,e]=u,p=n.now.spots[0],[k,q]=p.ev[0],z=X.SOURCES[k];SRC[k]=[z.by,z.title,z.site.includes('wikisource')?'s':z.site.includes('wikipedia')?'w':z.site,z.rev];now=[k,q,p.place,p.lon,p.lat,p.wd,n.name,{yuan:'元',nansong:n.zhou==='金'?'金':n.zhou==='大理'?'大理':n.zhou==='西夏'?'西夏':'南宋',beisong:n.zhou==='辽'?'辽':n.zhou==='西夏'?'西夏':'北宋',tang:'唐',wudai:'五代',sui:'隋'}[e]]}else bad.push('没对上 '+o.name)}
 const st=o.first.slice(o.name.length).split('。').filter(Boolean).map(x=>x.trim()),wh=st.filter(x=>/洪武|永樂|宣德|正統|景泰|成化|弘治|正德|嘉靖|隆慶|萬曆|天啓|崇禎|建文|太祖|元/.test(x)&&!/戶.*口/.test(x)&&x.length<70).slice(0,6);
 rows.push([`m-${s}${cnt[s]}`,s,S[2*i],nm(o),o.v,o.hu,o.kou,o.xian,S[2*i+1],o.seat,o.ling,o.hq,o.hy,wh,o.sq,now])});
const J=JSON.stringify;fs.writeFileSync(R+'data/periods/mingzhou.js',`// 明的府、直隶州、有实土的卫所和宣慰司（《明史·地理志》）。由 tools/ming/ 里的脚本生成，不要手改。
// 每行：编号、省、名字、原文写法、《明史》卷次、户、口、县数、治所的县（简、原文）、领几县的原话、户口的原话、户口是哪一年的、沿革的原话、治所县的原话、
// 今地（出处，原话，今地，经度，纬度，维基数据编号，[在本站前一朝叫什么，哪一朝]；0：没有查到）
// 许可：CC BY-SA 4.0，见 LICENSE-DATA。
const MING_ZHOU = {
  rev: ${J(rev)},
  src: {
${Object.entries(SRC).map(([k,v])=>`    ${J(k)}: ${J(v)}`).join(',\n')}
  },
  rows: [
${rows.map(r=>'    '+J(r)).join(',\n')}
  ],
};
`);console.log(rows.length,'有今地',rows.filter(r=>r[15]).length,bad.join('；'));console.log('不详',rows.filter(r=>!r[15]).map(r=>r[2]).join(' '));
const seen={};for(const r of rows){const n=r[15];if(!n)continue;const k=n[3].toFixed(2)+','+n[4].toFixed(2);if(seen[k])console.log('同一处',seen[k],r[2],n[2]);seen[k]=r[2]}
