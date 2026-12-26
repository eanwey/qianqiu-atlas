// 画本站的印、匾额和标签页图标：node tools/brand/make.cjs [另一方印放到哪个文件夹]
// 全是本站自己画的线，不用字体，不描别人的图。字的写法见 README 的“印和匾额”一节。
const fs = require('fs'), path = require('path'), assert = require('assert');
const RED = '#a8281c', INK = '#1d1814', PAPER = '#f6f2e8';

// 缪篆（汉印的写法）：每个字画在 100×100 的格子里，全是横平竖直的线
const MIU = {
  qian: [[[14, 94], [14, 10], [86, 10], [86, 40], [50, 40], [50, 94]], [[30, 66], [86, 66]]],
  qiu: [[[8, 26], [8, 10], [26, 10], [26, 94]], [[6, 34], [6, 50], [46, 50], [46, 34]], [[6, 94], [6, 70], [46, 70], [46, 94]],
    [[75, 8], [75, 48]], [[58, 94], [58, 48], [92, 48], [92, 94]], [[58, 14], [58, 34]], [[92, 14], [92, 34]]],
  yu: [[[50, 2], [50, 64]], [[30, 8], [70, 8]], [[32, 20], [68, 20], [68, 46], [32, 46], [32, 20]], [[32, 33], [68, 33]], [[26, 60], [74, 60]],
    [[20, 6], [6, 6], [6, 46], [20, 46]], [[6, 26], [18, 26]], [[80, 6], [94, 6], [94, 46], [80, 46]], [[94, 26], [82, 26]],
    [[44, 74], [8, 74], [8, 96]], [[8, 88], [36, 88]], [[56, 74], [92, 74], [92, 96]], [[92, 88], [64, 88]]],
  tu: [[[8, 8], [92, 8], [92, 92], [8, 92], [8, 8]], [[40, 18], [60, 18], [60, 30], [40, 30], [40, 18]], [[50, 30], [50, 40]], [[22, 40], [78, 40]],
    [[24, 50], [76, 50], [76, 82], [24, 82], [24, 50]], [[40, 60], [60, 60], [60, 72], [40, 72], [40, 60]]],
};
// 小篆（《说文》的写法）：每个字画在 100×130 的格子里；只用 M L Q 和成对的坐标，方便整体拉伸
const XIAO = {
  qian: 'M20,124 L20,34 Q20,12 42,12 L62,12 Q84,12 84,30 Q84,48 64,48 Q52,48 52,60 L52,124 M30,84 L90,84',
  qiu: 'M25,12 L25,58 Q25,94 8,124 M25,58 Q25,94 42,124 M9,30 Q13,46 6,64 M41,30 Q37,46 44,64 ' +
    'M60,14 Q75,10 75,26 L75,124 M56,36 L56,48 Q56,60 75,60 Q94,60 94,48 L94,36 M56,124 L56,98 Q56,82 75,82 Q94,82 94,98 L94,124',
  yu: 'M50,6 L50,80 M38,16 L62,16 M41,28 L59,28 Q63,28 63,32 L63,52 Q63,56 59,56 L41,56 Q37,56 37,52 L37,32 Q37,28 41,28 M37,42 L63,42 M33,68 L67,68 ' +
    'M28,12 L16,12 Q8,12 8,20 L8,50 Q8,58 16,58 L28,58 M8,35 L26,35 M72,12 L84,12 Q92,12 92,20 L92,50 Q92,58 84,58 L72,58 M92,35 L74,35 ' +
    'M44,90 L26,90 Q12,90 12,101 Q12,114 5,124 M12,104 L38,104 M56,90 L74,90 Q88,90 88,101 Q88,114 95,124 M88,104 L62,104',
  tu: 'M24,8 L76,8 Q90,8 90,22 L90,108 Q90,122 76,122 L24,122 Q10,122 10,108 L10,22 Q10,8 24,8 ' +
    'M42,20 L58,20 Q62,20 62,24 L62,32 Q62,36 58,36 L42,36 Q38,36 38,32 L38,24 Q38,20 42,20 M50,36 L50,46 M24,46 L76,46 ' +
    'M34,58 L66,58 Q74,58 74,66 L74,100 Q74,108 66,108 L34,108 Q26,108 26,100 L26,66 Q26,58 34,58 M44,72 L56,72 Q60,72 60,76 L60,90 Q60,94 56,94 L44,94 Q40,94 40,90 L40,76 Q40,72 44,72',
};
const r = n => +n.toFixed(2);
const move = (d, x, y, sx = 1, sy = sx) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => r(x + a * sx) + ',' + r(y + b * sy));
const miu = n => MIU[n].map(l => 'M' + l.map(p => p.join(',')).join(' L')).join(' ');
// 自查：每个字都落在自己的格子里
for (const n in MIU) for (const [x, y] of MIU[n].flat()) assert(x >= 0 && x <= 100 && y >= 0 && y <= 100, n);
for (const n in XIAO) for (const [, x, y] of XIAO[n].matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) assert(x >= 0 && x <= 100 && y >= 0 && y <= 130, n);

const line = (d, color, w, join = 'round') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="${join === 'round' ? 'round' : 'square'}" stroke-linejoin="${join}"/>`;
const svg = (w, h, body, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${label ? ` role="img" aria-label="${label}"><title>${label}</title>` : ' aria-hidden="true">'}${body}</svg>\n`;
// 印：240×240，朱文，右列自上而下“千秋”，左列“輿圖”
const CELLS = { qian: [126, 14], qiu: [126, 126], yu: [14, 14], tu: [14, 126] };
const seal = glyph => `<rect x="6" y="6" width="228" height="228" rx="${glyph.rx}" fill="${PAPER}" stroke="${RED}" stroke-width="${glyph.frame}"/>` +
  line(Object.entries(CELLS).map(([n, [x, y]]) => glyph.d(n, x, y)).join(' '), RED, glyph.w, glyph.join);
const MIUZHUAN = { rx: 3, frame: 10, w: 7.5, join: 'miter', d: (n, x, y) => move(miu(n), x, y) };
const YUANZHU = { rx: 10, frame: 7, w: 4.6, join: 'round', d: (n, x, y) => move(XIAO[n], x, y, 1, 100 / 130) };
// 匾额：660×200，小篆，自右向左；左下钤印
const board = `<rect x="3" y="3" width="654" height="194" fill="${PAPER}" stroke="${INK}" stroke-width="5"/><rect x="13" y="13" width="634" height="174" fill="none" stroke="${INK}" stroke-width="1.6"/>` +
  line(['tu', 'yu', 'qiu', 'qian'].map((n, i) => move(XIAO[n], 152 + i * 122, 35)).join(' '), INK, 8) +
  `<g transform="translate(34,81) scale(.35)">${seal(MIUZHUAN)}</g>`;
const icon = `<rect width="100" height="100" rx="18" fill="${RED}"/>` + line(move(miu('qian'), 14, 14, .72), PAPER, 9, 'miter');

const out = path.join(__dirname, '..', '..', 'media', 'brand');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'seal.svg'), svg(240, 240, seal(MIUZHUAN)));
fs.writeFileSync(path.join(out, 'board.svg'), svg(660, 200, board, '小篆匾额：千秋輿圖，自右向左读'));
fs.writeFileSync(path.join(out, 'icon.svg'), svg(100, 100, icon));
if (process.argv[2]) fs.writeFileSync(path.join(process.argv[2], 'seal-yuanzhu.svg'), svg(240, 240, seal(YUANZHU)));
