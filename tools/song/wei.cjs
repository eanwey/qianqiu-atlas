const {rd,strip,num}=require('./lib.cjs'),fs=require('fs'),out=[],zs=[];const N='[一二三四五六七八九十百千萬]+';
for(const v of ['上','中','下']){const {rev,text}=rd('s-魏書_卷106'+v);let z=null,j=null;for(const raw of strip(text).split('\n')){const l=raw.trim();let m;
 if(m=l.match(/^==\s*(.+?)\s*==$/)){z={name:m[1],vol:v,rev,line:''};zs.push(z);j=null;continue}
 if(!z||!l)continue;
 if(/^[^:]/.test(l)&&!z.line)z.line=l.replace(/\{\{\*\|([^{}]*)\}\}/g,'$1');
 else if(m=l.match(/^:([^:{\s　]+?)(?:\{\{\*\|([^{}]*)\}\})?$/)){j={zhou:z.name,vol:v,rev,name:m[1],note:m[2]||'',xians:[]};out.push(j)}
 else if(j&&(m=l.match(new RegExp('^:+領縣('+N+')'))))j.xian=num(m[1]),j.xq=m[0].replace(/^:+/,'');
 else if(j&&(m=l.match(new RegExp('^:+戶('+N+')[　\\s]*口('+N+')'))))j.hu=num(m[1]),j.kou=num(m[2]),j.hq=m[0].replace(/^:+/,'');
 else if(j&&/^::[^:]/.test(l))for(const c of l.slice(2).split(/[　]{2,}/)){const q=c.match(/^([^{]+)(?:\{\{\*\|([^{}]*)\}\})?/);if(q)j.xians.push([q[1].trim(),q[2]||''])}
 else if(l[0]===':'&&!/^:+領郡|^:+戶/.test(l))console.log('??',v,z.name,l.slice(0,60))}}
for(let i=out.length;i--;)if(/□/.test(out[i].name))out.splice(i,1);   // 郡名缺字的两个不收
fs.writeFileSync('wei.json',JSON.stringify({zs,out}));for(const v of '上中下')console.log(v,zs.filter(z=>z.vol===v).map(z=>z.name+out.filter(o=>o.zhou===z.name).length+'('+z.line.slice(z.name.length,z.name.length+14)+')').join(' '));console.log(out.length,'郡治注明',out.filter(o=>o.xians.some(x=>/郡治/.test(x[1]))||/治/.test(o.note)).length,'县数不符',out.filter(o=>o.xian!==o.xians.length).map(o=>o.name+o.xian+'/'+o.xians.length).join(' '));
