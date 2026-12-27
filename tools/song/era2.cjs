const fs=require('fs'),R=process.env.ATLAS+'/';const h=fs.readFileSync(R+'index.html','utf8');const f=[...new Set([...h.matchAll(/"(data\/[^"]+\.js)"/g)].map(m=>m[1]).filter(x=>!/wenyan/.test(x)))];
module.exports=new Function(f.map(x=>fs.readFileSync(R+x,'utf8')).join('\n;')+'\n;return {ERAS,SOURCES,EVENTS,MORE}')();
