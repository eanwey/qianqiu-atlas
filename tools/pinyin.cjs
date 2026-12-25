// 收集页面上要注音的名字（时期、州、郡国、治所、诸侯王），给 pinyin.py 用。在仓库根目录运行
const fs=require('fs');const f=[...fs.readFileSync('index.html','utf8').matchAll(/src="data\/([^"]+)"/g)].map(m=>m[1]).filter(x=>x!=='fanti.js'&&x!=='pinyin.js');
const X=new Function(f.map(x=>fs.readFileSync('data/'+x,'utf8')).join('\n')+'\nreturn {ERAS,PERIODS}')();
const S=new Set(['千秋舆图']);for(const p of X.PERIODS)S.add(p.name);
for(const e of Object.values(X.ERAS)){S.add(e.name);for(const g of e.groups)S.add(g.name);for(const u of e.units){S.add(u.name);S.add(u.seat.name);if(u.king)S.add(u.king)}}
console.log(JSON.stringify([...S]))
