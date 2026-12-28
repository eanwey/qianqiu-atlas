const fs=require('fs');process.chdir('../../');const h=fs.readFileSync('index.html','utf8');const fl=[...h.matchAll(/"data\/([^"?]+)[^"]*"/g)].map(m=>m[1]).filter(f=>!/beisong|songzhou/.test(f));
module.exports=new Function(fl.map(f=>fs.readFileSync('data/'+f,'utf8')).join('\n')+'\nreturn {ERAS,SOURCES,PERIODS,HOLDS,TANG_ZHOU,WUDAI_ZHOU}')();process.chdir(__dirname);
