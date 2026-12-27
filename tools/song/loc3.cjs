// 第三遍：消歧义页里指到的那个朝代的县（“X县 (北魏)”）、郡的词条
const fs=require('fs'),{strip}=require('./lib.cjs'),{ERAS}=require('./era2.cjs');const pg=t=>{try{const j=JSON.parse(fs.readFileSync('wiki/p-'+t.replace(/\//g,'_')+'.json'));return j.rev?j:null}catch{return null}};
const no=u=>!u.now.spots.some(s=>s.lon!==undefined);const W=new Set();
for(const e of ['nanbeichao','xijin','sanguo','sui'])for(const u of ERAS[e].units.filter(u=>no(u)&&(e!=='nanbeichao'||u.of)))for(const t of [u.seat.trad+'縣',u.trad.replace(/[郡國国尹]$/,'')+'郡',u.trad]){const j=pg(t);if(!j)continue;const dis=/\{\{\s*(?:disambig|消歧|地名消歧|hndis|geodis|三字|多义|Disambiguation)/i.test(j.text)||j.text.length<1500&&/\n\*/.test(j.text);if(!dis)continue;for(const m of j.text.matchAll(/^\*+[^\n]*?\[\[([^\]|]+)/gm)){const x=m[1].trim();if(/[县縣郡]/.test(x)&&!pg(x))W.add(x)}}
fs.writeFileSync('u3.txt',[...W].join('\n'));console.log(W.size,[...W].slice(0,20).join(' '))
