// 《旧唐书》的州 对上 维基百科表里的行；再从州词条、治所县词条里找“今……”的句子
const fs = require('fs'); const X = require('./ld.cjs')('../..');
const T2S = JSON.parse(fs.readFileSync('t2s.json', 'utf8')), simp = s => T2S[s] ?? s;
const J = JSON.parse(fs.readFileSync('jts.json', 'utf8')), R = require('./xz.cjs'), W = JSON.parse(fs.readFileSync('tz.json', 'utf8'));
const NUM = '[一二三四五六七八九十百千萬]+';
const clean = t => { t = t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, ''); for (let i = 0; i < 6; i++) t = t.replace(/\{\{[^{}]*\}\}/g, ''); return t.replace(/\[\[(?:File|Image|文件|檔案)[^\]]*\]\]/gi, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/-\{([^{}]*)\}-/g, '$1').replace(/'''?/g, ''); };
const out = [];
for (const j of J) { const h = j.head.replace(/\{\{YL\|([^}]*)\}\}/g, '$1');
  const old = h.match(new RegExp('舊[^，。]{0,3}領縣(' + NUM + ')[^，。]*，戶(' + NUM + ')，*口(' + NUM + ')')), tb = h.match(new RegExp('天寶[^戶。]{0,8}戶(' + NUM + ')，口(' + NUM + ')')), pl = h.match(new RegExp('(?:^|[^舊寶])領縣(' + NUM + ')，戶(' + NUM + ')(?:，口(' + NUM + '))?'));
  if (!old && !tb && !pl) continue; if (!j.xian.length) continue;
  const name = simp(j.name), seat = simp(j.xian[0]).replace(/[州汉春隋]$/, m => m);
  const r = R.find(r => simp(r.zhou) === name && r.dao.slice(0, 2) === simp(j.dao).slice(0, 2)) || R.find(r => simp(r.zhou) === name) || R.find(r => simp(r.alt) === name);
  out.push({ dao: simp(j.dao), name, trad: j.name, v: j.v, seat, seatTrad: j.xian[0], old: old?.slice(1), tb: tb?.slice(1), pl: pl?.slice(1), row: r });
}
module.exports = { out, W, clean, simp };
if (require.main === module) { console.log('州', out.length, '对上表', out.filter(o => o.row).length, '；没对上：', out.filter(o => !o.row).map(o => o.name).join(' '));
  console.log('县名和表不同：', out.filter(o => o.row && simp(o.row.seat).replace(/县$/, '') !== o.seat).map(o => `${o.name}:${o.seat}/${o.row.seat}`).join(' ')); }
