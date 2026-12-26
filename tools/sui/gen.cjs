// 生成 data/periods/suijun.js：隋朝的郡（《隋书·地理志》），每郡的州、统县数、户数、治所、今地。node gen.cjs 输出文件
const fs = require('fs'), R = JSON.parse(fs.readFileSync('sui/d.json', 'utf8')), A = JSON.parse(fs.readFileSync('sui/a.json', 'utf8')), W = JSON.parse(fs.readFileSync('sui/wd.json', 'utf8')), N = JSON.parse(fs.readFileSync('sui/names2.json', 'utf8'));
const D = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const cn = s => { if (!s) return null; let n = 0, sec = 0, d = 0; for (const c of s) { if (D[c]) d = D[c]; else if (c === '十') { sec += (d || 1) * 10; d = 0; } else if (c === '百') { sec += (d || 1) * 100; d = 0; } else if (c === '千') { sec += (d || 1) * 1000; d = 0; } else if (c === '萬') { n += (sec + d || 1) * 10000; sec = 0; d = 0; } } return n + sec + d; };
console.assert(cn('三十萬八千四百九十九') === 308499 && cn('十') === 10 && cn('一十三萬二百三十二') === 130232 && cn('二十二') === 22, 'cn');
// 维基文库这一版的错字：照维基百科“隋朝行政区划”的表改，原文的写法留在引文里。[郡或县在这一版里的写法, 改成, 表里的写法]
const FIX = { 彤陽郡: ['丹阳郡', '丹陽郡'], 鼓水: ['彭水', '彭水縣'], 安樂: ['安德', '安德县'] };
const rows = R.map(r => { const a = A.out.find(o => o.name === r.name), tong = a.tong || (a.lead.match(/統縣[一二三四五六七八九十]+/) || [''])[0], m = tong.match(/統縣([一二三四五六七八九十]+)(?:，[戶戸]([一二三四五六七八九十百千萬]+))?/);
  const fj = FIX[r.name], fs0 = r.name === '平原郡' || r.name === '黔安郡' ? FIX[r.seat] : null, w = r.now && W[r.now];
  const note = (a.xian.find(x => x.name === r.seat) || {}).note?.replace(/\{\{YL\|([^{}|]*)\}\}/g, '$1') || '';
  const seatQ = r.dai ? r.seat + note.slice(0, note.indexOf('帶郡') + 2) : tong + '。' + r.seat;   // 写“帶郡”的，从县名连着小注引到“帶郡”为止（引文必须是原文里连着的一段）；没有写的，引“統縣……”和紧跟着排在第一的县
  // d.json 里有今地句子的那些行，rev 是词条的版本号；《隋书》那一卷的版本号从 a.json 取
  return [N[r.name][1], N[r.zhou][0], fj ? fj[0] : N[r.name][0], r.name, r.vol, fs0 ? fs0[0] : N[r.seat][0], r.seat, m ? cn(m[1]) : null, m && m[2] ? cn(m[2]) : null, tong, r.dai ? 1 : 0, seatQ,
    w && w.lon !== undefined ? [r.rev, r.title, r.sent, w.title.replace(/\s*\(.*$/, ''), +w.lon.toFixed(6), +w.lat.toFixed(6), w.wd, r.from || 'x'] : 0, fj ? fj[1] : fs0 ? fs0[1] : 0]; });
const body = `// 隋朝的郡。由 tools/sui/ 里的脚本照《隋书·地理志》（维基文库点校本卷 29—31）生成，不要手改。
// 每行：编号、州、郡名、原文写法、《隋书》卷次、治所（简、原文）、统县数、户数、原文、治所是不是写了“帶郡”、治所的引文、
// 今地（词条的固定版本、词条名、原话、今地、经度、纬度、维基数据编号、怎么找到的：x 县的词条写明今地／n 县名转到今天的市县词条／z 郡的词条／o 人说出今地再找到的一句）、
// 维基文库这一版写错的字照维基百科“隋朝行政区划”的表改了的，这里是表里的写法
// 许可：CC BY-SA 4.0，见 LICENSE-DATA。
const SUI_JUN = {
  table: ${A.wrev},   // 维基百科“隋朝行政区划”的固定版本
  rev: ${JSON.stringify(Object.fromEntries([29, 30, 31].map(v => [v, A.out.find(o => o.vol === v).rev])))},   // 《隋书》各卷的固定版本
  rows: [
${rows.map(r => '    ' + JSON.stringify(r)).join(',\n')},
  ],
};
`;
fs.writeFileSync(process.argv[2], body.replace(/\n/g, '\r\n'));
console.log('郡', rows.length, '有今地', rows.filter(r => r[12]).length, '没有户数', rows.filter(r => r[8] === null).map(r => r[2]).join(' '), '| 县数合计', rows.reduce((a, r) => a + r[7], 0), '| 编号重复', rows.length - new Set(rows.map(r => r[0])).size);
