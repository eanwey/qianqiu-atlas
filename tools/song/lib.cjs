const fs=require('fs');
const D={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,两:2,兩:2};
exports.num=s=>{if(!s)return null;const p=t=>{let n=0,d=0;for(const c of t){if(D[c])d=D[c];else if(c==='千'){n+=(d||1)*1000;d=0}else if(c==='百'){n+=(d||1)*100;d=0}else if(c==='十'){n+=(d||1)*10;d=0}else return NaN}return n+d};const [w,r]=s.includes('萬')?s.split('萬'):['',s];return (s.includes('萬')?p(w)||1:0)*10000+p(r)};
exports.rd=f=>JSON.parse(fs.readFileSync('wiki/'+f+'.json','utf8'));
exports.strip=t=>{t=t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g,'').replace(/\{\{YL\|([^{}|]*)\}\}/g,'$1').replace(/\{\{!\|([^{}|]*)[^{}]*\}\}/g,'$1');t=t.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1');return t};
