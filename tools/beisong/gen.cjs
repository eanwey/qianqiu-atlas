// 合成 data/periods/songzhou.js：宋的府州军监（《宋史·地理志》）和辽的府州（《辽史·地理志》）
const fs=require('fs'),{execFileSync}=require('child_process');const ROOT='../../';
const F=JSON.parse(fs.readFileSync('fin.json','utf8')),co=JSON.parse(fs.readFileSync('co.json','utf8')),B=JSON.parse(fs.readFileSync('b.json','utf8')),L=JSON.parse(fs.readFileSync('liao.json','utf8'));
const py=(code,data)=>JSON.parse(execFileSync('python',['-c','import sys,json;sys.path[:0]=["../lib"];d=json.loads(sys.stdin.buffer.read().decode("utf8"));'+code+';sys.stdout.buffer.write(json.dumps(r).encode())'],{input:JSON.stringify(data),maxBuffer:1e8}).toString());
const FX={干宁军:'乾宁军',干州:'乾州',干德:'乾德',干宁:'乾宁',鄮:'鄮'};
const slug=py('from pypinyin import lazy_pinyin;r=["".join(lazy_pinyin(x)) for x in d]',B.map(b=>b.names[0][1].replace(/[州府军监]$/,'')||b.names[0][1]));
const used=new Set(),idOf=(p,s)=>{let k=p+s.replace(/[^a-z]/g,'')||p+'x',n=1;while(used.has(k))k=p+s+(++n);used.add(k);return k;};
const cut=q=>{if(q.length<100)return q;const i=q.indexOf('今'),e=i<0?90:q.slice(i).search(/[），,]/)+i+1;return q.slice(0,Math.max(e,40)).replace(/[，,]$/,'');};
const X=require('./era.cjs'),US=Object.values(X.ERAS).flatMap(e=>e.units);
// 沿用唐朝那一条的：唐的资料点开才载入，所以把今地抄过来，第八项写明是唐朝哪一州；唐朝那一条本身又沿用别的时期的，直接指到那一处
const viaTang=id=>{const u=US.find(u=>u.id===id);if(!u)throw id;if(!id.startsWith('tang-'))return id;const r=X.TANG_ZHOU.rows.find(r=>r[0]===id),a=r?.[14];
 if(typeof a?.[0]==='string')return a[0];if(!a){const s=u.now.spots[0];if(!s){console.log('没有今地',id);return 0;}const w=US.find(w=>!w.id.startsWith('tang-')&&w.now.spots[0]===s||(!/^(tang|bz|lz)-/.test(w.id)&&w.now.spots[0]?.wd===s.wd&&w.now.spots[0].lon===s.lon));if(!w)throw id;return w.id;}return [a[0],a[1],a[2],a[3],a[4],a[5],a[6],u.name];};
const at=v=>!v?0:typeof v==='string'?viaTang(v):[v.rev,v.title,cut(v.q),v.place,co[v.place][0],co[v.place][1],co[v.place][2]];
const NEVER=['燕山府路','雲中府路'];const rows=[],later=[];
B.forEach((b,i)=>{ if(NEVER.includes(b.lu)){later.push([b.t,b.names[0][1],b.v,b.paras.join('').slice(0,60)]);return;}
 const all=b.paras.join(''),head=all.split(/縣[一二三四五六七八九十]+[：:。，]/)[0];
 const ss=[...new Set(head.split('。').map(s=>s.trim()).filter(s=>s&&s.length<95&&(/本[^，]{1,4}[州軍監]|[陞升改爲為].{0,9}[府州軍監]$|[廢置建復取].{0,8}[州軍監城縣]|收復|名/.test(s)||new RegExp('南渡').test(s))&&!/^崇[寧甯][戸戶]|鈐轄$|^貢/.test(s)))].slice(0,7);
 const hu=b.hq?(b.hu?b.hq:''):'',yf=!hu&&head.match(/元豐[戸戶][一二三四五六七八九十百千萬]+(?:[，、]?口[一二三四五六七八九十百千萬]+)?/)?.[0]||all.match(/元豐[戸戶][一二三四五六七八九十百千萬]+/)?.[0];
 const q=hu||yf||'',D={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},cn=s=>{if(!s)return null;let n=0,sec=0,d=0;for(const c of s){if(D[c])d=D[c];else if(c==='十'){sec+=(d||1)*10;d=0;}else if(c==='百'){sec+=(d||1)*100;d=0;}else if(c==='千'){sec+=(d||1)*1000;d=0;}else if(c==='萬'){n+=(sec+d||1)*10000;sec=0;d=0;}}return n+sec+d;};
 const h=cn(q.match(/[戸戶]([一二三四五六七八九十百千萬]+)/)?.[1]),k=cn(q.match(/口([一二三四五六七八九十百千萬]+)/)?.[1]),x=all.match(/縣([一二三四五六七八九十]+)[：:。，]/);
 const xq=x?all.slice(x.index,x.index+x[0].length).replace(/[：:。，]$/,''):'';
 const first=head.split('。')[0].slice(0,60);
 rows.push([idOf('bz-',slug[i]),b.lu,b.names,b.v,b.open||0,b.ss,b.seat,x?cn(x[1]):null,h,k,hu?'崇宁':q?'元丰':'',[first,first.includes(q)?'':q,xq].filter(Boolean).sort((a,b)=>all.indexOf(a)-all.indexOf(b)),ss,b.sq&&b.seat&&b.sq.replace(/\s/g,'').includes(b.seat)?b.sq.replace(/^縣[一二三四五六七八九十]+[：:。]/,'').slice(0,24):'',at(F.at[b.t+'@'+b.lu])]);});
// 辽：同名的州在两道的，只收先出现的；头下军州和只有名字的不收
const T=py('from opencc import OpenCC;c=OpenCC("t2s");r=[c.convert(x) for x in d]',L.map(l=>l.name)),TS=py('from pypinyin import lazy_pinyin;r=["".join(lazy_pinyin(x)) for x in d]',T.map(t=>t.replace(/^[上东中南西]京(?=..府)/,'').replace(/[州府军城]$/,'')));
const SK=['頭下軍州','維州'],lr=[],TR={泽州:'澤州',锦州:'錦州',来州:'來州',迁州:'遷州',润州:'潤州',兴中府:'興中府'};
L.push({v:39,rev:L.find(l=>l.v===39).rev,name:'兴中府',head:'兴中府。本霸州彰武军，节度',next:''});T.push('兴中府');TS.push('xingzhong');const DAO={37:'上京道',38:'东京道',39:'中京道',40:'南京道',41:'西京道'};
const T2={中京大定府:'中京大定府'};L.forEach((l,i)=>{if(SK.includes(l.name))return;const s=T[i].replace(/^[上东中南西]京(?=..府)/,'');const key=[l.name,s].find(k=>F.al[k]);
 const head=l.name==='兴中府'?l.head:l.head.split('。')[0].slice(0,64).replace(/<.*?>/g,'※');const parts=head.split('※').filter(x=>x.length>3);
 const xian=l.next.match(/^([^，。]{1,4}縣)[。，]/)?.[1]||'';
 lr.push([idOf('lz-',TS[i]),DAO[l.v],s,l.v===39?(n=>TR[n]||n)(l.name.replace(/^中京(?=..府)/,'')):l.name.replace(/^[上東中南西]京(?=..府)/,''),l.v,parts[0],xian,at(key&&F.al[key])]);});
const PG={...JSON.parse(fs.readFileSync('pg.json','utf8')).out,...JSON.parse(fs.readFileSync('pg2.json','utf8')).out};
const HS=co['横山区'],YZ=[PG['银州 (北周)'].rev,'银州 (北周)','治所在今陕西省榆林市横山区东','横山区',...HS];const XG=['天禧四年（1020年），派遣大臣贺承珍督率役夫','迁都于此'],YANG=[PG['羊苴咩城'].rev,'阳苴咩城','今大理古城及其周边地带'],HN=JSON.parse(fs.readFileSync('hn.json','utf8'));
const revs={};for(const b of B)revs[b.v]=b.rev;const lrev={};for(const l of L)lrev[l.v]=l.rev;
fs.writeFileSync(ROOT+'data/periods/songzhou.js',`// 北宋和南宋的府、州、军、监（《宋史·地理志》），辽的府、州（《辽史·地理志》）。由 tools/beisong/ 里的脚本生成，不要手改。
// 宋每行：编号、路、[从哪年起，名字，原文写法]（先后几个）、《宋史》卷次、[从哪年起，到哪年]（哪几年有；0 是一直有）、排在第一的县（简、原文）、县数、户、口、户口是哪时的数、
// 原文（几段）、沿革的原话、第一个县那一条的原话、今地（一个编号：沿用本站那一处；或：词条的固定版本、词条名、原话、今地、经度、纬度、维基数据编号；0：没有查到）
// 辽每行：编号、道、名字、原文写法、《辽史》卷次、原文、第一个县、今地
// 许可：CC BY-SA 4.0，见 LICENSE-DATA。
const SONG_ZHOU = {
  rev: ${JSON.stringify(revs)},
  liaoRev: ${JSON.stringify(lrev)},
  rows: [
${rows.map(r=>'    '+JSON.stringify(r)).join(',\n')},
  ],
  liao: [
${lr.map(r=>'    '+JSON.stringify(r)).join(',\n')},
  ],
  // 西夏、大理和几座都城的今地，写法同上
  xia: ${JSON.stringify(Object.fromEntries(['洪州','石州','韋州','興慶府','定州@夏','懷州@夏','永州@夏'].map(k=>[k,at(F.al[k])]).concat(['lingzhou','youzhou','yinzhou','xiazhou','yanzhou2','huizhou','liangzhou2','ganzhou','suzhou2','guazhou','shazhou'].map(k=>['tang-'+k,k==='yinzhou'?YZ:at('tang-'+k)]))))},
  xingEv: ${JSON.stringify(XG)},
  dali: ${JSON.stringify(Object.fromEntries(['昆明市','楚雄市','姚安县','会理市','西昌市','腾冲市','鹤庆县','隆阳区','会泽县','沾益区','澄江市','通海县','羊苴咩城'].map(k=>[k,co[k]])))},
  yang: ${JSON.stringify(YANG)},
  huining: ${JSON.stringify(HN)},
};
`);
console.log('宋',rows.length,'有户',rows.filter(r=>r[8]).length,'无首县',rows.filter(r=>!r[5]).map(r=>r[2][0][1]).join(' '),'\n辽',lr.length,'有今地',lr.filter(r=>r[7]).length,'字节',fs.statSync(ROOT+'data/periods/songzhou.js').size);
fs.writeFileSync('later.json',JSON.stringify(later));
