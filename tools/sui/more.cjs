// 第二遍补今地：隋朝的治所县，和《旧唐书·地理志》里某个州排在第一的县同名的，沿用本站唐朝那一条查到的今地。
// 在仓库根目录运行：node tools/sui/more.cjs      只填还空着的行，写回 data/periods/suijun.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'), file = path.join(root, 'data', 'periods', 'suijun.js');
const files = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/"data\/([^"?]+)[^"]*"/g)].map(m => m[1]);
const { ERAS, SOURCES, SUI_JUN, TANG_ZHOU } = new Function(files.map(f => fs.readFileSync(path.join(root, 'data', f), 'utf8')).join('\n') + '\nreturn { ERAS, SOURCES, SUI_JUN, TANG_ZHOU };')();
// 人逐条看过以后不要的：唐朝那一条的原话自己说隋朝的治所在别处
const DROP = { '庐陵郡': '词条说隋朝的庐陵县在今吉水县东北，唐朝永淳元年才移到今吉安' };
// 人再查到的六处：词条的固定版本、词条名、原话、今地、经度、纬度、维基数据编号（坐标照维基数据）、怎么找到的（x n z 的意思见 suijun.js 开头）
const HAND = {
  '丹阳郡': [95076109, '江宁县', '其后有多次变更，位于今天的南京市', '南京市', 118.77889, 32.06083, 'Q16666', 'x'],
  '渔阳郡': [78220296, '无终县', '县城位于今天津市蓟州区渔阳镇一带', '蓟州区', 117.40139, 40.04428, 'Q1205847', 'x'],
  '永平郡': [93495707, '永平郡', '复改藤州为永平郡，治所在永平县（今藤县东北、北流江东岸）', '藤县', 110.92435, 23.37661, 'Q1314049', 'z'],
  '下邳郡': [89457486, '宿豫区', '县城遗址在今宿迁市宿城区郑楼镇古城山南麓', '宿城区', 118.29093, 33.94294, 'Q1197787', 'n'],
  '楼烦郡': [94722446, '静乐县', '改汾源县为静乐县', '静乐县', 111.93276, 38.35654, 'Q174034', 'n'],
  '清河郡': [94667215, '清河县', '北齐为武成县，隋改清河县', '清河县', 115.6659, 37.07119, 'Q1196622', 'n'],
};
let text = fs.readFileSync(file, 'utf8'), n = 0;
const put = (r, at) => { const old = '    ' + JSON.stringify(r) + ',', now = '    ' + JSON.stringify([...r.slice(0, 12), at, r[13]]) + ',';
  if (text.split(old).length !== 2) throw new Error('找不到原来的一行：' + r[0]);   // 自检：原来的一行要逐字对得上
  text = text.replace(old, () => now); n++; };
for (const r of SUI_JUN.rows) {
  if (r[12] || DROP[r[2]]) continue;
  if (HAND[r[2]]) { put(r, HAND[r[2]]); continue; }
  const t = TANG_ZHOU.rows.filter(t => t[5] === r[5]);
  if (t.length !== 1) continue;   // 没有同名的，或同名的不止一个：不取
  const [id, , zhou, , vol, , , , , , , , , , , seatQ, jtsRev] = t[0], spot = ERAS.tang.units.find(u => u.id === id).now.spots[0];
  if (!spot?.wd) continue;
  const [key, quote] = spot.ev[0], src = SOURCES[key];
  if (!/^w\d+$/.test(key)) throw new Error('出处不是维基百科：' + key);
  put(r, [src.rev, src.title.match(/“(.+)”/)[1], quote, spot.place, spot.lon, spot.lat, spot.wd, 'p', zhou, vol, seatQ, jtsRev]);
}
fs.writeFileSync(file, text);
console.log('补了', n, '个郡');
