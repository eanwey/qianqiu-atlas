// a.json + names.txt → b.json：路、历年名字、哪几年有、治所；和唐、五代、隋的州对今地
const fs=require('fs'),X=require('./era.cjs'),{execFileSync}=require('child_process');
const A=JSON.parse(fs.readFileSync('a.json','utf8')),N={};for(const l of fs.readFileSync('names.txt','utf8').split('\n'))if(l&&l[0]!=='#'){const [t,n,o]=l.split('|');N[t]={x:n==='x',n,o};}
const FIX=s=>s.replace(/靑/g,'青').replace(/淸/g,'清').replace(/髙/g,'高').replace(/眞/g,'真').replace(/鎭/g,'鎮').replace(/甯/g,'寧').replace(/衞/g,'衛').replace(/鄕/g,'鄉').replace(/呉/g,'吳').replace(/爲/g,'為').replace(/黃/g,'黃').replace(/陞/g,'升').replace(/鴈/g,'雁').replace(/暦/g,'曆').replace(/歴/g,'歷').replace(/晉/g,'晉').replace(/里安/g,'瑞安');
const SEAT={應天府:'宋城',浚州:'黎陽',鄜州:'洛交',襲慶府:'瑕',拱州:'襄邑',濟州:'鉅野',開封府:'開封',廣濟軍:'定陶',光化軍:'乾德',懷安軍:'金水',濟南府:'歷城',漢州:'雒',江陰軍:'江陰',和州:'歷陽',安慶府:'懷寧',豐州:'',慶陽府:'安化',濠州:'鍾離'};
const out=[];let lu='';
for(const o of A){if(/論|京$/.test(o.name)||o.lv<3)continue;if(/路$/.test(o.name)&&o.lv===3){lu=o.name;continue;}
 let L=/^(京畿路|河東路|兩浙路|福建路|成都府路|潼川府路|利州路|夔州路|廣南東路|廣南西路|燕山府路|雲中府路)$/.test(o.lu)?o.lu:lu;
 if(['江州'].includes(o.name))L='江南東路';
 const m=N[o.name+'@'+o.lu]||N[o.name];if(m?.x||N[o.name+'@'+L]?.x)continue;
 const names=(m?.n||FIX(o.name)).split(',').map((s,i)=>{const r=s.match(/^(\d+)?(.*)$/);return [+(r[1]||960),r[2]];});
 const open=m?.o?m.o.split(',').map(s=>{const [a,b]=s.split('-');return [+a||960,+b||1279];}):null;
 out.push({t:o.name,v:o.v,rev:o.rev,lu:L,names,open,seat:o.name in SEAT?SEAT[o.name]:FIX(o.seat||'').replace(/畿$/,''),sq:o.sq,xian:o.xian,xq:o.xq,hu:o.hu,kou:o.kou,hq:o.hq,paras:o.paras});}
const S=[...new Set(out.flatMap(o=>[o.seat,o.lu,...o.names.map(n=>n[1])]))].filter(Boolean);
const T=JSON.parse(execFileSync('python',['-c','import sys,json;sys.path[:0]=["../lib"];from opencc import OpenCC;c=OpenCC("t2s");a=json.loads(sys.stdin.buffer.read().decode("utf8"));sys.stdout.buffer.write(json.dumps({s:c.convert(s) for s in a}).encode())'],{input:JSON.stringify(S)}).toString());
const FS={干宁军:'乾宁军',干州:'乾州',干德:'乾德',岳州:'岳州',邛州:'邛州'};const s=x=>FS[T[x]]||T[x]||x;
for(const o of out){o.names=o.names.map(([y,n])=>[y,s(n),n]);o.ss=s(o.seat);o.lus=s(o.lu);
 const has=u=>u.now?.spots?.[0]?.lon!==undefined,cand=[];
 for(const e of ['tang','wudai','sui','yuangu'].slice(0,3))for(const u of X.ERAS[e].units)if(has(u)&&u.seat?.name===o.ss){const same=o.names.some(n=>n[1]===u.name);cand.push([same?0:1,e==='tang'?0:1,u.id,u.name,u.now.spots[0].place,u.now.spots[0].lon,u.now.spots[0].lat]);}
 cand.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);o.at=cand[0]||null;
 if(!o.at)for(const e of ['tang','wudai'])for(const u of X.ERAS[e].units)if(has(u)&&!o.near&&o.names.some(n=>n[1]===u.name))o.near=[u.id,u.name,u.seat.name,u.now.spots[0].place];}
fs.writeFileSync('b.json',JSON.stringify(out));
const ok=out.filter(o=>o.at&&!o.at[0]),alt=out.filter(o=>o.at&&o.at[0]),no=out.filter(o=>!o.at);
console.log(out.length,'同名同县',ok.length,'\n县同州不同',alt.length,alt.map(o=>o.names.at(-1)[1]+'/'+o.ss+'='+o.at[3]+o.at[4]).join(' '),'\n没有',no.length,no.map(o=>o.names[0][1]+'/'+o.ss+(o.near?'~'+o.near.slice(1).join(','):'')+'@'+o.lus).join(' '));
