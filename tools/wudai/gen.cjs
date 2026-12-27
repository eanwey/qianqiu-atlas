// 生成 data/periods/wudaizhou.js：五代十国的州，照《新五代史·职方考》的表；今地沿用本站唐朝的州，唐朝没有的另查词条
const fs=require('fs'),ROOT=process.argv[2]+'/';
const {rev,rows,tail}=JSON.parse(fs.readFileSync('wd5.json')),W=JSON.parse(fs.readFileSync('wd5p.json')),names=JSON.parse(fs.readFileSync('s5.json'));
const T=new Function(fs.readFileSync(ROOT+'data/periods/tangzhou.js','utf8')+';return TANG_ZHOU')().rows;
const by=new Map();for(const r of T)by.set(r[3],r);   // 同名的（河北的黎州、昌州是羁縻州）后面的盖过前面的
const ALIAS={㴩:'淄州',洛:'河南府',雍:'京兆府',岐:'鳳翔府',并:'北京',蒲:'河中府',益:'成都府',寧:'甯州',隨:'隋州',衞:'衛州',階:'武州',峽:'硤州',鬱林:'郁林州',辨:'辯州'};
const FULL={洛:['河南府','河南府'],雍:['京兆府','京兆府'],岐:['凤翔府','鳳翔府'],并:['太原府','太原府'],蒲:['河中府','河中府'],益:['成都府','成都府'],荊:['江陵府','江陵府']};
// 唐朝那一条不能用的：同名不同地，或《职方考》写明搬过家
const NOTANG=new Set(['71','99','100','112','115','146','164','276','70','69','96','213x']);
const E='w96199121';
// 唐朝没有、另查的：表里的字（同名的加行号）→ 词条（gen/wiki 里的文件名）、句子里连着的一段、今地
const HAND={宿:['宿州','唐元和四年（809年），置宿州（治埇桥）','埇桥区'],單:['单州','輝州治所在单父县（在今山东省单县）','单县'],孟:['孟州','唐武宗会昌三年（公元843年）升河阳为孟州','孟州市'],
絳:['绛州','隋朝开皇三年（583年）徙治临汾县（后改为正平县，即今新绛县）','新绛县'],耀:['耀州 (唐朝)','治所在华原县（今陕西省铜川市耀州区）','耀州区'],解:['解州','治所在解县（今山西省运城市西南解州）','解州镇'],
衍:['衍州 (唐朝)','治所在定平县（今甘肃宁县南六十里政平乡）','宁县'],乾:['乾州 (乾宁)','治所在奉天县（元朝时废入本州，今陕西省乾县）','乾县'],
磁:['磁州','治所在滏陽縣（今河北省磁縣）','磁县'],祁:['祁州','置祁州，治無極（今河北省無極縣）','无极县'],99:['雄县','世宗亲征伐辽，收复瓦桥关置雄州','雄县'],100:['霸州 (后周)','治所在今霸州镇','霸州市'],
涿:['燕云十六州','涿州：今河北涿州','涿州市'],應:['燕云十六州','应州：今山西应县','应县'],112:['燕云十六州','新州：今河北涿鹿','涿鹿县'],115:['燕云十六州','武州：今河北宣化','宣化区'],儒:['儒州 (幽雲十六州)','治所在缙山县（即今北京市延庆区）','延庆区'],
寰:['寰州','治所在寰清县（即今山西省朔州市东）','朔州市'],憲:['宪州','治所在楼烦县（今山西省娄烦县）','娄烦县'],府:['府州','治所在府谷县（今陕西省府谷县）','府谷县'],泰:['泰州 (南唐)','治所在海陵县（今江苏泰州市）','泰州市'],
146:['通州','治静海县（今江苏南通市）','南通市'],昇:['升州 (江苏省)','治所在今南京市','南京市'],筠:['筠州 (唐朝)','治所在高安县（今江西省高安市）','高安市'],164:['剑州 (五代)','治所在剑浦县（今福建省南平市延平区）','延平区'],
秀:['秀州','治所在嘉兴县（今浙江省嘉兴市）','嘉兴市'],全:['全州','治所在今廣西壯族自治區全州縣','全州县'],蒙:['蒙州 (唐朝)','治所在立山县（今广西壮族自治区蒙山县东南古眉）','蒙山县'],春:['春州 (唐朝)','州治阳春县（在今广东省阳春市区）','阳春市'],
竇:['窦州','治所在信义县（今广东省信宜市西南）','信宜市'],辨:['辩州','治所在石龙县（今广东省化州市）','化州市'],英:['英州 (南汉)','治所在今广东省英德市','英德市'],276:['南雄州','治所在浈昌县，后改保昌县（今广东省南雄市）','南雄市'],
儋:['儋州','治义伦县（今中和镇）','儋州市'],萬安:['万安州','开元九年（721年）州治移今陵水黎族自治县北','陵水黎族自治县'],商:['商州 (北周)','治所在上洛县（今陕西省商洛市商州区）','商州区'],銀:['银州 (北周)','治所在今陕西省榆林市横山区东','横山区'],
維:['维州 (唐朝)','治所在薛城县（今四川省理县东北）','理县'],涪:['涪州 (唐朝)','治所在涪陵县（今重庆市涪陵区）','涪陵区'],廉:['廉州 (廣西)','治所在合浦县（今广西壮族自治区合浦县东北旧州）','合浦县'],昌:['昌州','昌州由静南迁治大足','大足区'],
71:null,威:['环州 (后周)','方渠镇（今甘肃省庆阳市环县）升为威州','环县'],渭:['渭州 (唐朝)','别置行渭州于原州平凉县（今甘肃省平凉市）','平凉市'],澶:['澶州','今河南省濮阳县县城所在','濮阳县'],濟:null};
const STATE={1:{有:'houliang',都:'houliang',唐:'-晋',岐:'-岐',蜀:'qianshu',吳:'wu',閩:'min',吳越:'wuyue',南平:'nanping',楚:'chu',南漢:'nanhan'},
2:{有:'houtang',都:'houtang',契丹:'-契丹',蜀:'houshu',後蜀:'houshu',吳:'wu',閩:'min',吳越:'wuyue',南平:'nanping',楚:'chu',南漢:'nanhan'},
3:{有:'houjin',都:'houjin',契丹:'-契丹',蜀:'houshu',南唐:'nantang',吳越:'wuyue',南平:'nanping',楚:'chu',南漢:'nanhan'},
4:{有:'houhan',都:'houhan',契丹:'-契丹',蜀:'houshu',南唐:'nantang',吳越:'wuyue',南平:'nanping',楚:'chu',南漢:'nanhan'},
5:{有:'houzhou',都:'houzhou',契丹:'-契丹',蜀:'houshu',南唐:'nantang',吳越:'wuyue',南平:'nanping',周行逢:'-周行逢',南漢:'nanhan',東漢:'beihan'}};
const plain=x=>x.replace(/\{\{\*\|[^{}]*\}\}/g,''),note=x=>[...x.matchAll(/\{\{\*\|([^{}]*)\}\}/g)].map(m=>m[1]).join('');
const {strip}=require('./lib.cjs');const used=new Set(),miss=[];
const out=rows.map((r,i)=>{const c=r[0].replace(/\{.*/,''),[name,trad]=FULL[c]||[names[c]+'州',c+'州'];
 const own=[1,2,3,4,5].map(k=>{const t=plain(r[k]||'').split(/[　\s]+/).filter(Boolean);if(!t.length)return '';const l=t[t.length-1];if(l==='廢'||/廢/.test(note(r[k]))&&k===5&&/^廢。?$/.test(note(r[k])))return '-废';const s=STATE[k][l];if(!s)throw c+k+l;return s});
 const text=[c,...r.slice(1).map(x=>x.replace(/\{\{\*\|([^{}]*)\}\}/g,'$1'))].map(x=>x.trim()).filter(Boolean).join(' ');
 let at=null,h=HAND[i]!==undefined?HAND[i]:HAND[c]&&!(c==='昌'&&0)?HAND[c]:undefined,t=!NOTANG.has(String(i))&&(by.get(ALIAS[c]||'')||by.get(c+'州'));
 if(h){const f=JSON.parse(fs.readFileSync('wiki/p-'+h[0]+'.json')),s=strip(f.text);const q=x=>x.replace(/\{\{[^{}]*\}\}/g,'').replace(/-\{([^{}]*)\}-/g,'$1').replace(/'''?/g,'');if(!q(s).includes(h[1]))throw '句子不在：'+h;const w=W[h[2]];if(!w||w.lon===undefined)miss.push(h[2]);else at=['w'+f.rev,f.title,h[1],h[2],+w.lon.toFixed(4),+w.lat.toFixed(4),w.wd];used.add(h[2])}
 else if(h===undefined&&t&&t[14]){const a=t[14];at=typeof a[0]==='string'?a[0]:['w'+a[0],a[1],a[2],a[3],a[4],a[5],a[6]]}
 else if(h===undefined&&t&&t[0]==='tang-jingzhaofu')at='sui-daxing';else if(h===undefined&&t&&t[0]==='tang-henanfu')at='sui-dongdu';
 return {i,c,name,trad,own,text,at,seat:t?[t[5],t[6],t[4],t[15],name]:null}});
// 编号：wz-拼音
const ids=JSON.parse(fs.readFileSync('id5.json'));
const L=out.map(o=>JSON.stringify(['wz-'+ids[o.i],o.name,o.trad,o.own.map(s=>s&&s[0]!=='-'?'wd-'+s:s),o.text,o.at,o.seat]));
fs.writeFileSync(ROOT+'data/periods/wudaizhou.js',`// 五代十国的州：照《新五代史》卷六十“职方考”的表，由 tools/wudai 生成，不要手改。
// 每行：编号，州名，原字，梁唐晋汉周五栏里归谁（wd- 开头的是本站的国；- 开头的是本站没有列成国的，或已经废了；空的是还没有设），表里那一行，今地（一个编号：沿用唐朝那一条；一组：词条的版本、题目、原话、今地、经纬度、维基数据编号；null：没有查到），唐朝时排在第一的县（简、原字、《旧唐书》卷、原话）和唐朝那一条的名字
const WUDAI_ZHOU = { rev: ${rev}, rows: [
${L.map(l=>'  '+l+',').join('\n')}
] };
`);
console.log(out.length,'有今地',out.filter(o=>o.at).length,'没有',out.filter(o=>!o.at).map(o=>o.c).join(' '),'缺坐标',miss.join(' '));
fs.writeFileSync('need5.txt',[...used].join('\n'));
