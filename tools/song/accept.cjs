// 人看过以后的取舍。DROP：句子说的不是这一朝的这个地方（多是侨置的、同名的别处）；KEEP：只有县的词条，人看过可以用的；ALT：换用第几条；NOW：今地名改写
const fs=require('fs'),R=JSON.parse(fs.readFileSync('loc2.json'));
const DROP=new Set(`so-chenliu so-chenliu2 so-dunqiu so-leling so-wudu so-longxi so-jincheng so-wudu2 so-huaihan so-yian
qi-chenliu qi-pei qi-jincheng qi-runan2 qi-nanan3
wei-yongan2 wei-xihe wei-changli wei-biancheng wei-chenliu2 wei-chenliu3 wei-ruyin wei-ruyin3 wei-anding2 wei-chenliu4 wei-chenliu5 wei-beidi wei-anding3 wei-yongan4 wei-nanliang wei-nanliang2 wei-xiacai2x`.split(/\s+/));
const KEEP=new Set(`so-huainan so-lujiang so-nanruyin so-xinchang so-xunyang so-linchuan so-tianmen so-linqing so-weixing so-jiangyang so-jinxi2 so-jinning so-gaoliang so-jiude so-fufeng so-ankang
qi-danyang qi-huainan qi-guangling qi-xinchang qi-nanruyin qi-xunyang qi-jiangxia qi-baling qi-jiananzuo qi-fufeng qi-fengyi qi-weixing qi-ankang qi-jiangyang2 qi-jianping2 qi-jinning qi-tianmen qi-jiude
wei-yangping wei-beiping wei-ande2 wei-hexi wei-anping wei-taiyuan2 wei-yingchuan wei-pingyuan wei-zhangguang wei-dongmou wei-shunyang wei-danyang wei-dingling wei-langxie2 wei-wuling wei-qian wei-ruyinyiyanger wei-nanjiyin wei-chengyang2 wei-lu3 wei-ankang wei-ankang2 wei-baishui wei-mianchi2 wei-luyang2 wei-xijinshou wei-beiliang`.split(/\s+/));
const ALT={'so-ruyin':1,'so-xinchang':1,'qi-xinchang':1,'qi-nanruyin':1,'wei-ruyin2':1,'so-nanguang':1};
const NOW={'qi-poyang':'鄱阳县','qi-xiangyang':'襄城区','so-dongjiangyang':'纳溪区','qi-dongjiangyang':'纳溪区','qi-beisuianzuo2':'随县','qi-qianwei':'宜宾市','wei-wugong':'杨陵区','wei-taining':'沁水县','wei-shunyang':'汝州市','wei-hanguang2':'南阳市','qi-hepu':'雷州市','wei-beiguangping':'南和区','wei-zhaoping':'泾川县'};
const OLD={海康县:'雷州市',高要市:'高要区',武隆县:'武隆区',新野縣:'新野县',东北古县:'鄱阳县',满城区:'满城区',文山县:'文山市',临汾市:'临汾市',株洲县:'渌口区',赣榆县:'赣榆区',屯留县:'屯留区',安塞区:'安塞区',臨汝縣:'汝州市',凤翔县:'凤翔区',江门市:'江门市',罗定市:'罗定市',横县:'横州市',荣市:'荣市',德壽縣:'德寿县'};
const h=s=>s.replace(/[^\p{Script=Han}\d]/gu,''),plain=t=>h(t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/\{\{\+\|([^{}|]*)\}\}/g,'$1').replace(/\{\{!\|([^{}|]*)\|[^{}]*\}\}/g,'$1').replace(/\{\{(?:YL|annotate|專|\*)\|([^{}|]*)(?:\|[^{}]*)?\}\}/g,'$1'));
const txt={};for(const f of fs.readdirSync('wiki')){if(!f.startsWith('p-'))continue;const j=JSON.parse(fs.readFileSync('wiki/'+f));if(j.rev&&!txt[j.rev])txt[j.rev]=plain(j.text)}
const T=JSON.parse(fs.readFileSync('t2s2.json','utf8'));const s=x=>[...x].map(c=>T[c]||c).join('');
const out={};let bad=0;for(const k in R){const c=R[k].c[ALT[k]||0];if(!c||DROP.has(k)||!(c.how==='j'&&c.sc>=4||KEEP.has(k)))continue;
 let q=c.q;const i=q.search(/今/),a=q.lastIndexOf('，',Math.max(0,i-12));   // 只留说治所的那一段
 if(q.length>70){const p=q.slice(0,i).lastIndexOf('治');let b=p>0?p:Math.max(0,a+1);const e=q.indexOf('）',i);q=q.slice(b,e>0?e+1:b+60)}
 q=q.replace(/^[，、）]+/,'').trim();
 if(!txt[c.rev].includes(h(q))){bad++;console.log('对不上',k,q);continue}
 let p=NOW[k]||s(c.p);p=OLD[c.p]||OLD[p]||p;out[k]=[c.rev,c.t,q,p]}
fs.writeFileSync('acc.json',JSON.stringify(out));fs.writeFileSync('nplace.txt',[...new Set(Object.values(out).map(x=>x[3]))].join('\n'));
console.log(['so','qi','wei'].map(d=>d+Object.keys(out).filter(k=>k.startsWith(d+'-')).length).join(' '),'坏',bad,'今地',new Set(Object.values(out).map(x=>x[3])).size);
for(const k in out)if(out[k][2].length<8||!/今/.test(out[k][2]))console.log('短',k,out[k][2]);
