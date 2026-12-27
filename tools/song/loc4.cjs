// 第三遍：每个还没有今地的郡，在郡、县的词条和它们的消歧义页指到的同朝词条里，找写明今地的一句。输出 loc4.json
const fs=require('fs'),{strip}=require('./lib.cjs'),{ERAS}=require('./era2.cjs');
const pg=t=>{try{const j=JSON.parse(fs.readFileSync('wiki/p-'+t.replace(/\//g,'_')+'.json'));return j.rev?j:null}catch{return null}};
const clean=t=>{t=strip(t);for(let i=0;i<6;i++)t=t.replace(/\{\{[^{}]*\}\}/g,'');return t.replace(/-\{([^{}|:]*)\}-/g,'$1').replace(/'''?/g,'')};
const no=u=>!u.now.spots.some(s=>s.lon!==undefined);
const DY={song:['刘宋','劉宋','南朝','東晉','东晋','南宋朝'],qi:['南齐','南齊','刘宋','劉宋','南朝','東晉','东晋'],wei:['北魏','东魏','東魏','西魏','南北朝'],xijin:['西晋','西晉','晋朝','晉朝','曹魏','東漢','东汉','漢朝','汉朝','西汉','西漢'],sanguo:['曹魏','东吴','東吳','蜀汉','蜀漢','三国','三國','東漢','东汉','西晋','西晉'],sui:['隋朝','隋代','唐朝','北周','北魏']};
const place=x=>{const m=x.match(/今(?:属|屬)?([^，,、；。）)]{2,40})/);return m&&m[1]};
const out={};let tot=0;for(const e of ['nanbeichao','xijin','sanguo','sui'])for(const u of ERAS[e].units){if(!no(u)||e==='nanbeichao'&&!u.of)continue;tot++;const d=e!=='nanbeichao'?e:{so:'song',qi:'qi',we:'wei'}[u.id.slice(0,2)],dy=DY[d],J=u.trad.replace(/[郡國国尹]$/,'')+'郡',X=u.seat.trad+'縣',sx=u.seat.name;
 const cand=new Set();for(const t of [X,J,u.trad]){const j=pg(t);if(!j)continue;cand.add(t);for(const m of j.text.matchAll(/^\*+[^\n]*?\[\[([^\]|]+)/gm))if(pg(m[1].trim()))cand.add(m[1].trim())}
 const c=[];for(const t of cand){const j=pg(t),full=clean(j.text),ti=j.title,dt=dy.findIndex(x=>ti.includes(x));for(const s0 of full.split(/[。；\n]/)){const s=s0.replace(/^[*#:\s]+/,'').trim();if(s.length<8||s.length>240||/^Category|^\|/.test(s)||!/今/.test(s)||/[臺台]南市|台湾|臺灣/.test(s))continue;
  const isX=/[县縣]/.test(ti)&&!/郡/.test(ti);const hasSeat=[u.seat.trad,sx].some(n=>new RegExp(n+'[县縣城]?[^，。]{0,3}[（(][^）)]*今').test(s));
  let sc=0;if(isX){if(dt>=0)sc=5-dt*.1;else if(dy.some(x=>s.slice(0,40).includes(x)))sc=4;else continue;if(!/治|位于|位於|在今|境/.test(s))sc-=2}else{if(!hasSeat)continue;sc=/治/.test(s)?4:2;if(dt>=0)sc+=1.5;else if(dy.some(x=>s.includes(x)))sc+=1}
  c.push({sc,t:ti,rev:j.rev,q:s,isX})}}
 if(c.length){c.sort((a,b)=>b.sc-a.sc);out[u.id]={n:u.name,z:u.sub||u.zhou,x:sx,d,note:u.text.slice(0,30),c:c.slice(0,3)}}}
fs.writeFileSync('loc4.json',JSON.stringify(out));const k=Object.keys(out);console.log(tot,k.length,k.filter(x=>out[x].c[0].sc>=4).length);
if(process.argv[2])for(const x of k){const r=out[x];if(r.d!==process.argv[2])continue;console.log(x,r.z,r.n,r.x,'|',r.c.slice(0,2).map(c=>c.sc.toFixed(1)+'《'+c.t+'》'+c.q.slice(0,70)).join(' ‖ '))}
