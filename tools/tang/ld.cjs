// 载入站点全部资料（不含 src/ 里的页面脚本）：const X=require('./ld.cjs')(repo)
const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=repo=>{const html=fs.readFileSync(path.join(repo,'index.html'),'utf8');
 const first=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!f.startsWith('src/'));
 const later=JSON.parse('['+html.match(/const LATER = \[([\s\S]*?)\]/)[1].replace(/,\s*$/,'')+']');
 const c={console};vm.createContext(c);let src='';
 for(const f of [...first,...later]) if(!/app\.js/.test(f)) src+=fs.readFileSync(path.join(repo,f),'utf8')+'\n';
 const names=[...src.matchAll(/^(?:const|let) ([A-Za-z_0-9]+)/gm)].map(m=>m[1]);
 vm.runInContext(src+'\n;globalThis.__X={'+[...new Set(names)].join(',')+'}',c);return c.__X};
