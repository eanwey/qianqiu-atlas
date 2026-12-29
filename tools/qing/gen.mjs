// qm.json + pick.json + auto.json → data/periods/qingzhou.js
import fs from 'fs';import {execFileSync} from 'child_process';
const R='D:/Projects/Qianqiu-Atlas/';const f=[...fs.readFileSync(R+'index.html','utf8').matchAll(/"(data\/[^"?]+)[^"]*"/g)].map(m=>m[1]).filter(x=>!/periods\/qing(zhou)?\.js/.test(x));
const X=new Function(f.map(x=>fs.readFileSync(R+x,'utf8')).join('\n')+'\nreturn {ERAS,SOURCES}')(),J1=p=>JSON.parse(fs.readFileSync(p,'utf8'));const M=J1('qm.json'),P=J1('pick.json'),A=J1('auto.json');
const strip=t=>t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/'''/g,''),han=s=>s.replace(/[^\u3400-\u9fff0-9]/g,'');
const W0={},SKIP=['膠州直隸州','連山直隸廳','石砫直隸廳','疏勒府'],WD={璦琿直隸廳:'爱辉区',宣化府:'宣化区'};
for(const [k,[w,t,q,p]] of Object.entries(A))if(!P[k]&&!['邠州直隸州','思恩府','臺灣府','安順府','雅州府','臺北府'].includes(k))W0[k]=[t,q,p];for(const [k,v] of Object.entries(P))if(!SKIP.includes(k))W0[k]=[v[0],v[1],WD[k]||v[2]];
Object.assign(W0,{固原直隸州:P['固原直隸州'],興京府:['赫图阿拉城','城址位于今辽宁省抚顺市新宾满族自治县永陵镇东3公里','赫图阿拉城'],遵化直隸州:['遵化直隶州','治所在今河北省遵化市','遵化市'],嫩江府:[A['嫩江府'][1],A['嫩江府'][2],'嫩江市'],洮南府:[A['洮南府'][1],A['洮南府'][2],'洮南市'],賓州府:P['賓州府'],康定府:[A['康定府'][1],A['康定府'][2],'康定市'],理番直隸廳:[A['理番直隸廳'][1],A['理番直隸廳'][2],'理县'],疏勒府:0});
const USE={寧遠府:'建昌卫军民指挥使司',永順府:'永顺军民宣慰使司',永北直隸廳:'北胜州',酉陽直隸州:0,石砫直隸廳:'石砫宣慰司',宣化府:0,雅州府:'雅州',安順府:'安顺军民府',膠州直隸州:0,思恩府:0};
const place=v=>({臺中市:'台中市',臺南市:'台南市',臺東市:'台东市',永春縣:'永春县'}[v]||v);
let W={};try{W=J1('wd.json')}catch{}const need=[...new Set(Object.values(W0).filter(Boolean).map(w=>place(w[2])))].filter(p=>!W[p]);
for(let i=0;i<need.length;i+=45)for(let k=0;k<6;k++){const r=await fetch('https://www.wikidata.org/w/api.php?format=json&'+new URLSearchParams({action:'wbgetentities',sites:'zhwiki',titles:need.slice(i,i+45).join('|'),props:'claims|sitelinks'}),{headers:{'User-Agent':'atlas-check/0.1'}});if(!r.ok){await new Promise(d=>setTimeout(d,6000));continue}const j=await r.json();for(const x of Object.values(j.entities)){const v=x.claims?.P625?.[0]?.mainsnak.datavalue?.value,t=x.sitelinks?.zhwiki?.title;if(v&&t)W[t]=[+v.longitude.toFixed(5),+v.latitude.toFixed(5),x.id]}break}
fs.writeFileSync('need.json',JSON.stringify(need.filter(p=>!W[p])));if(need.some(p=>!W[p]))execFileSync('python',['fw.py'],{stdio:'inherit',env:{...process.env,PYTHONUTF8:'1'}});W=fs.existsSync('wd2.json')?{...W,...J1('wd2.json')}:W;fs.writeFileSync('wd.json',JSON.stringify(W));
fs.writeFileSync('c_in.json',JSON.stringify(M.U.map(o=>o.name)));execFileSync('python',['-c','import sys,json;sys.path[:0]=["../lib"];from opencc import OpenCC;c=OpenCC("t2s");a=json.load(open("c_in.json",encoding="utf8"));json.dump([c.convert(x) for x in a],open("c_out.json","w",encoding="utf8"),ensure_ascii=False)'],{env:{...process.env,PYTHONUTF8:'1'}});
const S=J1('c_out.json').map(x=>x.replace('眧通','昭通').replace('干州直','乾州直')),CODE='直隸:zl 奉天:ft 吉林:jl 黑龍江:hl 江蘇:js 安徽:ah 山西:sx 山東:sd 河南:hn 陝西:sn 甘肅:gs 浙江:zj 江西:jx 湖北:hb 湖南:hu 四川:sc 福建:fj 臺灣:tw 廣東:gd 廣西:gx 雲南:yn 貴州:gz 新疆:xj'.split(' ').map(x=>x.split(':')),code=Object.fromEntries(CODE);
const ERA={天命:1615,天聰:1626,天聦:1626,崇德:1635,順治:1643,康熙:1661,雍正:1722,乾隆:1735,嘉慶:1795,道光:1820,咸豐:1850,同治:1861,光緒:1874,宣統:1908},D='一二三四五六七八九十',num=s=>{let n=0,l=0;for(const c of s.replace('元','一')){if(c==='十'){n+=(l||1)*10;l=0}else l=D.indexOf(c)+1}return n+l};
const bad=[],SRC={},rev={},cnt={},rows=[];
const NOT='布西 甘南 武興 呼瑪 漠河 室韋 舒都 蘿北 烏雲 車陸 春源'.split(' ').map(x=>x+'直隸廳').concat('佛山府');   // 黑龙江“附志”的十二处：只是拟设，没有办
const YR={奉天府:1657,承德府:1778,朝陽府:1904,宣化府:1693,吉林府:1882,長春府:1889,新城府:1906,雙城府:1909,賓州府:1909,五常府:1909,延吉府:1909,寧安府:1910,臨江府:1909,密山府:1908,呼蘭府:1904,泰安府:1735,武定府:1734,沂州府:1734,曹州府:1735,眧通府:1731,榆林府:1731,迪化府:1886,普洱府:1729,雅州府:1729,綏定府:1802,巴安府:1908,康定府:1908,登科府:1909,臺灣府:1887,臺南府:1887,臺北府:1875,臺東直隸州:1887,定州直隸州:1724,解州直隸州:1724,平定直隸州:1724,忻州直隸州:1724,代州直隸州:1724,保德直隸州:1724,絳州直隸州:1724,隰州直隸州:1724,霍州直隸州:1772,佛岡直隸廳:1811,赤溪直隸廳:1868,嘉應直隸州:1733,永寧直隸州:1908,泗城府:null,鎮邊直隸廳:1887,麗江府:null,楚雄府:null,蘭州府:1738,思恩府:null,東川府:null,石砫直隸廳:1762,海倫府:1908,哈密直隸廳:1884,疏勒府:1903,許州直隸州:1724,鄭州直隸州:1904,陝州直隸州:1724,冀州直隸州:1724,化平川直隸廳:1872};
M.U.forEach((o,i)=>{if(o.s==='黑龍江'&&NOT.includes(o.name))return;const s=code[o.s];rev[o.v]=o.rev;cnt[s]=(cnt[s]||0)+1;const key=o.name==='鳳凰直隸廳'&&o.s==='湖南'?'鳳凰直隸廳@湖南':o.name;let now=0,w=W0[key],us=USE[key];
 const take=(n,e)=>{const p=n.now.spots[0],[k,q]=p.ev[0],z=X.SOURCES[k];SRC[k]=[z.by,z.title,z.site.includes('wikisource')?'s':z.site.includes('wikipedia')?'w':z.site,z.rev];now=[k,q,p.place,p.lon,p.lat,p.wd,n.name,{ming:'明',yuan:'元',nansong:n.zhou==='金'?'金':n.zhou==='大理'?'大理':n.zhou==='西夏'?'西夏':'南宋',beisong:n.zhou==='辽'?'辽':n.zhou==='西夏'?'西夏':'北宋',tang:'唐'}[e]]};
 if(o.s==='江西'&&o.name==='臨江府'){take(X.ERAS.yuan.units.find(u=>u.name==='临江路'),'yuan')}
 else if(o.s==='廣西'&&o.name==='太平府'){take(X.ERAS.ming.units.find(u=>u.id.startsWith('m-gx')&&u.name==='太平府'),'ming')}
 else if(o.s==='山東'&&o.name==='武定府'){const n=['beisong','nansong','tang','sui'].flatMap(e=>X.ERAS[e].units.map(u=>[u,e])).find(([u])=>u.now?.spots?.[0]?.place==='惠民县');n?take(n[0],n[1]):bad.push('武定府')}
 else if(o.name==='南州直隸廳'){}
 else if(us){const n=X.ERAS.ming.units.find(u=>u.name===us&&u.now.spots[0]);if(n)take(n,'ming');else bad.push('USE '+us)}
 else if(w){const pg=J1(`../song/wiki/${w[0]}.json`),c=W[place(w[2])];if(!han(strip(pg.text)).includes(han(w[1])))bad.push('引文 '+o.name+':'+w[1].slice(0,20));else if(!c)bad.push('坐标 '+w[2]);else{SRC['w'+pg.rev]=['今人',`维基百科“${pg.title}”`,'w',pg.rev];now=['w'+pg.rev,w[1],place(w[2]),...c]}}
 else if(w!==0&&us!==0&&o.c.length&&!['興和直隸廳','東勝直隸廳','安西直隸州'].includes(o.name)){const c=o.c[0];take(X.ERAS[c.e].units.find(z=>z.id===c.id),c.e)}
 // 哪一年起有这个府、州、厅：原文“某某几年，升（置、改）……府”；明朝就有的不写
 let y=null;const suf=o.name.endsWith('府')?'府':o.name.endsWith('州')?'直隸州':'廳';if(!(o.c[0]?.e==='ming'&&o.c[0].name.endsWith('府')&&suf==='府')){let era=0;const cand=[];for(const m of o.first.matchAll(/(天命|天聰|天聦|崇德|順治|康熙|雍正|乾隆|嘉慶|道光|咸豐|同治|光緒|宣統)?(初|元|[一二三四五六七八九十]{1,3})(?:年|，)([^。]{0,40})/g)){if(m[1])era=ERA[m[1]];if(!era||m[2]==='初'&&!m[1])continue;const yr=era+(m[2]==='初'?1:num(m[2]));if(new RegExp(suf==='府'?'(?:升|置|改|設)[^，。]{0,8}府':suf==='廳'?'(?:升|置|改|設)[^，。]{0,8}廳':'直隸').test(m[3]))cand.push(yr)}y=cand.length?cand.at(-1):null}
 if(o.name in YR&&!(o.name==='臨江府'&&o.s==='江西'))y=YR[o.name];if(y&&(y<1645||y>1912))y=null;
 rows.push([`q-${s}${cnt[s]}`,s,S[i],o.name,o.v,o.xian,o.ling,o.past,y,now])});
const J=JSON.stringify;fs.writeFileSync(R+'data/periods/qingzhou.js',`// 清末的府、直隶州、直隶厅（《清史稿·地理志》）。由 tools/qing/ 里的脚本生成，不要手改。
// 每行：编号、省、名字、原文写法、《清史稿》卷次、县数、领几县的原话、沿革的原话、哪一年起有（明朝就有的、没有写清的为 null）、
// 今地（出处，原话，今地，经度，纬度，维基数据编号，[在本站前一朝叫什么，哪一朝]；0：没有查到）
// 许可：CC BY-SA 4.0，见 LICENSE-DATA。
const QING_ZHOU = {
  rev: ${J(rev)},
  src: {
${Object.entries(SRC).map(([k,v])=>`    ${J(k)}: ${J(v)}`).join(',\n')}
  },
  rows: [
${rows.map(r=>'    '+J(r)).join(',\n')}
  ],
};
`);console.log(rows.length,'有今地',rows.filter(r=>r[9]).length,'有年份',rows.filter(r=>r[8]).length,bad.join('；'));console.log('不详',rows.filter(r=>!r[9]).map(r=>r[2]).join(' '));
