// 合成 data/periods/jinzhou.js：金的府、州（《金史·地理志》），今地多数沿用本站宋、辽那一处
import fs from 'fs';import {execFileSync} from 'child_process';const ROOT='../../';
const J=JSON.parse(fs.readFileSync('jin.json','utf8')),o=JSON.parse(fs.readFileSync('pg.json','utf8')).out,co=JSON.parse(fs.readFileSync('co.json','utf8')),HN=JSON.parse(fs.readFileSync('hn.json','utf8'));
const S=new Function(fs.readFileSync(ROOT+'data/periods/songzhou.js','utf8')+';return SONG_ZHOU')();
const A={全州:['全州 (金朝)','治全宁县（今内蒙古自治区翁牛特旗）','翁牛特旗'],淨州:['净州','治所在天山县（今内蒙古自治区乌兰察布市四子王旗西北城卜子村）','四子王旗'],甯海州:['宁海州','治所在牟平县（今山东烟台市牟平区）','牟平区'],净州:['净州','治所在天山县（今内蒙古自治区乌兰察布市四子王旗西北城卜子村）','四子王旗'],桓州:['桓州 (金朝)','治所在清塞县（今内蒙古正蓝旗西北7里四郎城）','正蓝旗'],撫州:['张北县','金大定十年（1170年）以燕子城置柔远县，明昌三年（1192年）升为抚州，以柔远为州治','张北县'],通州:['通州 (北京)','轄地今為北京市通州區','通州区 (北京市)'],嵩州:['嵩州 (金朝)','治所在伊阳县（今河南省嵩县）','嵩县'],鈞州:['钧州','治所在阳翟县（今河南省禹州市）','禹州市'],獻州:['献州','治所在今河北省献县','献县'],威州:['井陉县','金天会七年，设威州','井陉县'],莒州:['莒州','刘豫阜昌三年（1132年）于密州莒县置城阳军','莒县'],寧海州:['宁海州','治所在牟平县（今山东烟台市牟平区）','牟平区'],滕州:['滕州','改滕阳州为滕州（治滕县），辖滕、沛、邹三县','滕州市'],泰安州:['泰安州','治所在奉符县（今山东省泰安市）','泰安市'],丹州:['丹州','治所在今陕西省宜川县','宜川县'],積石州:['积石州','治所在今青海省循化撒拉族自治县（积石镇）','循化撒拉族自治县'],廣甯府:['广宁府','1189年改为广宁县，今辽宁省北镇市','北镇市'],廣寧府:['广宁府','1189年改为广宁县，今辽宁省北镇市','北镇市']};
const R={蠡州:'永宁军',沃州:'赵州',邳州:'淮阳军',庾州:'火山军',吉州:'慈州',利州:null};
const need=[...new Set(Object.values(A).map(a=>a[2]))].filter(p=>!co[p]);const UA={headers:{'User-Agent':'atlas-check/0.1'}};
if(need.length){const j=await(await fetch('https://zh.wikipedia.org/w/api.php?'+new URLSearchParams({format:'json',formatversion:'2',action:'query',prop:'pageprops',ppprop:'wikibase_item',titles:need.join('|'),redirects:'1',converttitles:'1'}),UA)).json();const to={};for(const r of [...(j.query.converted||[]),...(j.query.normalized||[]),...(j.query.redirects||[])])to[r.from]=r.to;const Q={};for(const t of need){let k=t;for(let n=0;n<5&&to[k];n++)k=to[k];Q[t]=j.query.pages.find(p=>p.title===k)?.pageprops?.wikibase_item;}
 await new Promise(d=>setTimeout(d,4000));const e=(await(await fetch('https://www.wikidata.org/w/api.php?'+new URLSearchParams({format:'json',action:'wbgetentities',ids:Object.values(Q).filter(Boolean).join('|'),props:'claims'}),UA)).json()).entities;for(const t of need){const v=e[Q[t]]?.claims?.P625?.[0]?.mainsnak.datavalue?.value;if(v)co[t]=[v.longitude,v.latitude,Q[t]];else console.log('没有坐标',t);}fs.writeFileSync('co.json',JSON.stringify(co));}
fs.writeFileSync('c_in.json',JSON.stringify(J.map(x=>x.name)));const used=new Set();const DOWN={庾州:'隩州'};
const rows=J.map(x=>{let k='jz-'+x.py.replace(/(zhou|fu)$/,''),n=1;while(used.has(k))k='jz-'+x.py.replace(/(zhou|fu)$/,'')+(++n);used.add(k);
 let from=x.from?[x.from[0],x.from[1],x.from[2]]:0,at=0;if(!from&&R[x.s]){const r=S.rows.find(r=>r[2].some(n=>n[1]===R[x.s])&&r[14]);if(r)from=[r[0],R[x.s],'宋'];}
 if(A[x.name]&&!from){const [t,q,p]=A[x.name];const pg=o[t];if(pg&&co[p])at=[pg.rev,pg.title,q,p.replace(/ \(.*\)/,''),...co[p]];else console.log('缺',x.name);}
 if(x.name==='會寧府')at=HN;const hu=x.hu?.[0]||'',xi=x.xian?.[0]||'',first=x.text.split('。')[0].slice(0,50);
 const parts=[first,first.includes(hu)?'':hu,xi].filter(Boolean).sort((a,b)=>x.text.indexOf(a)-x.text.indexOf(b));
 const cn=s=>{const D={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};let n=0,sec=0,d=0;for(const c of s){if(D[c])d=D[c];else if(c==='十'){sec+=(d||1)*10;d=0;}else if(c==='百'){sec+=(d||1)*100;d=0;}else if(c==='千'){sec+=(d||1)*1000;d=0;}else if(c==='萬'){n+=(sec+d||1)*10000;sec=0;d=0;}}return n+sec+d;};
 const old=x.text.split('。').slice(0,8).filter(s=>s.length<70&&/宋|遼|改|更|升|廢/.test(s)&&!parts.includes(s)).slice(0,4);
 return [k,x.lu,x.s,x.name,x.v,x.hu?cn(x.hu[1]):null,x.xian?cn(x.xian[1]):null,parts,old,from||at||0];});
const rev=Object.fromEntries(J.map(x=>[x.v,x.rev]));
fs.writeFileSync(ROOT+'data/periods/jinzhou.js',`// 金的府、州（《金史·地理志》）。由 tools/beisong/ 里的 jin.cjs、genjin.mjs 生成，不要手改。
// 每行：编号、路、名字、原文写法、《金史》卷次、户数、县数、原文（几段）、沿革的原话、
// 今地（[本站宋、辽的编号，名字，哪一朝]：同一处；或词条的固定版本、词条名、原话、今地、经度、纬度、维基数据编号；0：没有查到）
// 许可：CC BY-SA 4.0，见 LICENSE-DATA。
const JIN_ZHOU = {
  rev: ${JSON.stringify(rev)},
  rows: [
${rows.map(r=>'    '+JSON.stringify(r)).join(',\n')},
  ],
};
`);console.log(rows.length,'没有今地',rows.filter(r=>!r[9]).map(r=>r[2]).join(' '),fs.statSync(ROOT+'data/periods/jinzhou.js').size);
