// 用还没有加这一轮今地的那一版（提交里的），免得自己借自己的
const {execFileSync}=require('child_process'),g=f=>execFileSync('git',['-C',process.env.ATLAS,'show',(process.env.BASE||'c1765d6')+':'+f],{maxBuffer:1e8}).toString();const h=g('index.html');const f=[...new Set([...h.matchAll(/"(data\/[^"]+\.js)"/g)].map(m=>m[1]).filter(x=>!/wenyan/.test(x)))];
module.exports=new Function(f.map(g).join('\n;')+'\n;return {ERAS,SOURCES,SONG_JUN}')();
