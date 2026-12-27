const fs=require('fs');const out=[];
for(const v of [37,38,39,40,41]){const pg=JSON.parse(fs.readFileSync(`wiki/遼史_卷${v}.json`,'utf8'));let t=pg.text.replace(/\{\{header2[^]*?\n?\}\}/,'').replace(/\{\{YL\|([^}]*)\}\}/g,'$1').replace(/<ref[^]*?<\/ref>/g,'').replace(/-\{([^{}]*)\}-/g,'$1').replace(/\{\{[^{}]*\}\}/g,'');
 let dao='';const L=t.split(/\n+/).map(s=>s.replace(/[\s　]/g,'')).filter(Boolean);
 for(let i=0;i<L.length;i++){const s=L[i],h=s.match(/^=+(.*?)=+$/);if(h){if(/道$/.test(h[1]))dao=h[1];continue;}const m=s.match(/^([一-鿿]{1,4}[州府軍城])，/);if(m)out.push({v,rev:pg.rev,dao,name:m[1],head:s.slice(0,110),next:(L[i+1]||'').slice(0,40),hu:s.match(/戶[一二三四五六七八九十百千萬]+/)?.[0]});}}
fs.writeFileSync('liao.json',JSON.stringify(out));let d='';for(const o of out){if(o.dao!==d)console.log('#',d=o.dao,o.v);console.log(o.name+'|'+o.head.slice(o.name.length+1,64));}
