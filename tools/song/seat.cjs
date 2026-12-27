// 各州的治所：《南齐书》“鎮某处”、《魏书》“治某处”的原话，写进 qiweijun.js 的 ZHOU_SEAT。node seat.cjs <仓库根>
const fs=require('fs'),R=process.argv[2]+'/data/periods/qiweijun.js';const q=JSON.parse(fs.readFileSync('qi.json')).zs,w=JSON.parse(fs.readFileSync('wei.json')).zs;let s=fs.readFileSync(R,'utf8');const crlf=s.includes('\r\n');s=s.replace(/\r\n/g,'\n');
const {QI_JUN,WEI_JUN}=new Function(s+';return {QI_JUN,WEI_JUN}')();
const HQ={揚州:'',豫州:'祖約避胡賊，自譙還治壽春',南豫州:'始鎮姑熟',青州:'六年，始治鬱州上',巴州:'',秦州:'寄治襄陽',荊州:'王睿始治江陵',冀州:''},HW={'中揚州':'魏治壽春'};
const o={};const lab=(rows,vol,i)=>[...new Set(rows.filter(r=>String(r[4])===String(vol)).map(r=>r[1]))];
for(const v of [14,15]){const L=lab(QI_JUN.rows,v),z=q.filter(z=>z.vol===v&&/州$/.test(z.name));z.forEach((x,i)=>{const t=x.name in HQ?HQ[x.name]:(x.intro.split('。').find(y=>/^鎮/.test(y))||'').split('，')[0];if(t)o['qi'+v+'|'+L[i]]=t})}
for(const v of ['上','中','下']){const L=lab(WEI_JUN.rows,v),names=[];const ws=w.filter(z=>z.vol===v&&/州$/.test(z.name));const cnt={};for(const z of ws){const simp=L.filter(l=>l.replace(/（.*/,'')&&true);}
 let k=0;for(const z of ws){const has=JSON.parse(fs.readFileSync('wei.json')).out.some(r=>r.zhou===z.name&&r.vol===v);if(!has)continue;const l=L[k++];const c=z.line.split(/[。，]/).filter(x=>/治/.test(x)&&!/改|罷/.test(x)||/改治/.test(x));const t=HW[v+z.name]??c[c.length-1];if(t)o['wei'+v+'|'+l]=t.replace(new RegExp('^'+z.name),'')}}
const m='// 各州的治所：键是卷和州名';const i=s.indexOf(m);if(i>=0)s=s.slice(0,i);s+=`${m}，值是志里的原话（tools/song/seat.cjs 生成）\nconst ZHOU_SEAT = ${JSON.stringify(o)};\n`;fs.writeFileSync(R,crlf?s.replace(/\n/g,'\r\n'):s);console.log(Object.keys(o).length,JSON.stringify(o).slice(0,1500))
