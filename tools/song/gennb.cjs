// 合成 data/periods/qiweijun.js，并把刘宋第二遍的今地写进 songat.js 的部分。node gennb.cjs <仓库根>
const fs=require('fs'),ROOT=process.argv[2]+'/',J=f=>JSON.parse(fs.readFileSync(f)),{s:N,q:QI,w:WI}=J('sqw.json'),s=x=>N[x]||x;
const q=J('qi.json'),w=J('wei.json'),L1=J('loc1.json'),AT=J('at.json');   // at.json：编号 → [版本, 词条, 原话, 今地, 经度, 纬度, 维基数据] 或本站别处的编号
const DROP1=new Set(['北平郡|朝鮮','遼東郡|襄平','徧城郡|廣武','定陽郡|臨戎','東恒農郡|西城']);
const revs={};for(const r of [...q.out,...w.out])revs[(typeof r.vol==='number'?'q':'w')+r.vol]=r.rev;
const Q=q.out.map((r,i)=>{const x=r.xians[0]||'';return[QI[i],s(r.zhou),s(r.name),r.name,r.vol,s(x),x,r.xians.length,r.note,r.line||'',L1.Q[i].id||AT[QI[i]]||null]});
const seen={};w.zs.forEach((z,i)=>{seen[z.name]=(seen[z.name]||0)+1});const vol={};
// 同名的州（谯州、光州、义州、洛州在志里各有两个）：靠它们在书里隔开来分
let last='',cnt={},lab='';const W=w.out.map((r,i)=>{if(r.zhou!==last||(i&&w.out[i-1].vol!==r.vol)){last=r.zhou;cnt[r.zhou]=(cnt[r.zhou]||0)+1;lab=s(r.zhou)+(seen[r.zhou]>1?(cnt[r.zhou]>1?'（志里后一个）':'（志里前一个）'):'')}
 const zi=r.xians.findIndex(x=>/郡治/.test(x[1])),x=r.xians[zi<0?0:zi]||['',''],id1=L1.W[i].id&&!DROP1.has(r.name+'|'+x[0])?L1.W[i].id:null;
 return[WI[i],lab,s(r.name),r.name,r.vol,s(x[0]),x[0],zi>=0?1:0,r.xian||null,r.hu||null,r.kou||null,r.note.split('。')[0],r.xq||'',r.hq||'',x[1].split('。')[0],id1||AT[WI[i]]||null]});
const js=v=>JSON.stringify(v);
const S=Object.entries(AT).filter(([k])=>k.startsWith('so-'));
fs.writeFileSync(ROOT+'data/periods/qiweijun.js',`// 南齐的郡（《南齐书·州郡志》卷 14—15）和东魏、西魏的郡（《魏书·地形志》卷 106 上中下），由 tools/song 生成，不要手改。
// 今地那一格：一组是词条的版本、题目、原话、今地、经纬度、维基数据编号；一个编号是沿用本站别处的那一条；null 是没有查到。
// QI_JUN 每行：编号，州，郡（简、原字），卷，排在第一的县（简、原字），列了几个县，郡名下的小注，列县的那一行，今地
const QI_JUN = { revs: ${js(Object.fromEntries(Object.entries(revs).filter(([k])=>k[0]==='q').map(([k,v])=>[k.slice(1),v])))}, rows: [
${Q.map(r=>'  '+js(r)+',').join('\n')}
] };
// WEI_JUN 每行：编号，州，郡（简、原字），卷，治所（简、原字），志里写没写“郡治”，县数，户，口，小注的第一句，县数和户口的原文，治所那个县的小注第一句，今地
const WEI_JUN = { revs: ${js(Object.fromEntries(Object.entries(revs).filter(([k])=>k[0]==='w').map(([k,v])=>[k.slice(1),v])))}, rows: [
${W.map(r=>'  '+js(r)+',').join('\n')}
] };
// 刘宋的郡第二遍查到的今地（第一遍借西晋的，见 nanbeichao.js）
const SONG_AT = {
${S.map(([k,v])=>`  '${k}': ${js(v)},`).join('\n')}
};
`);
console.log('齐',Q.length,Q.filter(r=>r[10]).length,'魏',W.length,W.filter(r=>r[15]).length,'宋第二遍',S.length);
