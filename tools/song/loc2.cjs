// 第二遍：郡、县的词条里写明“某县（今……）”的一句。输出 loc2.json，给人逐条看
const fs=require('fs'),{strip}=require('./lib.cjs'),{ERAS}=require('./eras.cjs');const N=JSON.parse(fs.readFileSync('sqw.json')).s,s=x=>N[x]||x;
const clean=t=>{t=strip(t);for(let i=0;i<6;i++)t=t.replace(/\{\{[^{}]*\}\}/g,'');return t.replace(/-\{([^{}|:]*)\}-/g,'$1').replace(/'''?/g,'')};
const PG={};const page=t=>{if(t in PG)return PG[t];const f='wiki/p-'+t+'.json';if(!fs.existsSync(f))return PG[t]=null;const j=JSON.parse(fs.readFileSync(f));return PG[t]=j.rev?{title:j.title,rev:j.rev,sents:clean(j.text).split(/[。；\n]/).map(x=>x.replace(/^[*#:\s]+/,'').trim()).filter(x=>x&&x.length<220&&!/^Category|^\|/.test(x)),raw:clean(j.text)}:null};
// 今……后面最细的一级县市
const place=x=>{let m=x.match(/今(?:属|屬)?([^，,、；。）)]{2,40})/);if(!m)return null;let r=m[1].replace(/^(?:中华人民共和国|中國|中国)/,'').replace(/^.{2,7}?(?:省|自治区|自治區)(?!辖)/,'').replace(/^(?:陕西|山西|河南|河北|山东|甘肃|四川|湖北|湖南|江西|安徽|江苏|浙江|福建|广东|广西|云南|贵州|辽宁|重庆|北京市?|天津市?|重庆市|宁夏|青海|内蒙古|新疆|越南|陝西|山東|四川|廣東|廣西|江蘇|貴州|雲南)(?=.{2,})/,'').replace(/^市/,''),l=null;
 for(let n=0;n<4;n++){const k=r.match(/^(.{1,7}?(?:自治县|自治縣|自治州|地区|市|县|縣|区|區|旗|盟))/);if(!k)break;if(!/^(?:市|城|郊|县|縣|地|社|老城|市辖|市轄)[区區]?$/.test(k[1])&&k[1].length>1&&!/[的和与及旧屬属]|部分|市辖/.test(k[1]))l=k[1];r=r.slice(k[1].length)}return l};
const variants=c=>[...new Set([c,s(c)])];
// dyn：这一朝的字样；郡词条里先找带这一朝字样、又写“治某县（今…）”的
const DY={song:/刘宋|劉宋|南朝宋|宋(?:文帝|武帝|孝武|明帝|少帝)|元嘉|孝建|大明|泰始|永初|南朝/,qi:/南齐|南齊|齐(?:高帝|武帝|明帝)|建元|永明|建武|南朝/,wei:/北魏|东魏|東魏|西魏|太和|孝文|永安|正光|孝昌|天平|武定|兴和|興和|太平真君|皇兴|皇興/};
const find=(jun,xian,dy)=>{const cs=variants(xian),J=/[郡尹]$/.test(jun)?jun.replace(/尹$/,'郡'):jun+'郡',jp=page(J),re=new RegExp('(?:'+cs.map(c=>c.replace(/[.*+?()[\]]/g,'')).join('|')+')[县縣城]?[^，。]{0,3}[（(][^）)]*今[^）)]*[）)]');
 const out=[];if(jp)for(const x of jp.sents){const m=x.match(re);if(!m)continue;const p=place(m[0].slice(m[0].search(/今/)));if(!p)continue;const zhi=/治/.test(x.slice(Math.max(0,m.index-8),m.index+1));out.push({t:jp.title,rev:jp.rev,q:x,p,how:'j',sc:(zhi?2:0)+(DY[dy].test(x)?2:0)+2})}
 const X=xian+'縣',xp=page(X);if(xp){const ti=s(xp.title).replace(/\s*[（(].*$/,'');if(cs.some(c=>ti===s(c)+'县'||ti===s(c)))for(const x of xp.sents.slice(0,12)){if(!/(?:治所?在?|位于|位於|在|即|今)今?/.test(x)||!/今/.test(x)||/[臺台]南|台湾|臺灣/.test(x))continue;const p=place(x);if(!p)continue;out.push({t:xp.title,rev:xp.rev,q:x,p,how:'x',sc:(DY[dy].test(x)?2:0)+(/治所?在?今|治今|位于今|在今/.test(x)?1:0)})}
  }
 return out.sort((a,b)=>b.sc-a.sc)};
const song=ERAS.nanbeichao.units.filter(u=>u.of==='nb-song'&&!u.now.spots.length&&u.seat.trad!=='不詳').map(u=>({k:u.id,z:u.sub,jun:u.trad,x:u.seat.trad,t:u.text}));
const q=JSON.parse(fs.readFileSync('qi.json')).out,w=JSON.parse(fs.readFileSync('wei.json')).out,sq=JSON.parse(fs.readFileSync('sqw.json')),L1=JSON.parse(fs.readFileSync('loc1.json'));
const Q=q.map((r,i)=>({k:sq.q[i],z:r.zhou,jun:r.name,x:r.xians[0]||'',skip:!!L1.Q[i].id,t:r.note})).filter(r=>!r.skip&&r.x);
const W=w.map((r,i)=>{const z=r.xians.find(x=>/郡治/.test(x[1]))||r.xians[0];return{k:sq.w[i],z:r.zhou,jun:r.name,x:z?z[0]:'',skip:!!L1.W[i].id,t:r.note+'|'+(z?z[1]:'')}}).filter(r=>!r.skip&&r.x);
const res={};for(const [d,l] of [['song',song],['qi',Q],['wei',W]]){let n=0;for(const r of l){const c=find(r.jun,r.x,d);if(c.length){n++;res[r.k]={...r,d,c:c.slice(0,3)}}}console.log(d,l.length,'有句子',n)}
fs.writeFileSync('loc2.json',JSON.stringify(res));
if(process.argv[2])for(const k in res){const r=res[k];if(r.d!==process.argv[2])continue;console.log(k,r.z,r.jun,r.x,'→',r.c.slice(0,2).map(c=>`${c.how}${c.sc}${c.p}|${c.q.slice(0,85)}`).join(' ‖ '))}
