const {rd,strip,num}=require('./lib.cjs'),fs=require('fs'),out=[],zs=[];
for(const v of [14,15]){const {rev,text}=rd('s-南齊書_卷'+v);let z=null,j=null;for(const raw of strip(text).split('\n')){const l=raw.trim();let m;
 if(m=l.match(/^==\s*(.+?)\s*==$/)){z={name:m[1],vol:v,rev,intro:''};zs.push(z);j=null}
 else if(z&&(m=l.match(/^'''(.+?)'''(.*)$/))){j={zhou:z.name,vol:v,rev,name:m[1],note:m[2].replace(/\{\{\*\|([^{}]*)\}\}/g,'$1').trim(),xians:[]};out.push(j)}
 else if(z&&!j&&l)z.intro+=l.replace(/^[　\s]+/,'').replace(/\{\{\*\|([^{}]*)\}\}/g,'$1');
 else if(j&&l&&!/^[:：-]|^[　\s]*[右凡]|領郡如左/.test(l)){const t=l.replace(/\{\{\*\|[^{}]*\}\}/g,'').replace(/^[　\s]+/,'');if(!j.line)j.line=l.split('{{')[0].replace(/^[　\s]+/,'').trim();j.xians.push(...t.split(/[　\s]+/).filter(Boolean).map(x=>x.replace(/建武二年省$|令，.*$/,'')))}}}
fs.writeFileSync('qi.json',JSON.stringify({zs,out}));console.log(zs.length,out.length,zs.map(z=>z.name+out.filter(o=>o.zhou===z.name).length+':'+z.intro.slice(0,12)).join('|'));console.log(out.filter(o=>!/郡$/.test(o.name)||!o.xians.length||o.note).map(o=>o.name+'/'+o.note+'/'+o.xians.slice(0,2)).join(' ; ').slice(0,1800));
