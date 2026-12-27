// 把《宋书·州郡志》四卷拆成 州 → 郡 → 县。在放着 wiki 子文件夹的临时文件夹里运行：node a.cjs > a.json   （加 -v 只看摘要）
const fs = require('fs');
const D = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
// 中文数字 → 数：先按萬分开，再按千、百、十
const num = s => { if (!s) return null; const wan = s.includes('萬'), [w, r] = wan ? s.split('萬') : ['', s]; const part = t => { let n = 0, d = 0; for (const c of t) { if (D[c]) d = D[c]; else if (c === '千') { n += (d || 1) * 1000; d = 0; } else if (c === '百') { n += (d || 1) * 100; d = 0; } else if (c === '十') { n += (d || 1) * 10; d = 0; } else return NaN; } return n + d; }; return (wan ? part(w) || 1 : 0) * 10000 + part(r); };   // “萬四千”就是一万四千
const N = '[一二三四五六七八九十百千萬]+', out = []; let zhou = null, jun = null;
for (const v of [35, 36, 37, 38]) {
  const j = JSON.parse(fs.readFileSync(`wiki/wikisource-宋書_卷${v}.json`, 'utf8'));
  const text = j.text.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, '');
  for (const raw of text.split('\n')) {
    const line = raw.replace(/\{\{\*\|([^{}]*)\}\}/g, '$1').trim(), bare = raw.replace(/\{\{\*\|[^{}]*\}\}/g, '').trim();   // line 带小字注，bare 不带
    if (!line || /^[=|{}]/.test(line)) continue;
    const z = bare.match(/^(.{1,4}州)刺史[，。]/), c = bare.match(/^:+\s*(.+?)(令|長|侯相|公相|伯相|子相|男相|相)[，。]/), g = !z && !c && !bare.startsWith(':') && bare.match(/^(.{1,6}?)(太守|尹|內史|相)[，。]/);
    if (z) { zhou = { name: z[1], vol: v, rev: j.rev, text: line }; jun = null; }
    else if (g && zhou) {
      const m = line.match(new RegExp(`領縣(${N})。?(?:戶(${N})，口(${N}))?`));
      jun = { zhou: zhou.name, vol: v, rev: j.rev, name: g[1], title: g[2], first: line.split('。')[0] + '。', nums: m ? m[0] : '', xian: m ? num(m[1]) : null, hu: m ? num(m[2]) : null, kou: m ? num(m[3]) : null, far: (line.match(/去京都[^。]*。/) || [''])[0], xians: [] };
      out.push(jun);
    } else if (c && jun) jun.xians.push([c[1], c[2], line.replace(/^:+\s*/, '').split('。')[0] + '。']);
  }
}
if (process.argv.includes('-v')) { const zs = [...new Set(out.map(r => r.zhou))]; console.log(zs.length, '州', out.length, '郡', out.reduce((a, r) => a + r.xians.length, 0), '县'); for (const z of zs) console.log(z, out.filter(r => r.zhou === z).map(r => `${r.name}${r.title[0]}/${r.xians[0]?.[0] || '×'}${r.xian === r.xians.length ? '' : `(${r.xian}≠${r.xians.length})`}${r.hu === null ? '·无户' : ''}`).join(' ')); }
else console.log(JSON.stringify(out));
