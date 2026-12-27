// 《宋史·地理志》六卷 → 路 → 府州军监：等级、崇宁户口、县数、排在第一的县。node a.cjs > a.json；-v 看摘要
const fs = require('fs'), out = [], NUM = '[一二三四五六七八九十百千萬万]+';
const clean = t => { for (let n = 0; n < 3; n++) t = t.replace(/-\{([^{}]*)\}-/g, '$1'); return t.replace(/\{\{(?:YL|\*)\|([^{}]*)\}\}/g, '$1').replace(/\{\{header2[^]*?\n\}\}/, ''); };
const D = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const cn = s => { if (!s) return null; let n = 0, sec = 0, d = 0; for (const c of s) { if (D[c]) d = D[c]; else if (c === '十') { sec += (d || 1) * 10; d = 0; } else if (c === '百') { sec += (d || 1) * 100; d = 0; } else if (c === '千') { sec += (d || 1) * 1000; d = 0; } else if (/[萬万]/.test(c)) { n += (sec + d || 1) * 10000; sec = 0; d = 0; } } return n + sec + d; };
for (const v of ['085', '086', '087', '088', '089', '090']) { const pg = JSON.parse(fs.readFileSync(`wiki/宋史_卷${v}.json`, 'utf8')); let lu = '';
  const parts = clean(pg.text).split(/^(==+[^=\n]+==+)\s*$/m);
  for (let i = 1; i < parts.length; i += 2) { const lv = parts[i].match(/^=+/)[0].length, name = parts[i].replace(/=/g, '').trim(), paras = parts[i + 1].split(/\n+/).map(s => s.replace(/[\s　]+/g, '')).filter(Boolean), t = paras.join('\n');
    if (lv === 2) lu = name;
    const hu = t.match(new RegExp('崇[寧甯][^戸戶。]{0,6}[戸戶](' + NUM + ')(?:[，、。]?口(' + NUM + '))?')), xi = t.match(new RegExp('縣([一二三四五六七八九十]+)[：:。，]'));
    const inl = v < 88 && t.match(new RegExp('縣' + NUM + '[：:。]([^，。、：]{1,4})[，。、]([^。]*。)?')); const k = paras.findIndex(p => new RegExp('縣' + NUM + '[：:]?$').test(p)), seat = k >= 0 ? paras[k + 1]?.match(/^([^，。：]{1,4})[，。]/)?.[1] : inl?.[1] || null;
    out.push({ v: +v, rev: pg.rev, lu, lv, name, head: paras[0]?.slice(0, 160), hu: cn(hu?.[1]), kou: cn(hu?.[2]), hq: hu?.[0], xian: cn(xi?.[1]), xq: xi?.[0], seat, sq: k >= 0 ? paras[k + 1]?.slice(0, 40) : inl?.[0]?.slice(0, 40) || null, paras }); } }
if (process.argv[2] === '-v') { let l = ''; for (const o of out) { if (o.lu !== l) { l = o.lu; console.log('\n■', o.v, l, out.filter(x => x.lu === l && x.lv > 2).length); } if (o.lv > 2) process.stdout.write(`${o.name}(${o.seat || '?'}${o.hu ? '' : '·无户'}${o.kou ? '' : '·无口'}·${o.xian ?? '?'}) `); } }
else fs.writeFileSync('a.json', JSON.stringify(out));
