// yz.json + ym.json + fix.json → data/periods/yuanzhou.js
import fs from 'fs';import {execFileSync} from 'child_process';import vm from 'vm';
const R='D:/Projects/Qianqiu-Atlas/';const h=fs.readFileSync(R+'index.html','utf8');const f=[...h.matchAll(/"(data\/[^"?]+)[^"]*"/g)].map(m=>m[1]).filter(x=>!/yuan(zhou)?\.js/.test(x));
const X=new Function(f.map(x=>fs.readFileSync(R+x,'utf8')).join('\n')+'\nreturn {ERAS,SOURCES}')();
const Y=JSON.parse(fs.readFileSync('ym.json','utf8')),F=JSON.parse(fs.readFileSync('fix.json','utf8'));
const E=['nansong','beisong','tang','wudai','sui'],find=(n,pl)=>{for(const e of E)for(const u of X.ERAS[e].units){const s=u.now?.spots?.[0];if(s&&s.place===pl&&u.zhou!=='都城'&&!/^(ns-|bs-)/.test(u.id)&&(u.name===n||u.names?.some(x=>x[1]===n)))return [u,e]}};
const places=new Set(Object.values(F.wiki).filter(Boolean).map(w=>w[2]));let W={};try{W=JSON.parse(fs.readFileSync('wd.json','utf8'))}catch{}
const need=[...places].filter(p=>!W[p]);
for(let i=0;i<need.length;i+=40){for(let k=0;k<8;k++){const r=await fetch('https://www.wikidata.org/w/api.php?format=json&'+new URLSearchParams({action:'wbgetentities',sites:'zhwiki',titles:need.slice(i,i+40).join('|'),props:'claims|sitelinks',redirects:'yes'}),{headers:{'User-Agent':'atlas-check/0.1'}});if(!r.ok){await new Promise(d=>setTimeout(d,7000));continue}
 for(const x of Object.values((await r.json()).entities)){const v=x.claims?.P625?.[0]?.mainsnak.datavalue?.value,t=x.sitelinks?.zhwiki?.title;if(v&&t)W[t]=[+v.longitude.toFixed(5),+v.latitude.toFixed(5),x.id]}break}}
fs.writeFileSync('wd.json',JSON.stringify(W));const SRC={};const bad=[];
fs.writeFileSync('c_in.json',JSON.stringify(Y.flatMap(o=>[o.name,o.seat])));execFileSync('python',['-c','import sys,json;sys.path[:0]=["../lib"];from opencc import OpenCC;c=OpenCC("t2s");a=json.load(open("c_in.json",encoding="utf8"));json.dump([c.convert(x) for x in a],open("c_out.json","w",encoding="utf8"),ensure_ascii=False)'],{env:{...process.env,PYTHONUTF8:'1'}});const S=JSON.parse(fs.readFileSync('c_out.json','utf8')).map(x=>x.replace(/衞/g,'卫').replace(/敍/g,'叙').replace('阇','阇'));
const SH={中書省:'zs',嶺北等處行中書省:'lb',遼陽等處行中書省:'ly',河南江北等處行中書省:'hn',陝西等處行中書省:'sx',四川等處行中書省:'sc',甘肅等處行中書省:'gs',雲南諸路行中書省:'yn',江浙等處行中書省:'jz',江西等處行中書省:'jx',湖廣等處行中書省:'hg'},rev={},rows=[],cnt={};
Y.forEach((o,i)=>{const s=SH[o.sheng],name=S[2*i],seat=S[2*i+1];rev[o.v]=o.rev;cnt[s]=(cnt[s]||0)+1;const id=`y-${s}${cnt[s]}`,key=o.name+(o.sheng[0]==='陝'?'@陝西':''),gs=o.name+(o.sheng[0]==='陝'?'@甘肅':'');
 let now=0,w=F.wiki[key]??F.wiki[gs]??(o.name==='徽州'||o.name==='會州'||o.name==='金州'&&o.sheng[0]!=='陝'?undefined:F.wiki[o.name]);
 if(o.name==='徽州路')w=undefined;
 if(w){const pg=JSON.parse(fs.readFileSync(`../song/wiki/${w[0]}.json`,'utf8')),c=W[w[2]];SRC['w'+pg.rev]=['今人',`维基百科“${pg.title}”`,'w',pg.rev];if(!c)bad.push(['没有坐标',o.name,w[2]]);else now=['w'+pg.rev,w[1],w[2].replace(/ \(.*/,''),...c]}
 else if(!F.none.includes(o.name)||F.use[o.name]||F.use[o.name+'@'+o.sheng.slice(0,2)]){let u;const us=F.use[o.name+'@'+o.sheng.slice(0,2)]||F.use[o.name];if(us)u=find(...us.split('|'));else if(o.c.length){const c=o.c[0];u=[X.ERAS[c[1]].units.find(z=>z.id===c[3]),c[1]]}
  if(u){const [n,e]=u,p=n.now.spots[0],[k,q]=p.ev[0],z=X.SOURCES[k];SRC[k]=[z.by,z.title,z.site.includes('wikisource')?'s':z.site.includes('wikipedia')?'w':z.site,z.rev];now=[k,q,p.place,p.lon,p.lat,p.wd,n.name,{nansong:n.zhou==='金'?'金':n.zhou==='大理'?'大理':n.zhou==='西夏'?'西夏':'南宋',beisong:n.zhou==='辽'?'辽':n.zhou==='西夏'?'西夏':'北宋',tang:'唐',wudai:'五代',sui:'隋'}[e]]}else bad.push(['没有对上',o.name])}
 const full=o.first.replace(/[〈〉]/g,''),st=full.split('。').filter(Boolean),t0=st[0]+(st[0].length<9&&st[1]&&!/^唐|^本/.test(st[1])?'':''),hq=(full.match(/(?<![千百萬之抄錢粮糧])戶[一二三四五六七八九十百千萬]+，口[一二三四五六七八九十百千萬]+/g)||[]).at(-1)||(o.hu?(full.match(/戶[數]*[一二三四五六七八九十百千萬]+/g)||[]).at(-1):null);
 const ling=(full.match(/領[^。：]*縣[一二三四五六七八九十]+[^。：]*/g)||[]).at(-1),num=t=>{let n=0,l=0;for(const c of t){if(c==='十'){n+=(l||1)*10;l=0}else l='零一二三四五六七八九'.indexOf(c)}return n+l},xn=ling?num(ling.match(/縣([一二三四五六七八九十]+)/)[1]):null;
 const yq=st.slice(1).filter(x=>/元|至元|大德|延祐|至順|天曆|皇慶|憲宗|太宗|太祖|世祖|中統/.test(x)&&!/戶.*口/.test(x)&&x.length<90).slice(0,3);
 rows.push([id,s,name,o.name,o.v,o.hu||null,o.kou||null,xn,seat||'',o.seat||'',[t0,...(hq?[hq]:[]),...(ling?[ling.split('、千戶')[0]]:[])],yq,o.sq?o.sq.split(/[。　，]/)[0]:'',now])});
// 点校本在这几句里夹了校勘记号，引文要躲开
const DROP=['元太宗十三年，升順天路，置總管府','元太祖十三年，立太原路總管府','元初割平涼府、秦、隴、德順、西寧、鎮原州隸鞏昌路，廢恒州，以所領盩厔縣隸安西府路，尋立鳳翔路總管府','元初併治平、水洛入隴干，後復省隴干，改為靜寧州','大德八年，以分寧縣置寧州，武寧縣隸龍興路','大德四年，復為路'];
for(const r of rows){r[11]=r[11].filter(q=>!DROP.includes(q));if(r[2]==='大名路')r[10][0]='元因舊名，為大名府路總管府';if(r[3]==='程番武盛軍安撫司')r[10][0]='程番武……軍安撫司'}
const J=JSON.stringify;fs.writeFileSync(R+'data/periods/yuanzhou.js',`// 元的路、直隶府州、安抚司（《元史·地理志》）。由 tools/yuan/ 里的脚本生成，不要手改。
// 每行：编号、省、名字、原文写法、《元史》卷次、户、口、县数、排在第一的县（简、原文）、原文（几段）、元朝沿革的原话、第一个县的原话、
// 今地（出处，原话，今地，经度，纬度，维基数据编号，[在本站前一朝叫什么，哪一朝]；0：没有查到）
// 许可：CC BY-SA 4.0，见 LICENSE-DATA。
const YUAN_ZHOU = {
  rev: ${J(rev)},
  src: {
${Object.entries(SRC).map(([k,v])=>`    ${J(k)}: ${J(v)}`).join(',\n')}
  },
  rows: [
${rows.map(r=>'    '+J(r)).join(',\n')}
  ],
};
`);console.log(rows.length,'有今地',rows.filter(r=>r[13]).length,bad.map(b=>b.join(' ')).join('；'));console.log(rows.filter(r=>!r[13]).map(r=>r[2]).join(' '))
