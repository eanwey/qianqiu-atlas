// 人说出今地，在州、县、今地的词条里找写明这一点的一句。node loc.cjs → at.json，打印给人看
const fs=require('fs'),{execFileSync}=require('child_process');const {T,out}=JSON.parse(fs.readFileSync('pg.json','utf8')),B=JSON.parse(fs.readFileSync('b.json','utf8'));
const W={};for(const l of fs.readFileSync('want.txt','utf8').split('\n')){const [n,p]=l.split(':');if(p)W[n.split('/')[0]]={n,p:p.split('|')};}
const plain=t=>{t=t.replace(/<!--[^]*?-->/g,'').replace(/<ref[^>]*\/>|<ref[^]*?<\/ref>/g,'');for(let i=0;i<4;i++)t=t.replace(/\{\{(?:lang[^|{}]*|LSCNK|link-[a-z]+|le|tsl)\|[^{}]*\}\}/gi,'').replace(/\{\{[^{}]*\}\}/g,'');return t.replace(/\{\|[^]*?\|\}/g,'').replace(/-\{([^{}|]*)\}-/g,'$1').replace(/\[\[(?:File|Image|文件|Category|分类)[^\]]*\]\]/gi,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/'''?|<[^>]+>/g,'').replace(/&nbsp;/g,' ');};
const all={};for(const [k,p] of Object.entries(out))if(p&&!p.dis)all[k]=p;
const uniq=[...new Set(Object.values(all).map(p=>p.title))],tx={};for(const p of Object.values(all))tx[p.title]??=plain(p.text).split(/[。；\n]/).map(s=>s.trim()).filter(s=>s.length>7&&s.length<220);
const flat=[...new Set(Object.values(tx).flat())];fs.writeFileSync('fl.json',JSON.stringify(flat));
execFileSync('python',['-c','import sys,json;sys.path[:0]=["../lib"];from opencc import OpenCC;c=OpenCC("t2s");a=json.load(open("fl.json",encoding="utf8"));json.dump(dict(zip(a,c.convert("\\x01".join(a)).split("\\x01"))),open("fs.json","w",encoding="utf8"),ensure_ascii=False)']);
const S=JSON.parse(fs.readFileSync('fs.json','utf8')),res={},miss=[];
for(const o of B){if(o.at&&!o.at[0])continue;const key=o.names[0][1],w=W[key+(o.lus==='夔州路'&&key==='南平军'?'@':'')]||W[key+(o.lus==='燕山府路'?'@燕':'')]||W[key+(o.lus==='云中府路'?'@云':'')]||W[key]||o.names.map(n=>W[n[1]]).find(Boolean);if(!w){miss.push(key+'(没写)');continue;}
 const nm=o.names.map(n=>n[1]).concat(o.ss?[o.ss+'县']:[]),best=[];
 const pages=[...new Set([...(T[key+'@'+o.lus]||[]),...w.p])];
 for(const t of pages){const p=all[t];if(!p)continue;for(const s of tx[p.title]){const x=S[s]||s;const hit=w.p.find(q=>x.includes(q)||x.includes(q.replace(/(?:市|县|区|镇)$/,''))&&q.replace(/(?:市|县|区|镇)$/,'').length>1);const own=w.p.includes(t);if(!hit&&!own)continue;
   const named=nm.filter(n=>x.includes(n));const seatIn=o.ss&&x.includes(o.ss);if(!named.length&&!seatIn)continue;
   let sc=(named.length?2:0)+(seatIn?1:0)+(/治/.test(x)?2:0)+(/宋/.test(x)?2:0)+(/今/.test(x)?2:0)+(hit?2:0)-(own&&!hit?1:0);
   if(/治(?:所)?(?:在|于)?[^，。（]{0,8}（[^）]*今/.test(x))sc+=2;if(/[汉魏晋隋]/.test(x)&&!/宋/.test(x))sc-=1;if(s.length>120)sc-=1;best.push([sc,p.title,s,hit||w.p[0],p.rev]);}}
 best.sort((a,b)=>b[0]-a[0]||a[2].length-b[2].length);const b=best[0];if(!b||b[0]<5){miss.push(key+'/'+o.ss+(b?'~'+b[0]+b[2].slice(0,60):''));continue;}
 res[o.t+'@'+o.lus]={title:b[1],q:b[2],place:b[3],rev:b[4],sc:b[0]};}
fs.writeFileSync('at.json',JSON.stringify(res,null,1));
for(const [k,r] of Object.entries(res))console.log(k,r.sc,'→',r.place,'|',r.title,'|',r.q.slice(0,130));console.log('没找到',miss.length,miss.join('\n'));
