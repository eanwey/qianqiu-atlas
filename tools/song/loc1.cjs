// 第一遍：能不能沿用本站别的时期同一座城
const fs=require('fs'),{ERAS,SONG_JUN}=require('./eras.cjs');const N=JSON.parse(fs.readFileSync('sqw.json')).s,s=x=>N[x]||x,bare=x=>x.replace(/[郡国县尹]$/,'').replace(/^邺$/,'邺');
const pool=[];for(const e of ['xijin','donghan','xihan'])for(const u of ERAS[e].units){const p=u.now.spots.find(x=>x.lon!==undefined);if(p&&u.now.spots.length===1)pool.push({e,id:u.id,jun:bare(u.name),seat:bare(u.seat.name),lon:p.lon,lat:p.lat})}
const w=JSON.parse(fs.readFileSync('wei.json')).out,q=JSON.parse(fs.readFileSync('qi.json')).out;
const song=ERAS.nanbeichao.units.filter(u=>u.of==='nb-song');
let a=0,b=0;const W=w.map(r=>{const zi=r.xians.findIndex(x=>/郡治/.test(x[1])),x=r.xians[zi<0?0:zi];if(!x)return{};const c=bare(s(x[0])),jn=bare(s(r.name)),note=s(x[1])||x[1];
 const own=/(?:漢|晉)[^。]*?屬(?=[，。、]|$)/.test(x[1]);
 const hit=pool.filter(p=>p.seat===c&&(own&&p.jun===jn||[...x[1].matchAll(/(?:漢|晉)[^。，]*?屬([^，。]{1,4})/g)].some(m=>bare(s(m[1])||m[1]).replace(/^故/,'')===p.jun||m[1]===ERAS[p.e].units.find(u=>u.id===p.id).trad.replace(/[郡國]$/,''))));
 if(hit.length){a++;return{id:hit[0].id,n:hit.length,c}}return{}});
const Q=q.map(r=>{const c=r.xians[0];if(!c)return{};const m=song.find(u=>u.trad.replace(/郡$/,'')===r.name.replace(/郡$/,'')&&u.seat.trad===c&&u.now.spots.length);if(m){b++;return{id:m.id}}return{}});
console.log('魏',a,'/',w.length,'齐',b,'/',q.length);console.log(w.map((r,i)=>W[i].id?r.zhou+r.name+':'+W[i].c+'→'+W[i].id:'').filter(Boolean).join(' '));
fs.writeFileSync('loc1.json',JSON.stringify({W,Q}));
