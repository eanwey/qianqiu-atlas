/* ---------- 地图 ---------- */
// 亚尔勃斯等积圆锥投影，单位是公里；要和 map/basemap.js、terrain 里的图一致
const n1 = 25 * rad, n2 = 47 * rad, cone = (Math.sin(n1) + Math.sin(n2)) / 2;
const C = Math.cos(n1) ** 2 + 2 * cone * Math.sin(n1);
const rho = lat => EARTH * Math.sqrt(C - 2 * cone * Math.sin(lat * rad)) / cone;
const project = ({ lon, lat }) => { const a = cone * (lon - 105) * rad, r = rho(lat); return [r * Math.sin(a), r * Math.cos(a) - rho(30)]; };

// 地形图覆盖的范围：x, y, 宽, 高（公里）
const picture = (src, box) => { const img = new Image(); img.onload = () => draw(); img.src = src; return { img, box }; };
const BOX = [-2650, -2300, 5300, 3950], bases = {};
const OUT = [-5600, -3300, 11200, 6000], outers = {};   // 外围底图的范围，由 tools/map/outer.py 生成
// 四套底图：素色、起伏、地形、卫星。用到哪套才载入哪套
const folder = () => ({ flat: 'media/terrain/flat/', plain: 'media/terrain/plain/', color: 'media/terrain/', sat: 'media/terrain/sat/' })[show.base];
const pale = () => show.base === 'flat' || show.base === 'plain';   // 浅底图：疆域用实色
const base0 = () => bases[folder()] ??= picture(folder() + 'china.webp', BOX);
// 近看用的分块地形，看到哪里才载入哪里。由 tools/map/relief.py 生成，格子要一致
const TILES = { x: -1500, y: -1450, size: 580, have: ['0_0', '1_0', '1_1', '1_2', '1_3', '1_4', '2_0', '2_1', '2_2', '2_3', '2_4', '2_5', '3_0', '3_1', '3_2', '3_3', '3_4', '3_5', '4_0', '4_1', '4_2', '4_3', '4_4', '5_0', '5_1', '5_2', '5_3'] };
const tiles = new Map();
// split 和 dir：卫星图还有更细的一级，每块再分 3×3，放在 near/ 里
function tile(name, split = 1, dir = '') {
  const [i, j] = name.split('_').map(Number), size = TILES.size / split, box = [TILES.x + i * size, TILES.y + j * size, size, size];
  const [l, t] = [view.x - W / 2 / view.k, view.y - H / 2 / view.k];
  if (box[0] > l + W / view.k || box[0] + box[2] < l || box[1] > t + H / view.k || box[1] + box[3] < t) return null;
  const src = `${folder()}${dir}${name}.webp`;
  if (!tiles.has(src)) tiles.set(src, picture(src, box));
  return tiles.get(src);
}

function trace(path, deltas, close) {
  const p = [];
  for (let i = 0, x = 0, y = 0; i < deltas.length; i += 2) p.push([(x += deltas[i]) / 10, (y += deltas[i + 1]) / 10]);
  path.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++) path.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  path.lineTo(...p[p.length - 1]);
  if (close) path.closePath();
}
const riverPaths = Array.from({ length: 6 }, () => new Path2D());
for (const [w, d] of RIVERS) trace(riverPaths[w], d);
// 长江：HydroRIVERS 的线到江阴以西为止，海岸线（map/coast.js）的江口从南通以西开始，中间空了八十多公里。把两份数据各自的端点直线接上
trace(riverPaths[5], [14100, -3270, 830, 110]);   // 最细的两级在 map/basemap-near.js，近看才画，后载入
const lakePath = new Path2D(), lakeNames = [];
let seaNear = null, seaFar = null; const seas = {};   // 今天的海（图框减去 map/coast.js 的陆地），近看和远看各一份
for (const [name, d] of LAKES) {
  trace(lakePath, d, true);
  if (!name) continue;
  let x = 0, y = 0, sx = 0, sy = 0;
  for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; sx += x; sy += y; }
  lakeNames.push([name, sx / d.length * 2 / 10, sy / d.length * 2 / 10]);
}

// 新朝没有单独的图：沿用西汉的疆域，合成一块。新朝改了州制，所以不画州界；西域照旧单列
function asOne(R, name, color) {
  if (R.base) return { ...R, edges: R.edges.map(([kind, d]) => [kind === '推' ? '' : kind, d]), states: [{ ...R.base, name, color }] };   // 秦：文件里本来就有整个的一片
  const west = R.states.filter(s => s.name === '西域'), keep = new Set(west.flatMap(s => s.rings.flat()).map(i => i < 0 ? ~i : i));
  return { ...R, edges: R.edges.map(([kind, d], i) => [kind === '州' ? keep.has(i) ? '界' : '' : kind, d]), states: [...west, { name, color, at: [640, -250], r: 700, rings: R.states.filter(s => s.name !== '西域').flatMap(s => s.rings), more: R.states.filter(s => s.name !== '西域').flatMap(s => s.more || []) }] };
}
// 疆域：哪个时期的 realm 文件不在，就不画哪个
const REALMS = () => ({
  donghan: typeof REALM === 'undefined' ? null : oneHue(REALM, '#c8553d', ['西域']),
  xihan: typeof REALM_XIHAN === 'undefined' ? null : oneHue(REALM_XIHAN, '#c8553d', ['西域']),
  xin: typeof REALM_XIHAN === 'undefined' ? null : (R => ({ ...R, states: R.states.map(s => s.name === '西域' ? { ...s, color: mix('#8fb86a', '#fff', 52) } : s) }))(asOne(REALM_XIHAN, '新', '#8fb86a')),
  qin: typeof REALM_QIN === 'undefined' ? null : oneHue({ ...REALM_QIN, base: REALM_QIN.states[0], states: REALM_QIN.states.slice(1) }, REALM_QIN.states[0].color),   // 第一片是整个秦，后面是各郡（tools/map/qinjun.py）
  sanguo: typeof REALM_SANGUO === 'undefined' ? null : REALM_SANGUO,
  xijin: typeof REALM_XIJIN === 'undefined' ? null : oneHue(REALM_XIJIN, '#7568b8'),
  zhanguo: typeof REALM_ZHANGUO === 'undefined' ? null : REALM_ZHANGUO,
  chunqiu: typeof REALM_CHUNQIU === 'undefined' ? null : REALM_CHUNQIU,
  hanchu: typeof REALM_HANCHU === 'undefined' ? null : REALM_HANCHU,
  chuhan: typeof REALM_CHUHAN === 'undefined' ? null : REALM_CHUHAN,
  dongjin: typeof REALM_DONGJIN === 'undefined' ? null : REALM_DONGJIN,
  nanbeichao: typeof REALM_NANBEICHAO === 'undefined' ? null : REALM_NANBEICHAO,
  sui: typeof REALM_SUI === 'undefined' ? null : { ...REALM_SUI, '609z': oneHue(REALM_SUI['609z'], '#d9925a') },
  tang: typeof REALM_TANG === 'undefined' ? null : { ...REALM_TANG, 640: oneHue(REALM_TANG[640], '#d8a23c', ['羁縻州']) },   // 藩镇各管各的，仍然各用各的颜色
  wudai: typeof REALM_WUDAI === 'undefined' ? null : REALM_WUDAI,
  beisong: typeof REALM_BEISONG === 'undefined' ? null : REALM_BEISONG,
  nansong: typeof REALM_NANSONG === 'undefined' ? null : REALM_NANSONG,
  minguo: typeof REALM_MINGUO === 'undefined' ? null : oneHue(REALM_MINGUO, '#e08a4a'),
  qing: typeof REALM_QING === 'undefined' ? null : oneHue(REALM_QING, '#6f7fc0'),
  ming: typeof REALM_MING === 'undefined' ? null : oneHue(REALM_MING, '#cd5c4b'),
  yuan: typeof REALM_YUAN === 'undefined' ? null : oneHue(REALM_YUAN, '#4aa598'),
  ...(typeof REALM_EARLY === 'undefined' ? {} : REALM_EARLY),
  yuangu: typeof GAINS === 'undefined' ? null : { edges: [['', [project({ lon: 97, lat: 38 }), project({ lon: 118.5, lat: 24.5 }), project({ lon: 124, lat: 45.5 })].flat().map((v, i, a) => Math.round((v - (a[i - 2] ?? 0)) * 10))]], states: [], rough: true, fade: 60 },   // 远古没有底：各考古文化都在 gains.js 里，按年份画
});
// 统一的朝代：各州用同一种颜色的深浅，一眼看出是一国；相邻的两州不同深浅（两州共用一段界线，就是相邻；没画界线的大概范围，中心离得近就算相邻）
// 河流当时的名字。隋以前照《水经》各篇的篇名（河水、江水、淮水……），汉水见《汉书·地理志》；隋以后照《元和郡县图志》里的叫法，湘江、沅江没有查到不同的叫法，照写今名
const OLD_RIVERS = { 黄河: '河水', 长江: '江水', 淮河: '淮水', 渭河: '渭水', 汾河: '汾水', 汉江: '汉水', 沅江: '沅水', 湘江: '湘水', 赣江: '赣水' };
const TANG_RIVERS = { 长江: '大江', 淮河: '淮水', 渭河: '渭水', 汾河: '汾水', 汉江: '汉水', 赣江: '赣水' };
const TONES = [['#fff', 52], ['#fff', 14], ['#fff', 34], ['#000', 7], ['#fff', 68]];
function oneHue(R, color, loose = []) {
  const near = R.states.map(s => new Set(s.rings.flat().map(i => i < 0 ? ~i : i))), tone = [];
  return { ...R, states: R.states.map((s, n) => {
    const used = tone.filter((t, m) => s.near ? s.near.includes(R.states[m].name) : R.rough ? Math.hypot(s.at[0] - R.states[m].at[0], s.at[1] - R.states[m].at[1]) < (s.r + R.states[m].r) * 1.4 : [...near[m]].some(i => near[n].has(i)));
    tone[n] = loose.includes(s.name) ? 4 : [0, 1, 2, 3].find(t => !used.includes(t)) ?? 0;
    return { ...s, color: mix(color, ...TONES[tone[n]]) };
  }) };
}
const mix = (a, b, share) => { const rgb = c => (c.length < 5 ? [...c.slice(1)].map(x => x + x) : c.match(/\w\w/g)).map(x => parseInt(x, 16)), to = rgb(b); return '#' + rgb(a).map((v, i) => Math.round(v + (to[i] - v) * share / 100).toString(16).padStart(2, '0')).join(''); };
function buildRealm(R, zhou) {
  if (!R) return null;
  const line = d => { const p = []; for (let i = 0, x = 0, y = 0; i < d.length; i += 2) p.push([(x += d[i]) / 10, (y += d[i + 1]) / 10]); return p; };
  const lines = R.edges.map(e => line(e[1])), kinds = {};
  R.edges.forEach(([kind], i) => { const path = kinds[kind] ??= new Path2D(); lines[i].forEach((p, j) => j ? path.lineTo(...p) : path.moveTo(...p)); });
  const all = lines.flat(), bbox = [Math.min(...all.map(p => p[0])), Math.max(...all.map(p => p[0])), Math.min(...all.map(p => p[1])), Math.max(...all.map(p => p[1]))];   // 疆域的外框，取景用
  const states = R.states.map(s => {
    const path = new Path2D();
    for (const ring of s.rings) { ring.flatMap(i => i < 0 ? [...lines[~i]].reverse() : lines[i]).forEach((p, j) => j ? path.lineTo(...p) : path.moveTo(...p)); path.closePath(); }
    for (const d of s.more || []) { line(d).forEach((p, j) => j ? path.lineTo(...p) : path.moveTo(...p)); path.closePath(); }   // 向海多出的一圈，见 tools/map/seaward.py
    const own = s.rings.flat().flatMap(i => lines[i < 0 ? ~i : i]);
    return { ...s, path, box: [Math.min(...own.map(p => p[0])), Math.max(...own.map(p => p[0])), Math.min(...own.map(p => p[1])), Math.max(...own.map(p => p[1]))] };
  });
  const rivers = (R.rivers || []).map(r => { const path = new Path2D(); trace(path, r.line); return { ...r, path }; });
  // 各国里面分州（map/realm/parts.js）：推出来的大概范围，叠在国的颜色上分深浅
  const parts = zhou?.parts.map(s => { const path = new Path2D(); for (const d of s.rings) { line(d).forEach((p, j) => j ? path.lineTo(...p) : path.moveTo(...p)); path.closePath(); } return { ...s, path }; });
  if (zhou) { kinds.分 = new Path2D(); for (const d of zhou.edges) line(d).forEach((p, j) => j ? kinds.分.lineTo(...p) : kinds.分.moveTo(...p)); }
  return { kinds, states, parts, rivers, rough: R.rough, fade: R.fade || 90, bbox };
}

// 一个时期有几张疆域图的（snaps），y 年用年份最近的那一张
// 这一年用哪张图：写了 from 的，从那一年起用；没写的，用年份最近的一张
const snapOf = (e, y) => e?.snaps?.reduce((a, b) => (b.from ? y >= b.from : Math.abs(b.at - y) < Math.abs(a.at - y)) ? b : a);
// 每个时期第一次看到时才准备。main 是平时画的那一点：对照图集支持的一说，没有就用列在最前的一说
const eras = {};
const zhouParts = key => typeof PARTS === 'undefined' ? null : PARTS[key];
function prepare(id) {
  return eras[id] ??= {
    ...ERAS[id], id, realm: ERAS[id].snaps ? null : buildRealm(REALMS()[id], zhouParts(id)),
    // 一个时期有几张图的：每张各备一份。统一的朝代（one）另备合成一片的一份，远看时用
    snaps: ERAS[id].snaps?.map(s => { const R = REALMS()[id]?.[s.at], one = ERAS[id].one; return { ...s, realm: buildRealm(REALMS()[id]?.[s.inner] || R, zhouParts(id + s.at)), whole: R && one ? buildRealm(asOne(R, one.name, one.color)) : null }; }),   // inner：进去以后另画一张（唐的藩镇）
    mass: ERAS[id].one && !ERAS[id].snaps && REALMS()[id] ? buildRealm(asOne(REALMS()[id], ERAS[id].one.name, ERAS[id].one.color)) : null,   // 只有一张图的统一朝代：合成一片的那一份
    // 后来才得到的地方（map/realm/gains.js）：没到那一年就不涂色，那里的郡也不画
    gains: (typeof GAINS === 'undefined' ? null : GAINS[id])?.map(g => { const path = new Path2D(); for (const d of g.rings) { let x = 0, y = 0; for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; i ? path.lineTo(x / 10, y / 10) : path.moveTo(x / 10, y / 10); } path.closePath(); } const edge = g.edge && new Path2D(); for (const d of g.edge || []) { let x = 0, y = 0; for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; i ? edge.lineTo(x / 10, y / 10) : edge.moveTo(x / 10, y / 10); } } return { ...g, path, edge }; }),
    posts: ERAS[id].posts?.map(p => ({ ...p, p: project(p) })),
    capital: ERAS[id].capital && [ERAS[id].capital].flat().map(c => ({ ...c, p: project(c) })),   // 都城可以不止一座，各有年份
    around: (ERAS[id].around || []).map(([name, lon, lat, to]) => [name, project({ lon, lat }), to]),   // to：哪一年归了别人，从那年起不写
    units: ERAS[id].units.map(u => { const pts = plotted(u).map(s => ({ ...s, p: project(s) })), at = { pts, main: pts.find(s => s.atlas) || pts[0] };
      const moves = typeof MOVES !== 'undefined' && MOVES[u.id]?.map(m => m.now ? { ...m, ...(p => ({ pts: p, main: p[0] }))(plotted(m).map(s => ({ ...s, p: project(s) }))) } : { ...m, seat: m.seat || u.seat, now: u.now, ...at });   // 迁过都的国：每一座都城一段（data/shared/moves.js）；没有另写今地的就是本来那一座
      return { label: 'e', ...u, ...at, ...(moves ? { moves } : {}) }; }),
  };
}
const svg = $('svg'), canvas = $('land'), ctx = canvas.getContext('2d');
const show = { realm: true, nature: true, city: true, base: 'plain' };
let loaded = false, wait = null;   // 其余的资料到齐了没有；没到齐时想做的事，到齐了再做
let W = 1, H = 1, view = { x: 0, y: 0, k: 1 }, home, picked = '', zhou = '', matches = null;   // picked 是郡国，zhou 是州

const at = ([x, y]) => [(x - view.x) * view.k + W / 2, (y - view.y) * view.k + H / 2];
// 资料栏盖住的左边、时间轴盖住的底边，都不算可用画面
let captionIn;
let bare = false;   // 只看地图
// 手机和竖着拿的平板另有版面（src/phone.css，两处的条件要一样）：竖着拿时资料栏从下面升上来，盖住的是底边；手机横着拿时在左边
const sheet = matchMedia('(orientation: portrait) and (max-width: 1024px), (max-width: 700px) and (min-height: 501px)'), small = matchMedia('(orientation: portrait) and (max-width: 1024px), (max-width: 700px) and (min-height: 501px), (orientation: landscape) and (max-height: 500px)');
const cover = () => sheet.matches ? 0 : $('panel').getBoundingClientRect().right;
const base = () => bare ? H : Math.min($('time').getBoundingClientRect().top, sheet.matches && $('panel').offsetHeight ? Math.max(H * .42, $('panel').getBoundingClientRect().top) : H);   // 资料展开到满屏时，图仍按半屏排，别缩成一点

// 不让画面跑到地形图外面
// 竖着的窗口（例如手机）比图还高，就让图居中，上下留空
const least0 = () => Math.max(W / BOX[2], Math.min(H, W) / BOX[3]);
// 又宽又矮的窗口里，一个时期的疆域要整片看得见，图就得比窗口窄：最小只缩到刚好看全这一时期
const least = () => { const w = whole(); return w.k ? Math.min(least0(), w.k) : least0(); };
// 屏幕上一个网页像素合几个真的像素（手机把网页缩小了看，就不到 1）
const density = () => Math.min(2, (devicePixelRatio || 1) * Math.min(1, window.visualViewport?.scale || 1));
// 最多放大到每公里几个像素。卫星图最细 200 米一格，再放大就糊，所以只到图上一格合屏幕 1.2 格为止
const most = () => show.base === 'sat' ? 6 / Math.max(1, density()) : 9;
function clamp(v) {
  // 特别宽的窗口：往里收一点，不露出外围底图的边
  const inOut = (v, a, size, view, seen = view, before = 0) => size * k < seen ? v : Math.min(a + size - (seen - view / 2) / k, Math.max(a + (view / 2 - before) / k, v));   // seen：底下被时间轴盖住的不算（手机）
  const [x, y, w, h] = BOX, k = Math.min(most(), Math.max(least(), v.k)), hold = (v, a, size, view, before, after) => { const lo = a + (view / 2 - before) / k, hi = a + size - (view / 2 - after) / k; return Math.min(Math.max(lo, hi), Math.max(Math.min(lo, hi), v)); };   // 图比窗口大：不露出图外（左栏和时间轴底下可以露，那里本来就看不见）；图比窗口小：整张图留在窗口里
  return { k, x: inOut(hold(v.x, x, w, W, cover(), 0), OUT[0], OUT[2], W, W, cover()), y: inOut(hold(v.y, y, h, H, 0, H - base()), OUT[1], OUT[3], H, sheet.matches ? base() : H) };
}
function fit(pts, minSpan) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), left = cover(), low = base();
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const sx = Math.min(110, (W - left) * .13), sy = Math.min(120, low * .14);   // 上面要让开右上角的按钮
  const k = Math.min((W - left - 2 * sx) / Math.max(x1 - x0, minSpan), (low - 2 * sy) / Math.max(y1 - y0, minSpan));
  return { k, x: (x0 + x1) / 2 - left / 2 / k, y: (y0 + y1) / 2 + (H - low) / 2 / k };
}
// 看一个郡国：先看周围 320 公里；候选点挨得太近，就再放大到分得开
function focus(u) {
  if (!u.pts.length) return focusZhou(zhouOf(u.zhou));   // 今地不详的，看它所在的州
  const pts = u.pts.map(s => s.p), wide = fit(pts, 320), tight = fit(pts, 1);
  const gaps = pts.flatMap((a, i) => pts.slice(i + 1).map(b => Math.hypot(a[0] - b[0], a[1] - b[1])));
  const k = Math.min(tight.k, Math.max(wide.k, 34 / Math.min(...gaps))), shift = 1 / wide.k - 1 / k;
  return { k, x: wide.x + cover() / 2 * shift, y: wide.y - (H - base()) / 2 * shift };
}

// 灰斜线的花纹，线距不随缩放变
let hatched = null;
function hatch(k) {
  if (!hatched) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 10; x.strokeStyle = '#6f6f6f'; x.lineWidth = 2.4; for (const d of [-10, 0, 10]) { x.beginPath(); x.moveTo(d, 10); x.lineTo(d + 10, 0); x.stroke(); } hatched = ctx.createPattern(c, 'repeat'); }
  hatched.setTransform(new DOMMatrix().scale(1 / k));
  return hatched;
}
// 放得越大，色块越淡：图集比例小，边界误差有十几公里
// 统一的朝代远看是一片、一个名字；放大、选了州或搜索时进到里面，看它的道和州
// 拖时间轴换到一个统一的朝代：当时放大到多少，就先在这么大的图上写朝代的名字；再放大一点才进去（crossed：换过来时的比例）
let crossed = 0;
const inside = () => !era?.one || !!(zhou || picked || matches || citied) || !evented && view.k >= (whole(false).k || least0()) * 1.6 && view.k > crossed * 1.02;
// 远古：看考古，还是看五帝的传说。两样不同时画
let tale = false;
const cultureOn = name => !!(typeof HOLDS === 'undefined' ? null : HOLDS.yuangu)?.some(h => h.who === name && h.y[0] <= year && year < h.y[1]);   // 这一年有没有这个考古文化
const plain = () => (!!era?.plain || scattered()) && !(zhou && !picked);
// 统一的朝代四分五裂的年份（汉末、唐末）：都城在别家手里，或四成以上的州郡归了别家。这时不写州名，只写各家；剩下没写谁占着的，写朝代的名字
let scat = ['', false, [], 1];   // [哪一年，是不是四分五裂，还在手里的郡，占几成]
function scattered() {
  if (!era?.one || tale) return false;
  const key = era.id + year + (snapNow?.at || '');
  if (scat[0] !== key) {
    const f = notYet().filter(g => g.who && g.color && g.who !== era.one.name), held = p => f.some(g => probe.isPointInPath(g.path, ...p, 'evenodd')), all = f.length ? units.filter(u => u.main && u.zhou && !u.cap && !u.shut) : [], free = all.filter(u => !held(u.main.p));
    scat = [key, !!f.length && (free.length < all.length * .6 || [...capsNow(), ...units.filter(u => capNow(u) && !u.whose).map(u => u.main)].some(c => c?.p && held(c.p))), free, all.length ? free.length / all.length : 1];
  }
  return scat[1];
}
// 占着地方的一家这一年叫什么：武则天时唐朝叫周，它的羁縻州也跟着叫
const called = n => era.one && (n === era.one.name || n === era.loose) ? n.replace(era.one.name, oneName()) : n;
// 这一年图上的各家：[名字，颜色，点了去哪里]
function powersNow() {
  if (!era || !realm || era.relics) return [];
  const got = new Map(), add = (n, c) => c && !got.has(n) && got.set(n, c), f = notYet().filter(g => g.who && g.color), split = scattered();
  if (era.one) { if (!f.length) return []; if (!split || scat[2].length) add(oneName(), oneColor()); }
  else for (const s of realm.states) { const h = gone(s.name, year) ? heirOf(s.name, year) : s.name; if (h && (!holdOf(h) || h === s.name || f.some(g => g.who === h))) add(h, colorIn(h)); }   // 接手的那一家这一年已经改了国号（蒙古、元）：不写旧名
  for (const g of [...f].sort((a, b) => b.r - a.r)) add(called(g.who), g.color);
  return [...got].map(([n, c]) => [n, c, units.find(u => u.name === n && !u.of)?.id || groups.find(g => g.name === n)?.id || (noteOf(n) ? noteId(n) : n === (era.one && oneName()) && noteOf(era.one.name) ? noteId(era.one.name) : era.loose && n === called(era.loose) ? noteId(era.loose) : '')]);
}   // 隋：九州只是《隋书》的排法，不是官府，走近了也不分片，仍写朝代的名字
const seen = () => ((!inside() || plain()) && (snapNow?.whole || era?.mass)) || realm;
const isIslet = u => !!(era?.islets && realm && u.main && !realm.states.some(s => s.name === u.name) && !gone(u.name, year));   // 没有自己那片颜色的小国
// y 年这片地是谁的：国还在就是它自己；亡了的、还没立的，照存亡表（MORE.fates）的 won、was、held 找下去；没有写的返回 null
function heirOf(name, y, n = 0) {
  const g = gone(name, y), f = g && fate(name), next = f && (g.word === '一度被灭' ? f.held : g.word === '还没建国' ? f.was : f.won);
  return !g || next === name ? name : next && n < 6 ? heirOf(next, y, n + 1) : null;
}
// 这一年还没得到的地方
const notYet = () => tale ? [] : era?.gains?.filter(g => year < g.y && !(year < g.from) && (!g.snap || g.snap === snapNow?.at)).map(g => ({ ...g, color: g.color?.[0] === '=' ? colorIn(g.color.slice(1)) : g.color })) || [];   // color：当时占着它的那一家的颜色
// 一国的颜色：这张图上没有它，就用它在同一时期别的图上的颜色
const colorIn = name => [realm, ...(era.snaps || []).map(s => s.realm)].flatMap(r => r?.states || []).find(s => s.name === name)?.color || era.gains?.find(g => g.who === name && g.color && g.color[0] !== '=')?.color || Object.values(ERAS).find(e => e.one?.name === name)?.one.color;   // 这一时期的图上都没有的（晋、隋）：用它自己那个朝代的颜色
// 考古文化的大概范围：没有界线，边上分几层向外淡出
function clouds(list, k) {
  const a = pale() ? .62 : show.base === 'sat' ? .4 : .45, fade = realm.fade;
  for (const g of list) {
    ctx.save(); ctx.globalCompositeOperation = pale() ? 'multiply' : 'source-over'; ctx.fillStyle = ctx.strokeStyle = g.color; ctx.lineJoin = 'round';
    ctx.globalAlpha = a; ctx.fill(g.path, 'evenodd');
    const out = new Path2D(); out.rect(-1e5, -1e5, 2e5, 2e5); out.addPath(g.path); ctx.clip(out, 'evenodd'); ctx.globalAlpha = a / 24;
    for (let i = 1; i <= 24; i++) { ctx.lineWidth = fade / 12 * i; ctx.stroke(g.path); }   // 分得细，放大了也看不出一圈一圈
    ctx.restore();
  }
}
const NUDGE = [0, -.25, .25, -.5, .5, -.75, .75, -1, 1].flatMap(i => [0, -.5, .5, -1, 1, -1.5, 1.5, -2, 2, -3, 3].map(j => [i, j])).sort((a, b) => Math.hypot(a[0] * 2, a[1]) - Math.hypot(b[0] * 2, b[1]));   // 名字从正中往外挪的次序，单位是字块的宽和高
const TONE = ['rgba(255,255,255,.3)', '', 'rgba(255,255,255,.15)', 'rgba(0,0,0,.08)'];   // 一国里相邻的州分深浅
function drawRealm(k, realm = seen()) {
  const strong = Math.min(1, Math.max(.35, 1.35 - k * .6)), later = notYet();
  ctx.save();
  if (later.length) { const keep = new Path2D(); keep.rect(-1e5, -1e5, 2e5, 2e5); for (const g of later) keep.addPath(g.path); ctx.clip(keep, 'evenodd'); }
  for (const s of realm.states) {
    const heir = heirOf(s.name, year), color = heir === s.name ? era.one && s.name === era.one.name ? oneColor() : s.color : heir && colorIn(heir);   // 这一年还没有或已经亡了的国：涂接手的那一国的颜色；出处没有写归了谁的，画灰斜线
    ctx.fillStyle = color || hatch(k);
    if (realm.rough) {   // 只知道大概范围：不画界线，边缘分六层向外淡出（一般 90 公里，楚汉 30 公里）
      const a = (pale() ? .6 : show.base === 'sat' ? .34 : .4);
      // 淡出的边只画在所有颜色的外面：邻居之间不再互相压出一道深色
      if (!realm.outAll) { realm.outAll = new Path2D(); realm.outAll.rect(-1e5, -1e5, 2e5, 2e5); for (const t of realm.states) realm.outAll.addPath(t.path); }
      const out = realm.outAll;
      if (pale()) ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = a; ctx.fill(s.path, 'evenodd');
      if (!color) { ctx.globalCompositeOperation = 'source-over'; continue; }   // 画斜线的不留彩色的边
      ctx.save(); ctx.clip(out, 'evenodd'); ctx.strokeStyle = color; ctx.lineJoin = 'round'; ctx.globalAlpha = a / 6;
      for (let i = 1; i <= 6; i++) { ctx.lineWidth = realm.fade / 3 * i; ctx.stroke(s.path); }
      ctx.restore(); ctx.globalCompositeOperation = 'source-over'; continue;
    }
    if (pale()) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .5 + .32 * strong; ctx.fill(s.path, 'evenodd'); ctx.globalCompositeOperation = 'source-over'; continue; }
    if (show.base === 'sat') { ctx.globalAlpha = .12 + .36 * strong; ctx.fill(s.path, 'evenodd'); continue; }
    ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = .55 * strong; ctx.fill(s.path, 'evenodd');
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .16 * strong; ctx.fill(s.path, 'evenodd');
  }
  // 各国里面分州：同一国的颜色分深浅
  if (realm.parts && year >= (era.partsFrom ?? -9999)) for (const p of realm.parts) { const t = TONE[p.tone % 4]; if (t) { ctx.globalAlpha = pale() ? 1 : .5; ctx.fillStyle = t; ctx.fill(p.path, 'evenodd'); } }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // 落在别国颜色里的小国：不画范围，只在 drawMarks 里标都城、写国名
  ctx.globalAlpha = 1;
  // 没得到的地方和已有的地方之间：补一条当时的边界。趁“没得到的地方不画”还管用时画，只露出靠已有这一侧的半条
  const edge = () => { if (later.length) { const all = new Path2D(); for (const s of realm.states) all.addPath(s.path); ctx.clip(all); ctx.strokeStyle = pale() ? 'rgba(90,50,50,.55)' : '#7b1f3a'; ctx.lineWidth = 3 / k; if (!realm.rough) for (const g of later) if (!g.edge) ctx.stroke(g.path); } ctx.restore();
    if (era.relics) return clouds(later, k);
    for (const g of later) if (g.color) { ctx.save(); ctx.globalCompositeOperation = pale() ? 'multiply' : 'source-over'; ctx.globalAlpha = pale() ? .5 + .32 * strong : .4; ctx.fillStyle = g.color; ctx.fill(g.path, 'evenodd'); ctx.restore();
      // 和它自己那一片接着的：深浅照最近的一州，不留下一块颜色不同的补丁
      const near = g.edge && year >= (era.partsFrom ?? -9999) && realm.parts?.filter(p => p.of === g.who).sort((a, b) => Math.hypot(a.at[0] - g.at[0], a.at[1] - g.at[1]) - Math.hypot(b.at[0] - g.at[0], b.at[1] - g.at[1]))[0], tone = near && TONE[near.tone % 4];
      if (tone) { ctx.save(); ctx.globalAlpha = pale() ? 1 : .5; ctx.fillStyle = tone; ctx.fill(g.path, 'evenodd'); ctx.restore(); }
      ctx.strokeStyle = pale() ? 'rgba(255,255,255,.75)' : '#7b1f3a'; ctx.lineWidth = 1.5 / k; ctx.stroke(g.edge || g.path); } };
  const line = (kind, color, width, dash = []) => { if (!realm.kinds[kind]) return; ctx.strokeStyle = color; ctx.lineWidth = width / k; ctx.setLineDash(dash.map(d => d / k)); ctx.stroke(realm.kinds[kind]); };
  // 有的地方这一年还没得到：界线只画靠里的半边，免得外面留下一圈细线
  const half = !realm.rough && later.some(g => !g.color) ? 2 : 1;
  if (half > 1) { const all = new Path2D(); for (const s of realm.states) all.addPath(s.path); ctx.clip(all); }
  if (pale()) {
    line('州', 'rgba(255,255,255,.75)', 1.6); line('界', 'rgba(90,50,50,.55)', 1.5 * half); line('推', 'rgba(90,50,50,.7)', 1.5, [6, 5]); if (year >= (era.partsFrom ?? -9999)) line('分', 'rgba(255,255,255,.85)', 1.2, [5, 4]);
    ctx.setLineDash([]); edge();
    return line;
  }
  line('州', 'rgba(255,255,255,.85)', 3.4); line('州', '#5b3a4a', 1.3, [7, 4]);
  line('界', 'rgba(255,255,255,.9)', 5 * half); line('界', '#7b1f3a', 2.4 * half);
  if (year >= (era.partsFrom ?? -9999)) line('分', 'rgba(255,255,255,.9)', 1.6, [5, 4]);
  line('推', 'rgba(255,255,255,.9)', 4); line('推', '#7b1f3a', 1.8, [6, 5]);   // 推出来的界线：虚线
  ctx.setLineDash([]); edge();
  return line;
}

const focusZhou = p => {
  const pts = units.filter(u => u.zhou === p.name).flatMap(u => u.pts.map(s => s.p)), s = realm?.states.find(s => s.name === p.name);
  // 一个圆点都没有的州，看图上那一州的中间一块
  return fit(pts.length || !s ? pts : [[s.at[0] - s.r, s.at[1] - s.r], [s.at[0] + s.r, s.at[1] + s.r]], 300);
};
// 打开一个时期先看哪里：整片疆域都落在资料栏右边、时间轴上面、右边那列按钮左边。没有疆域图的时期看全图
const boxOf = list => list.reduce((a, s) => [Math.min(a[0], s.box[0]), Math.max(a[1], s.box[1]), Math.min(a[2], s.box[2]), Math.max(a[3], s.box[3])], [1e9, -1e9, 1e9, -1e9]);
// all：连这一年在疆域图以外的地方（唐朝的安西、漠北）也框进来
const whole = (all = true) => {
  let b = era?.frame ? boxOf(realm.states.filter(s => !era.frame.includes(s.name))) : (snapNow?.whole || era?.mass || realm)?.bbox;   // 不用 seen()：它要问 inside()，inside() 又要问这里
  const left = cover(), low = base(), k0 = least0();
  if (all && b && era.loose) for (const g of notYet()) if (g.who === era.one.name || g.who === era.loose) b = [Math.min(b[0], g.at[0] - g.r * 1.2), Math.max(b[1], g.at[0] + g.r * 1.2), Math.min(b[2], g.at[1] - g.r), Math.max(b[3], g.at[1] + g.r)];
  if (!b) return { x: -left / 2 / k0, y: -300 + (H - low) / 2 / k0, k: 0 };
  const top = sheet.matches ? 60 : 12, right = sheet.matches ? 0 : 64, pad = sheet.matches ? 6 : 14, w = Math.max(b[1] - b[0], 1800), h = Math.max(b[3] - b[2], 1400);
  const k = Math.max(Math.min((W - left - right - 2 * pad) / w, (low - top - 2 * pad) / h), Math.max(W - left, W * .8) / OUT[2], sheet.matches ? low / OUT[3] : 0);   // 再小就露出图边了；手机竖着放，清、民国整片看得见时底图不够高，先铺满，要看全再缩小；左栏盖住的那一段不算（元、清比底图的可见部分还大），但最多让两成
  const spare = bare ? 0 : Math.min(150, Math.max(0, (W - left - right - 2 * pad - (b[1] - b[0]) * k) / 2 - 8));   // 左右有空，就往左让一让，别叫图例挡住东边
  return { k, x: (b[0] + b[1]) / 2 - (left - right) / 2 / k + spare / k, y: (b[2] + b[3]) / 2 - (top + low - H) / 2 / k };
};

function drawLand() {
  // 手机把 1280 宽的网页缩小了看，屏幕上没有那么多像素：照屏幕真有的像素画，不多画
  const dpr = density(), { k } = view;
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - view.x * k), dpr * (H / 2 - view.y * k));
  ctx.imageSmoothingQuality = 'high';
  // 图比窗口窄时会露出图外：图外一律是纸色，图的四周画一圈图廓线，像一张印出来的图（底图资料只到这里）
  ctx.fillStyle = '#e6dfd0'; ctx.fillRect(OUT[0] - 9000, OUT[1] - 9000, OUT[2] + 18000, OUT[3] + 18000);
  ctx.fillStyle = '#4a3d31'; ctx.fillRect(OUT[0] - 6 / k, OUT[1] - 6 / k, OUT[2] + 12 / k, OUT[3] + 12 / k);
  ctx.fillStyle = '#e6dfd0'; ctx.fillRect(OUT[0] - 4 / k, OUT[1] - 4 / k, OUT[2] + 8 / k, OUT[3] + 8 / k);
  // 窗口比图宽或比图高：四周用粗一些的外围底图补上，看得到时才载入
  if (view.x - W / 2 / k < BOX[0] || view.x + W / 2 / k > BOX[0] + BOX[2] || view.y - H / 2 / k < BOX[1] || view.y + H / 2 / k > BOX[1] + BOX[3]) { const o = outers[folder()] ??= picture(folder() + 'outer.webp', OUT); if (o.img.naturalWidth) ctx.drawImage(o.img, ...OUT); }
  ctx.save(); ctx.beginPath(); ctx.rect(...OUT); ctx.clip();   // 图以外不画
  if (base0().img.naturalWidth) ctx.drawImage(base0().img, ...BOX);
  const near = Math.min(1, Math.max(0, (k - .3) / .15));
  if (near) {
    ctx.globalAlpha = near;
    for (const name of TILES.have) {
      const t = tile(name), [x, y, w, h] = t?.box || [];
      if (t?.img.naturalWidth) ctx.drawImage(t.img, x, y, w + .6 / k, h + .6 / k);   // 多画一点，免得块之间有缝
    }
    // 卫星图放大到粗的那级不够用了（600 米一格，屏幕密的更早），再换成细一级的图（约 200 米一格）
    const close = show.base === 'sat' ? Math.min(1, Math.max(0, (k - 3 / Math.max(1, dpr)) / .5)) : 0;
    if (close) {
      ctx.globalAlpha = close;
      for (const name of TILES.have) {
        const [i, j] = name.split('_').map(Number);
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
          const t = tile(`${i * 3 + a}_${j * 3 + b}`, 3, 'near/'), [x, y, w, h] = t?.box || [];
          if (t?.img.naturalWidth) ctx.drawImage(t.img, x, y, w + .6 / k, h + .6 / k);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  const line = realm && show.realm && drawRealm(k);
  // 正看一件大事：整张图罩一层纸色，疆域退到后面，突出地点和路线
  if (evented) { ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = show.base === 'sat' ? 'rgba(20, 24, 28, .45)' : 'rgba(252, 249, 242, .52)'; ctx.fillRect(...OUT); ctx.restore(); }
  // 疆域的海岸是照图集描的，很粗；底图的海岸放大了发虚，卫星图的海面还有拼缝。所以照今天的海岸线（map/coast.js）把海再涂一遍，盖住画到海上的疆域
  const seaPath = k < 1.2 ? seaFar : seaNear;
  if (seaPath && pale()) { ctx.fillStyle = '#a9cfee'; ctx.fill(seaPath, 'evenodd'); }
  else if (seaPath) {
    const sea = seas[folder()] ??= picture(folder() + 'sea.webp', BOX);
    if (sea.img.naturalWidth) { ctx.save(); ctx.clip(seaPath, 'evenodd'); ctx.drawImage(sea.img, ...BOX); ctx.restore(); }
  }
  // 图集特意画的旧海岸（苏北、渤海西岸）在今天的陆地上，画在海的后面
  if (line) { pale() ? line('古岸', 'rgba(60,100,150,.55)', 1.1) : (line('古岸', 'rgba(255,255,255,.85)', 3), line('古岸', '#2a6f97', 1.4, [5, 4])); ctx.setLineDash([]); }
  const from = [1.5, .85, 0, 0, 0, 0], width = [.8, 1, 1.2, 1.9, 2.9, 4], grow = Math.min(1.7, Math.max(.55, Math.sqrt(k / .6)));
  riverPaths.forEach((p, w) => {
    if (k < from[w]) return;
    ctx.lineWidth = width[w] * grow / k;
    ctx.strokeStyle = !pale() ? w < 2 ? '#4f9bc4' : '#2580b3' : w < 2 ? 'rgba(150,200,240,.8)' : '#9dcbf2';
    ctx.stroke(p);
  });
  if (realm && show.realm) for (const r of realm.rivers) {
    if (!pale()) { ctx.lineWidth = 6.4 * grow / k; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke(r.path); }
    ctx.lineWidth = 3.4 * grow / k; ctx.strokeStyle = !pale() ? '#0a3f86' : '#4f93d6'; ctx.stroke(r.path);
  }
  ctx.fillStyle = !pale() ? '#6db4d6' : '#a8cfee'; ctx.fill(lakePath);
  ctx.lineWidth = .9 / k; ctx.strokeStyle = !pale() ? '#2580b3' : '#7fb4e2'; ctx.stroke(lakePath);
  ctx.restore();
  landAt = view; canvas.style.transform = '';
}

const SPOTS = [-.75, -.6, -.45, -.3, -.15, 0, .15, .3, .45, .6, .75].flatMap(a => [-.75, -.6, -.45, -.3, -.15, 0, .15, .3, .45, .6, .75].map(b => [a, b])).sort((p, q) => Math.hypot(...p) - Math.hypot(...q));   // 大名字在疆域里可以挪到的地方，先近后远
const LABEL = { e: [13, 0, 0], w: [-13, 0, -1], n: [0, -24, -.5], s: [0, 24, -.5], ne: [9, -20, 0], se: [9, 20, 0], nw: [-9, -20, -1], sw: [-9, 20, -1] };
// 名字尽量整个写在圆点所在的那一国（州）里，不压疆界：取名字四角和上下边中点，都在那一国里才算
const probe = document.createElement('canvas').getContext('2d');
const homeOf = u => realm.rough ? null : u.main.home !== undefined ? u.main.home : u.main.home = realm.states.find(s => probe.isPointInPath(s.path, ...u.main.p)) || null;
const within = (b, s) => [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]], [(b[0] + b[2]) / 2, b[1]], [(b[0] + b[2]) / 2, b[3]]].every(([x, y]) => probe.isPointInPath(s.path, (x - W / 2) / view.k + view.x, (y - H / 2) / view.k + view.y));
// 放大到 1 公里 1 个像素以上，名字和圆点一起慢慢变大，放到最大时是 1.6 倍：整层照 1/z 的尺寸排，再由 viewBox 放大
const lens = () => { const z = 1 + .6 * Math.max(0, Math.log(view.k) / Math.log(9)); return { z, W: W / z, H: H / z, at: p => at(p).map(v => v / z) }; };
// 都城的记号：“回”字方框（城墙套城墙），白底。不用五角星，免得和今天的政治标志相混。
// 统一的朝代是红的；几国并立时，各国的都城用本国在图上的颜色（加深），一眼看得出是谁的；为首的（周王、霸王……）还是红的，大一号
const CAP = 'M-7-7H7V7H-7Z M-4.2-4.2V4.2H4.2V-4.2Z M-2-2H2V2H-2Z', capMark = (x, y, s = 1, cls = '', tint = '', lesser = false) => `<g transform="translate(${x} ${y}) scale(${lesser ? s * .84 : s})"><path d="M-8.2-8.2H8.2V8.2H-8.2Z" fill="#fff"${tint ? ' stroke="#17120f" stroke-width="1"' : ''}/><path class="${cls} capm${lesser ? ' lesser' : ''}" d="${CAP}"${tint ? ` style="fill:${shade(tint)}"` : ''}/></g>`;
const chief = u => !(era.caps || era.tint || era.capZhou && !era.chief) || !!era.chief?.includes(stateOf(u));   // 这个时期为首的都城（红）
const tintOf = u => chief(u) || !realm ? '' : notYet().find(g => g.who === stateOf(u))?.color || (realm.states.find(s => s.name === stateOf(u)) || (realm.rough || isIslet(u) ? null : homeOf(u)))?.color || '';   // 这个国在图上的颜色；没画范围的国没有颜色，方框是深色
// 统一的朝代这一年叫什么（唐在 690—705 年叫周）
const altNow = () => era.one.alt?.find(([a, b]) => a <= year && year <= b), oneName = () => altNow()?.[2] || era.one.name, oneColor = () => altNow()?.[3] || era.one.color;   // 换了朝廷的另有颜色（更始不是新朝）；武周还是唐的朝廷，颜色不换
// 记在时期上的都城（京城洛阳……）点开看什么：治所就在那里的郡；没有这样的郡就看朝代简介
const capHref = c => { const near = units.filter(u => u.main).map(u => [Math.hypot(u.main.p[0] - c.p[0], u.main.p[1] - c.p[1]), u]).sort((a, b) => a[0] - b[0])[0]; return near && near[0] < 25 ? near[1].id : era.one && noteOf(era.one.name) ? noteId(era.one.name) : ''; };
function drawMarks() {
  const { k } = view, { z, W, H, at } = lens(), out = [], taken = [], left = cover() / z, low = base() / z, box = $('map').getBoundingClientRect();
  const free = b => b[0] > left + 2 && b[2] < W - 2 && b[1] > 2 && b[3] < low - 2 && !taken.some(t => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3]);
  const claim = b => free(b) && taken.push(b);
  for (const el of document.querySelectorAll('.tools .grp, .key, #fold, #unbare, #brand')) {
    const r = el.getBoundingClientRect();
    // 手机上图例在地图外面
    if (r.top < box.bottom) taken.push([r.left - box.left, r.top - box.top, r.right - box.left, r.bottom - box.top].map(v => v / z));
  }
  taken.push([left, low - 40, left + 230, low]);
  const fs = W < 520 ? 13 : 15, sorted = [...units].sort((a, b) => (b.id === picked) - (a.id === picked) || !!capNow(b) - !!capNow(a) || (capNow(a) && era.chief ? chief(b) - chief(a) : 0) || (capNow(a) ? isIslet(a) - isIslet(b) : 0) || rankOf(a) - rankOf(b) || (b.early || 0) - (a.early || 0));
  const far = k < .42, inn = inside();
  const written = new Set();
  const spots = u => u.id === picked ? u.pts : u.main ? [u.main] : [];   // 点开了才画出各种说法
  const dotBox = (s, u) => { const [x, y] = at(s.p), r = u && rankOf(u) === 1 ? 12 : far ? 6 : 8; return [x - r, y - r, x + r, y + r]; };
  // 有几张图的时期国太多：这一年不在的国不画圆点（名单里还有），除非正选中或搜到
  // 只有一张图的时期：亡了的国自己的那一点也不画；它的州郡归了别国，照画
  const future = notYet();
  const absent = u => u.id !== picked && !matches?.has(u.id) && (u.shut || u.culture && !u.culture.some(cultureOn) || future.some(g => g.early?.includes(u.names?.at(-1)[1] || u.name)) || (era.snaps ? u.out || gone(stateOf(u), year) : gone(u.name, year) && !fate(u.name).kind && heirOf(u.name, year) !== u.name));
  // 州名：字随州的大小变，太小或放得太大就不写
  const eraCaps = capsNow().map(c => { const [cx, cy] = at(c.p); return [cx - 8, cy - 8, cx + 10 + 16 * c.name.length, cy + 8]; });
  const zoned = !!seen()?.states[0]?.near;   // 秦：每一片就是一个郡，大字写郡名，圆点旁只写治所
  const nameStates = () => { const dots = era?.flat || zoned ? units.filter(u => u.main && rankOf(u) < 3 && !absent(u)).map(u => dotBox(u.main, u)) : [], caps = units.filter(u => u.main && capNow(u)).map(u => { const [x, y] = at(u.main.p), w = 16 * u.seat.name.length + 8, [dx, , ax] = LABEL[u.label] || LABEL.e, x1 = x + dx + ax * w; return [Math.min(x - 11, x1), y - 13, Math.max(x + 11, x1 + w), y + 13]; }), hits0 = 0, hits = (b, on) => on.concat(eraCaps).some(t => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3]); if (realm && show.realm && k < 1.6) for (const s0 of seen().states) {
    if ((inn && !plain() || evented) && s0.name === era.one?.name) continue;   // 已经在里面，或正看一件大事：不再写朝代的大名字
    const whole = (!inn || plain()) && s0.name === era.one?.name, heir = !whole && gone(s0.name, year) && heirOf(s0.name, year), all = seen().states;
    // 接手的国不在这张图上（例如 488 年的图，502 年齐换成了梁）：就写它的名字，写在最大的那一片上；在图上的，这里不再写旧国名：写了像是还在
    const renamed = heir && heir !== s0.name && !all.some(t => t.name === heir) && colorIn(heir);
    if (heir && heir !== s0.name && !renamed) continue;
    if (renamed && all.some(t => t.r > s0.r && heirOf(t.name, year) === heir)) continue;
    const s = whole ? { ...s0, name: oneName() } : renamed ? { ...s0, name: heir } : s0;
    const gap = s.name.startsWith('未归');   // 不是史书上的名字，是本站资料的缺口：字小，不和真的镇名争
    const room = s.r * k / z * .55, px = gap ? 13 : Math.min(zoned ? 22 : 99, whole && scattered() ? scat[3] > .2 ? 34 : 22 : seen().states.length > 1 || inn ? 34 : 76, Math.max(12, room)), [x0, y0] = at(s.at);
    const p = whole ? inn ? { id: noteId(era.one.name), name: s.name, note: 1 } : { id: era.id, name: s.name, enter: 1 } : zhouOf(s.name) || units.find(u => u.name === s.name) || (noteOf(s.name) && { id: noteId(s.name), name: s.name, note: 1 }) || (renamed && (id => id && { id, name: s.name, note: 1 })(Object.keys(ERAS).find(id => ERAS[id].one?.name === s.name))), w = px * (s.name.length + .5), h = px * 1.35;
    // 正中被资料栏、图例挡住，或压着都城的圆点（战国、春秋）：在疆域里挪一挪
    const open = room < 6 ? [] : SPOTS.map(([a, b]) => [x0 + a * s.r * k / z, y0 + b * s.r * k / z]).map(([x, y]) => [x, y, [x - w / 2, y - h / 2, x + w / 2, y + h / 2]]).filter(c => free(c[2]));
    // 放大到正中已经在窗口外：在窗口里看得见的那一块上写
    if (!open.length && s.r * k / z > 180) for (const b of [.5, .4, .6, .3, .7, .2, .8]) for (const a of [.5, .4, .6, .3, .7, .2, .8]) { const x = left + (W - left) * a, y = low * b, c = [x, y, [x - w / 2, y - h / 2, x + w / 2, y + h / 2]]; if (free(c[2]) && [[x, y], [c[2][0], y], [c[2][2], y]].every(([u, v]) => probe.isPointInPath(s0.path, (u * z - W * z / 2) / k + view.x, (v * z - H * z / 2) / k + view.y, 'evenodd'))) open.push(c); }
    if (future.length && s0.name === era.one?.name && scattered() && !scat[2].length) continue;   // 四分五裂，地方都有主了：不写朝代的名字
    if (s0.name === era.one?.name && scattered()) for (const u of scat[2]) { const [x, y] = at(u.main.p); for (const d of [0, -26, 26]) { const c = [x, y + d, [x - w / 2, y + d - h / 2, x + w / 2, y + d + h / 2]]; if (free(c[2])) open.push(c); } }   // 剩下的地方零散：在那几个郡旁边找
    if (future.length) { const mine = ([x, y]) => { const q = [(x * z - W * z / 2) / k + view.x, (y * z - H * z / 2) / k + view.y]; return probe.isPointInPath(s0.path, ...q, 'evenodd') && !future.some(g => probe.isPointInPath(g.path, ...q, 'evenodd')); }; for (let i = open.length; i--;) if (!mine(open[i])) open.splice(i, 1); const clear = open.filter(({ 2: b }) => [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].every(mine)); if (clear.length) open.splice(0, open.length, ...clear); }   // 别家占着的地方不写它的名字，挪到自己还有的地方；整个名字都在自己地方里的优先
    const press = b => dots.filter(t => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3]).length, [mx, my] = s0.name === era.one?.name && scattered() && scat[2].length ? at(['0', '1'].map(i => scat[2].map(u => u.main.p[i]).sort((a, b) => a - b)[scat[2].length >> 1])) : [x0, y0], off = c => Math.hypot(c[0] - mx, c[1] - my) / Math.max(1, s.r * k / z) + press(c[2]) * .3;
    const spot = open.filter(c => !hits(c[2], caps)).sort((a, b) => off(a) - off(b))[0];   // 离正中越近越好，压着一个圆点等于挪开三成   // 先找不压圆点的地方；压着都城就不写，国名写在都城旁边
    if (!spot) continue;
    const [x, y] = spot;
    taken.push(spot[2]);
    written.add(s.name);
    const text = `<text class="halo t州${gone(s0.name, year) && !heir ? ' gone' : ''}${noted === s.name ? ' on' : ''}" text-anchor="middle" x="${x}" y="${y + h * .3}" font-size="${px.toFixed(1)}">${s.name}</text>`;
    out.push(p ? `<a href="#${p.id}" ${p.enter ? ' data-enter="1"' : ''} aria-label="${p.name}${p.enter ? `，进去看${era.one.name}的${snapNow?.part || era.one.part ? (snapNow?.part || era.one.part) + '和' : ''}${era.unit}` : p.count ? `，${p.count} 个${era.unit}` : p.note ? '，看介绍' : ''}"><rect class="hit" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6"/>${text}</a>` : text);
  } };
  if ((far || era?.one || zoned) && !era?.flat) nameStates();

  // 选中的都城上下要写名字和今地，国名先让开
  const mine = units.find(u => u.id === picked)?.main, room = mine && (([x, y]) => [x - 75, y - 40, x + 75, y + 34])(at(mine.p));
  const nameHolders = () => {
  if (show.realm && k < 1.3) for (const g of future) if (g.who && !seen().states.some(s => s.name === g.who && !gone(s.name, year)) && !written.has(g.who)) {
    const full = g.color ? Math.min(30, Math.max(14, g.r * k * (era.relics ? .42 : .55))) : Math.min(24, Math.max(15, 60 * k)), [x0, y0] = at(g.at), to = units.find(u => u.name === g.who)?.id || noteId(g.who);   // 点了看这个国，或这一家的介绍（data/holds）
    // 正中被别的字占了，就在它自己的范围里挪一点；还放不下就把字缩小
    fit: for (const px of [full, full * .75, full * .55, 12].filter((v, i, a) => !i || v >= 12 && v < a[i - 1])) { const w = px * called(g.who).length * 1.4, h = px * 1.1;
      for (const [i, j] of NUDGE) { const x = x0 + i * w, y = y0 + j * h;
        if ((i || j) && !within([x - w / 3, y - h / 3, x + w / 3, y + h / 3], g) || !claim([x - w / 2, y - h / 2, x + w / 2, y + h / 2])) continue;
        out.push(`<a href="#${to}" aria-label="${called(g.who)}，看它的介绍"><rect class="hit" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6"/><text class="halo t邻" text-anchor="middle" x="${x}" y="${y + h * .3}" font-size="${px.toFixed(1)}">${called(g.who)}</text></a>`); break fit; } } }
  };
  if (era?.relics) nameHolders();   // 远古：文化的名字比遗址要紧，先占位置
  if (era?.flat) { if (room) taken.push(room); nameStates(); if (room) taken.splice(taken.indexOf(room), 1); }
  // 郡国：先放指定的一侧，被挡住就换一侧；都放不下就先不写名字
  // 看全国时只画小圆点；选了一个州，就只写这个州的郡名
  const named = u => u.id === picked || matches?.has(u.id) || capNow(u) || (!matches && inn && (era.flat ? !(u.of || u.low) || !far : zhou ? zhouOf(u.zhou).id === zhou : !far || era.one));
  // 写得下名字的才画圆点：没有名字的圆点认不出是谁。要紧的先占位置，其余的放大了再出来；名单和搜索里都有
  const drawn = sorted.filter(u => u.pts.length && !absent(u) && (u.id === picked || named(u)) && (!evented || capNow(u)));   // 看大事时只留都城，别的圆点让开
  const mine0 = (units.find(u => u.id === picked)?.pts || []).map(s => at(s.p)), several = mine0.length > 1;   // 选中的有几种说法：别的圆点都变淡，免得把这一说认成旁边的地方
  const top = u => u.id === picked || capNow(u), capNames = [], lbls = [], ticks = [], hidden = new Set();
  for (const b of eraCaps) taken.push(b);
  for (const u of drawn) if (top(u)) for (const s of spots(u)) taken.push(dotBox(s, u));
  let rest = false;
  const others = () => { rest = true; for (const v of drawn) if (!top(v) && rankOf(v) < 3) { const q = at(v.main.p); if (capNames.some(b => q[0] > b[0] - 9 && q[0] < b[2] + 9 && q[1] > b[1] - 5 && q[1] < b[3] + 5)) hidden.add(v); else for (const s of spots(v)) taken.push(dotBox(s, v)); } };
  const shown = [];   // 已经画了的圆点
  const rings = [];
  // 正看的这件大事标在今县市的：红圈和旁边的字（“城濮 前 632”）先占住，都城的名字让开
  const held = []; if (evented) { const e = eventNow(), w = typeof e.at === 'object' && placeOf2(e.at); if (w?.p) { const [x, y] = at(w.p); held.push([x - 13, y - 13, x + 13, y + 13], [x + 13, y - 11, x + 78 + 15 * (w.old || w.name).length, y + 11]); taken.push(...held); } }
  if (evented) for (const [, a] of eventNow().steps || [[0, eventNow().at]]) { const w = placeOf2(a); if (w?.p) { const [x, y] = at(w.p), b = [x - 14, y - 14, x + 14, y + 14]; held.push(b); taken.push(b); } }   // 每个红圈都先占住，大名字让开
  const centres = drawn.map(u => [u, at(u.main.p)]);
  // 窗口里的圆点多过三十个：普通的圆点和名字都画小一号，让州名和都城先被看见（老地图集也是这样分大小的）
  const busy = !zhou && drawn.filter(u => { const [x, y] = at(u.main.p); return x > left && x < W && y > 0 && y < H; }).length > 30;
  const unbox = u => { const i = taken.findIndex(t => t.join() === dotBox(u.main, u).join()); if (rankOf(u) < 3 && i >= 0) taken.splice(i, 1); };
  // 小国的名字：用国名的字体写在都城的方框旁边，远看也有
  const isletNames = (show.realm ? units.filter(isIslet) : []).map(u => { const [x, y] = at(u.main.p), r = 9, w = 15 * u.name.length + 6;
    const tries = [[x - w / 2, y - r - 18], [x - w / 2, y + r + 2], [x + r + 2, y - 8], [x - r - w - 2, y - 8]].map(([bx, by]) => [bx, by, bx + w, by + 16]), b = tries.find(free);
    if (!b) return '';   // 放不下就先不写，走近了再写
    taken.push(b); written.add(u.name);
    return `<a href="#${u.id}" aria-label="${u.name}"><rect class="hit" x="${b[0]}" y="${b[1]}" width="${w}" height="16" rx="4"/><text class="halo t州${u.id === picked ? ' on' : ''}" text-anchor="middle" x="${b[0] + w / 2}" y="${b[1] + 13.5}" font-size="14">${u.name}</text></a>`; }).join('');
  const todays = [];   // 古地名下面用小字写今地：等所有的名字都放好了，还有空的地方才写
  const marks = isletNames + drawn.map(u => {
    const on = u.id === picked, seen = spots(u), pts = seen.map(s => at(s.p)), xs = pts.map(p => p[0]), main = pts.length === 1, rank = rankOf(u);
    if (!rest && !top(u)) others();
    if (hidden.has(u)) return '';
    if (!on && rank === 3 && !free(dotBox(u.main))) return '';
    if (!on && !(capNow(u) && chief(u)) && shown.some(q => Math.hypot(q[0] - pts[0][0], q[1] - pts[0][1]) < q[2])) { unbox(u); return ''; }   // 压在更要紧的圆点上，会把名字认错：放大了再画
    if (!on && several && mine0.some(q => Math.hypot(q[0] - pts[0][0], q[1] - pts[0][1]) < 16)) return '';   // 被选中的那一说盖住了
    const cls = [state(u), far ? 'far' : '', on ? 'on' : several ? 'dim' : '', !on && gone(stateOf(u), year) && !heirOf(stateOf(u), year) ? 'gone' : '', 'r' + rank, busy && !on && rank > 1 ? 'busy' : ''].join(' ');
    // 实心：平时画的那一点；空心：其他说法。最要紧的一等外面多一圈
    const r = on ? 8 : busy && rank > 1 ? 3.6 : [0, 7, far ? 4.5 : 6, far ? 3.5 : 4.5][rank];
    const dots = pts.map(([x, y], i) => `<circle class="hit" cx="${x}" cy="${y}" r="${far ? 10 : 17}"/>${capNow(u) && seen[i] === u.main ? capMark(x, y, 1.1, 'dot', tintOf(u), !chief(u) && !!(era.chief || era.capZhou)) : ''}${capNow(u) ? '' : rank === 1 && seen[i] === u.main ? `<circle class="ring" cx="${x}" cy="${y}" r="${r + 4.5}"/>` : ''}${capNow(u) && seen[i] === u.main ? '' : `<circle class="dot ${seen[i] === u.main ? '' : 'maybe'}" cx="${x}" cy="${y}" r="${r}"/>`}`).join('');
    let places = '';
    if (on) places = pts.map(([x, y], i) => {
      // 每一说前面都写上是谁的说法
      const text = (main ? '' : `${seen[i].seat || u.seat.name}：一说`) + (/^原/.test(seen[i].place) ? '' : '今') + seen[i].place, w = text.length * 14;
      const first = main ? 0 : x === Math.min(...xs) ? -1 : x === Math.max(...xs) ? 1 : 0;
      // 先放惯用的一侧；压到别的字或圆点，就换一侧、再往下挪
      const tries = [[first, 0], [0, 0], [1, 0], [-1, 0], [0, 18], [1, 18], [-1, 18], [0, 36]].map(([side, dy]) => {
        const tx = side ? x + side * 14 : Math.min(W - 4 - w / 2, Math.max(left + 4 + w / 2, x)), ty = y + dy + (side ? 5 : 27), x0 = tx - (side < 0 ? w : side ? 0 : w / 2);
        return { side, tx, ty, b: [x0, ty - 14, x0 + w, ty + 4] };
      });
      const { side, tx, ty, b } = tries.find(t => free(t.b)) || tries[1];
      taken.push(b);
      return `<text class="place halo" text-anchor="${['end', 'middle', 'start'][side + 1]}" x="${tx}" y="${ty}">${text}</text>`;
    }).join('');
    const size = on || rank === 1 ? 16 : rank === 3 || busy ? 13 : era.flat && far ? 14 : fs, h = size + 9, from = at(u.main.p);
    let label = '';
    // 选中的名字先试上方和两侧，再试下方，免得压住旁边的圆点；都不行才放回上方
    const sides = on ? ['n', 'nw', 'ne', 'w', 'e', 's', 'sw', 'se', 'n'] : [u.label, ...Object.keys(LABEL)], home = realm && show.realm && named(u) ? homeOf(u) : null;
    // 国名后面带王的名字或都城；放不下就只写国名。国名已经写在疆域里的，圆点旁只写都城
    const lead = u.lead?.[snapNow?.at];   // 节度使驻在这个州：名字前面写镇名
    const names = capNow(u) && (!era.flat || u.low) ? [u.seat.name] : lead && !far ? [`${lead} ${u.name}`, u.name] : u.king ? (written.has(u.name) ? [u.king] : [`${u.name} ${u.king}`, u.name]) : written.has(u.name) ? (u.seat.name === u.name ? [] : [u.seat.name]) : era.flat && !u.of && u.seat.name !== u.name ? [`${u.name} ${u.seat.name}`, u.name] : [u.name];
    if (named(u)) place: for (const name of names) for (const strict of home ? [1, 0] : [0]) for (const [i, side] of sides.entries()) {
      const w = [...name].reduce((a, c) => a + (c === ' ' ? .3 : 1), 0) * size + 6;
      const [dx, dy, ax] = LABEL[side], out = (rank === 1 && !on ? 4 : 0) + (rings.some(q => Math.hypot(q[0] - from[0], q[1] - from[1]) < 6) ? 7 : 0),   // 圆点上有大事的红圈：名字写在圈外
       x = from[0] + dx + Math.sign(dx) * out + ax * w, y = from[1] + dy + Math.sign(dy) * out - h / 2;
      const b = [x - 2, y - 1, x + w + 2, y + h + 1];
      if (!(on && name === names[names.length - 1] && i === sides.length - 1) && lbls.some(q => b[1] < q[3] && q[1] < b[3] && b[0] - 9 < q[2] && q[0] < b[2] + 9)) continue;   // 和别的名字挨着写在一行，会被读成一个名字
      if (strict && !within(b.map(v => v * z), home)) continue;
      const last = !strict && name === names[names.length - 1] && i === sides.length - 1;
      if (!(on && last) && centres.some(([v, q]) => v !== u && !hidden.has(v) && (!top(u) || top(v)) && q[0] > b[0] - 9 && q[0] < b[2] + 9 && q[1] > b[1] - 5 && q[1] < b[3] + 5)) continue;   // 贴着别的圆点：会被认成那个圆点的名字
      if (!(on && last) && ticks.some(q => q[0] > b[0] && q[0] < b[2] && q[1] > b[1] && q[1] < b[3])) continue;   // 不压着别人的细线
      if (!claim(b)) { if (on && last) taken.push(b); else continue; }   // 选中的一定要写；别的（都城也是）写不下就先不写，方框照画
      if (top(u)) capNames.push(b);
      lbls.push(b); if (!on && k > .9 && u.main.place !== u.name) todays.push([x + w / 2, y + h + 1.5, u.main.place, u.pts.length > 1]);
      label = `<text class="pname halo" font-size="${size}" text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + size * .36}">${name}</text>`;
      break place;
    }
    // 都城旁边写不下名字：写远一点，用一条细线连到方框，免得图上留下认不出的方框
    if (!label && !on && capNow(u) && named(u) && names.length) far: for (const near of [16, 9]) for (const r of near < 16 ? [34, 48, 64, 82] : [15, 34, 48, 64, 82]) for (const name of names) { const fz = 13, w = [...name].reduce((a, c) => a + (c === ' ' ? .3 : 1), 0) * fz + 6, hh = fz + 7;   // 近处写得下短的，就不拉长线写长的
      for (const deg of r < 20 ? [0, 180, -90, 90, -45, 45, -135, 135] : [-45, 45, -135, 135, -60, 60, -120, 120, -30, 30, -150, 150, -90, 90, -75, 75, -105, 105, -15, 15, -165, 165]) { const a = deg * rad, c = Math.cos(a), s = Math.sin(a), d = r + Math.abs(c) * w / 2 + Math.abs(s) * hh / 2, cx = from[0] + c * d, cy = from[1] + s * d, b = [cx - w / 2 - 2, cy - hh / 2, cx + w / 2 + 2, cy + hh / 2];
        // 细线不从别的方框、名字和细线上过；名字也不紧挨着别人的方框，免得认错
        const line = r < 20 ? [] : [...Array(Math.ceil((r - 9) / 3) + 1).keys()].map(i => 9 + Math.min(i * 3, r - 10)).map(t => [from[0] + c * t, from[1] + s * t]);
        if (r > 20 && (centres.some(([v, q]) => v !== u && !hidden.has(v) && (top(v) && q[0] > b[0] - near && q[0] < b[2] + near && q[1] > b[1] - near && q[1] < b[3] + near || line.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.min(12, .9 * Math.hypot(from[0] - q[0], from[1] - q[1]))))) || line.some(p => lbls.some(q => p[0] > q[0] - 2 && p[0] < q[2] + 2 && p[1] > q[1] - 1 && p[1] < q[3] + 1) || ticks.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 5)))) continue;
        if (ticks.some(q => q[0] > b[0] - 2 && q[0] < b[2] + 2 && q[1] > b[1] - 1 && q[1] < b[3] + 1)) continue;
        if (centres.some(([v, q]) => v !== u && !hidden.has(v) && q[0] > b[0] - 9 && q[0] < b[2] + 9 && q[1] > b[1] - 7 && q[1] < b[3] + 7) || lbls.some(q => b[1] < q[3] && q[1] < b[3] && b[0] - 9 < q[2] && q[0] < b[2] + 9) || !claim(b)) continue;
        capNames.push(b); lbls.push(b); ticks.push(...line);
        label = `${r < 20 ? '' : `<path class="tick" d="M${(from[0] + c * 9).toFixed(1)} ${(from[1] + s * 9).toFixed(1)}L${(from[0] + c * (r - 1)).toFixed(1)} ${(from[1] + s * (r - 1)).toFixed(1)}"/>`}<text class="pname halo" font-size="${fz}" text-anchor="middle" x="${cx.toFixed(1)}" y="${(cy + fz * .36).toFixed(1)}">${name}</text>`;
        break far; } }
    if (!label && !on && (!capNow(u) || isIslet(u))) { unbox(u); return ''; }   // 大国的都城实在没有地方写名字，方框也照画；没画范围的小国先不画，放大了再出来
    shown.push([...from, rank === 1 ? 14 : 8]);
    if (rank === 3 && !on) taken.push(dotBox(u.main));
    return `<a href="#${u.id}" class="${cls}" aria-label="${title(u).replace(/<rt>.*?<\/rt>|<[^>]+>/g, '')}，${seatWord(u)}${u.seat.name}，${u.now.say}">${dots}${label}${places}</a>`;
  }).reverse().join('') + (mine && performance.now() - pulseAt < 2500 ? (([x, y]) => `<circle class="pulse" cx="${x}" cy="${y}" r="12"/>`)(at(mine.p)) : '');

  if (!far && !era?.one && !era?.flat && !zoned) nameStates();
  for (const [x, y, place, maybe] of todays) { const t = `（${maybe ? '一说' : ''}${/^原|故城|遗址/.test(place) ? '' : '今'}${place.replace(/（.*?）/g, '')}）`, w = t.length * 11; if (t.length < 14 && claim([x - w / 2, y, x + w / 2, y + 13])) out.push(`<text class="halo ttoday" text-anchor="middle" x="${x}" y="${y + 10}">${t}</text>`); }
  // 四周的族名不能压在别人的疆域上：字的四角和中心有一处落在某一片颜色里，就顺着离开疆域中心的方向往外挪，一次 25 公里
  const outside = (name, p, hw, hh) => { const r = realm && show.realm && !realm.rough && seen(), b = r?.bbox; if (!b) return p;
    const cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2, d = Math.hypot(p[0] - cx, p[1] - cy) || 1, ux = (p[0] - cx) / d, uy = (p[1] - cy) / d;
    for (let i = 0; i < 24; i++) { const q = [p[0] + ux * 25 * i, p[1] + uy * 25 * i];
      if (![[0, 0], [-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh], [-hw, 0], [hw, 0]].some(([dx, dy]) => r.states.some(s => probe.isPointInPath(s.path, q[0] + dx, q[1] + dy, 'evenodd')))) return q; }
    return p; };
  if (!era?.relics) nameHolders();
  if (era && show.realm && k < 1.3 && !evented) for (const [name, p0] of era.around.filter(a => !(a[2] <= year))) {   // 看大事时四周的族名让开
    const px = Math.min(26, Math.max(15, 60 * k)), w = px * name.length * 1.4, h = px * 1.1, [x, y] = at(outside(name, p0, w / 2 / k, h / 2 / k));
    if (!claim([x - w / 2, y - h / 2, x + w / 2, y + h / 2])) continue;
    // 有介绍的才是链接；没有的写得淡一些，不像能点
    const text = `<text class="halo t邻${noteOf(name) ? noted === name ? ' on' : '' : ' off'}" text-anchor="middle" x="${x}" y="${y + h * .3}" font-size="${px.toFixed(1)}">${name}</text>`;
    out.push(noteOf(name) ? `<a href="#${noteId(name)}" aria-label="${name}，看介绍"><rect class="hit" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6"/>${text}</a>` : text);
  }

  // 大事：点开的一件画出经过（到这一年为止的实，以后的淡）；没点开时图上不标，时间轴上和“大事”那一页都有
  for (const b of held) taken.splice(taken.indexOf(b), 1);   // 该写这件大事自己的字了
  const ev = era && eventNow(), tag = (p, text, cls, href, short) => {
    const [x, y] = at(p), w = [...text].length * 14 + 6;
    const b = [[x + 14, y - 10, x + 14 + w, y + 10], [x - 14 - w, y - 10, x - 14, y + 10], [x - w / 2, y + 12, x + w / 2, y + 32], [x - w / 2, y - 32, x - w / 2 + w, y - 12], [x + 10, y + 10, x + 10 + w, y + 30], [x - 10 - w, y + 10, x - 10, y + 30], [x + 10, y - 30, x + 10 + w, y - 10], [x - 10 - w, y - 30, x - 10, y - 10]].find(free);
    if (!b && short) return tag(p, short, cls, href);   // 连年份写不下：只写地名
    const ring = `<circle class="evring ${cls}" cx="${x}" cy="${y}" r="11"/>`, t = b ? `<text class="tevent halo ${cls}" x="${b[0] + 3}" y="${b[3] - 5}">${text}</text>` : '';
    if (b) taken.push(b);
    out.push(href ? `<a href="#${href}" aria-label="${text}，看这件事">${ring}<circle class="hit" cx="${x}" cy="${y}" r="16"/>${t}</a>` : ring + t);
  };
  if (ev) {
    for (const [who, stops, y] of ev.routes || []) {
      const pts = stops.map(placeOf2).filter(w => w?.p).map(w => at(w.p));
      if (pts.length > 1) out.push(`<path class="route${y > year ? ' later' : ''}" marker-end="url(#arrow)" d="M${pts.map((p, i) => { const q = pts[i + 1] || pts[i - 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, cut = i === pts.length - 1 ? 13 : i ? 0 : 11; return [p[0] + (q[0] - p[0]) / d * cut, p[1] + (q[1] - p[1]) / d * cut].map(v => v.toFixed(1)).join(' '); }).join('L')}"><title>${who}，${y} 年</title></path>`);
    }
    const seenAt = new Map();
    for (const [y, a] of ev.steps || [[ev.y[0], ev.at]]) { const w = placeOf2(a); if (w?.p) (seenAt.get(w.name) || seenAt.set(w.name, { w, ys: [] }).get(w.name)).ys.push(y); }
    for (const { w } of seenAt.values()) { const [x, y] = at(w.p); taken.push([x - 12, y - 12, x + 12, y + 12]); }   // 先占住各个圈，名字才不会压在别的圈上
    for (const { w, ys } of seenAt.values()) tag(w.p, `${w.old || w.name} ${[...new Set(ys)].map(yr).join('、')}`, ys[0] > year ? 'later' : '', '', w.old || w.name);
  }

  // 唐的都护府：这一年设在哪里（只标地点，不画它管到哪里）；进到里面以后，本来就在名单里的几个不重复画
  for (const p of evented ? [] : era?.posts || []) if (p.y[0] <= year && year <= p.y[1] && !(inn && p.id)) { const [x, y] = at(p.p), w = 14 * p.name.length + 4, right = x + 9 + w < W - 4, x0 = right ? x + 9 : x - 9 - w;
    if (!claim([Math.min(x - 7, x0), y - 10, Math.max(x + 7, x0 + w), y + 10])) continue;
    out.push(`<a href="#${p.id || noteId(p.name)}" class="post${noted === p.name ? ' on' : ''}" aria-label="${p.name}，看介绍"><rect class="hit" x="${Math.min(x - 8, x0)}" y="${y - 11}" width="${w + 18}" height="22"/><path class="postm" d="M${x} ${y - 6}l6 6l-6 6l-6-6z"/><text class="pname halo" font-size="14" x="${x0}" y="${y + 5}">${p.name}</text></a>`); }
  for (const c of capsNow()) { const [cx, cy] = at(c.p); const to = capHref(c), body = `${capMark(cx, cy)}<text class="place halo" x="${cx + 12}" y="${cy + 5}">${c.name}</text>`; out.push(to ? `<a href="#${to}" aria-label="${c.name}，看介绍"><rect class="hit" x="${cx - 12}" y="${cy - 12}" width="${28 + 16 * c.name.length}" height="24" rx="5"/>${body}</a>` : body); }   // 都城一定画，不管旁边有什么字

  const word = (cls, text, x, y, w, h, extra = '', say = text, pad = cls.startsWith('t河') ? 9 : 0) => claim([x - w / 2 - pad, y - h / 2 - pad, x + w / 2 + pad, y + h / 2 + pad]) && out.push((t => cls === 't岸' ? t : `<a href="#nat-${text}" class="nat${citied === '~' + text ? ' on' : ''}" aria-label="${text}，看它旁边有哪些地方"><rect class="hit" x="${x - text.length * 8}" y="${y - 10}" width="${text.length * 16}" height="20" ${extra}/>${t}</a>`)(`<text class="halo ${cls}" text-anchor="middle" x="${x}" y="${y + h * .3}" ${extra}>${say}</text>`));
  if (realm && show.realm && k > .2) for (const { name, at: [x, y, ang] } of realm.rivers) {
    const [a, b] = at([x, y]), w = name.length * 13 + 6, c = Math.abs(Math.cos(ang * rad)), s = Math.abs(Math.sin(ang * rad));
    word('t河 han', name, a, b, w * c + 14 * s, w * s + 14 * c, `transform="rotate(${ang} ${a} ${b})"`);
  }
  if (show.nature) {
    for (const [name, kind, x, y, ang, k0, k1] of RELIEF) {
      if (k < k0 || k > k1) continue;
      const [a, b] = at([x, y]), px = kind === '地' ? 27 : 18, w = name.length * px;
      if (kind === '峰' || kind === '关') { if (claim([a - 7, b - 7, a + 12 + name.length * 13, b + 7])) out.push(`<path d="${kind === '峰' ? 'M0-6 6 5H-6Z' : 'M-5 5V-5H5V5'}" transform="translate(${a} ${b})" fill="${kind === '峰' ? '#5a3416' : 'none'}" stroke="${kind === '峰' ? '#fff' : '#5a3416'}" stroke-width="${kind === '峰' ? 1 : 2.4}"/><text class="halo t城" x="${a + 9}" y="${b + 4}">${name}</text>`); continue; }
      const c = Math.abs(Math.cos(ang * rad)), s = Math.abs(Math.sin(ang * rad));
      word('t' + kind, name, a, b, w * c + px * s, w * s + px * c, ang ? `transform="rotate(${ang} ${a} ${b})"` : '');
    }
    for (const [name, spots] of Object.entries(RIVER_NAMES)) {
      let last = null;
      for (const [x, y, ang] of [...spots].sort((p, q) => Math.hypot(p[0] - view.x, p[1] - view.y) - Math.hypot(q[0] - view.x, q[1] - view.y))) {
        const [a, b] = at([x, y]);
        if (last && Math.hypot(a - last[0], b - last[1]) < 420) continue;
        const w = name.length * 13 + 6, c = Math.abs(Math.cos(ang * rad)), s = Math.abs(Math.sin(ang * rad));
        // 黄河出荥阳以后改过道，今天的河道不是当时的“河水”，照写今名
        const lower = name === '黄河' && x > 800, old = era && !lower && (year < 581 ? OLD_RIVERS : TANG_RIVERS)[name];
        if (word('t河', name, a, b, w * c + 14 * s, w * s + 14 * c, `transform="rotate(${ang} ${a} ${b})"`, old || (lower && era ? '今黄河' : name))) last = [a, b];
      }
    }
    // 图集画的古海岸和今天的海岸之间：今天是陆地，疆域没有涂到。就地写一句，免得看成画错了
    if (realm && show.realm && !realm.rough && seaNear && k > .55) for (const [x, y] of [[1527, -341], [1416, -506]]) if (!realm.states.some(s => probe.isPointInPath(s.path, x, y, 'evenodd')) && !probe.isPointInPath(seaNear, x, y, 'evenodd')) { const [a, b] = at([x, y]); word('t岸', '古海岸外，今为陆地', a, b, 9 * 12 + 4, 14); }
    for (const [name, x, y] of lakeNames) if (k > .75 || (k > .3 && /青海|洞庭|鄱阳|太湖/.test(name))) { const [a, b] = at([x, y]); word('t湖', name, a, b, name.length * 12 + 4, 14); }
  }
  if (show.city) for (const [name, x, y, rank] of CITIES) {
    if (k < [0, .3, .62, .95][rank]) continue;
    const [a, b] = at([x, y]);
    if (claim([a - 5, b - 7, a + 9 + name.length * 12, b + 7])) out.push(`<a href="#city-${name}" class="city${citied === name ? ' on' : ''}" aria-label="今${name}，看这里在各时期是什么"><rect class="hit" x="${a - 8}" y="${b - 10}" width="${20 + name.length * 12}" height="20" rx="5"/><rect class="sq" x="${a - 3}" y="${b - 3}" width="6" height="6"/><text class="halo t城" x="${a + 7}" y="${b + 4}">${name}</text></a>`);
  }
  const span = [1000, 500, 200, 100, 50, 20, 10].find(d => d * k < 140) || 10;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  // 重画会丢掉键盘焦点，记下来再还回去
  const focused = svg.contains(document.activeElement) && document.activeElement.getAttribute('href');
  $('keyDots').classList.toggle('nodots', !marks);   // 这一档一个圆点也没画：图例里不列圆点
  const all = (far ? marks + out.join('') : out.join('') + marks) + `<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="context-stroke"/></marker></defs><g class="bar" transform="translate(${left + 18} ${low - 18})"><path d="M0-6V0H${span * k / z}V-6"/><text class="place halo" x="${span * k / z + 8}" y="3">${span} 公里</text></g>`;
  svg.innerHTML = hant ? all.replace(/(>|aria-label=")([^<>"]+)/g, (_, a, b) => a + say(b)) : all;
  if (focused) svg.querySelector(`a[href="${focused}"]`)?.focus({ preventScroll: true });
  marksAt = view; svg.style.transform = ''; stale = false;
  // 放大进到里面、缩小退出来：名单跟着换
  if (era?.one && captionIn !== inside()) { captionIn = inside(); caption(); }   // 进到里面才有深浅的州，图例跟着写
  if (era?.one && shownIn !== inside() && !(picked || zhou || noted || evented || citied || matches)) { shownIn = inside(); write('view', (wen ? wenNote() : '') + listView()); }
}
function draw() { drawLand(); drawMarks(); }
// 每帧最多重画一次：手指、鼠标和滚轮的事件比屏幕刷新密
let due = 0;
const soon = () => { due ||= requestAnimationFrame(t => { due = 0; if (coarse && fingers.size) glide(t); else draw(); }); };
// 手机来不及每帧重写名字：画面在动的时候，把写好的名字整层挪动、缩放，停下来再重写。
// 底图照样每帧重画；接连两帧都超过 50 毫秒，就连底图也整层挪动
const coarse = matchMedia('(pointer: coarse)').matches;
let landAt, marksAt, slow = 0, last = 0, stale = false;   // stale：资料栏换了内容，地图上的名字还是旧的
const shift = (el, was) => { el.style.transform = `translate(${(was.x - view.x) * view.k}px,${(was.y - view.y) * view.k}px) scale(${view.k / was.k})`; };
function glide(t) {
  shift(svg, marksAt);
  if (slow > 1) return shift(canvas, landAt);
  slow = last && t - last > 50 ? slow + 1 : 0; last = t;
  drawLand();
}

let anim;
function go(to) {
  to = clamp(to);
  cancelAnimationFrame(anim);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden || (to.k === view.k && to.x === view.x && to.y === view.y)) { view = to; draw(); return; }
  if (coarse && stale) draw();   // 换了时期或选了别的郡国：先照新的内容画一遍，再挪动
  const from = view, t0 = performance.now();
  last = 0;
  anim = requestAnimationFrame(function step(t) {
    const f = Math.min(1, Math.max(0, (t - t0) / 450)), e = 1 - (1 - f) ** 3, k = from.k * (to.k / from.k) ** e;
    view = f === 1 ? to : { k, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
    if (coarse && f < 1) glide(t); else draw();
    if (f < 1) anim = requestAnimationFrame(step);
  });
}
// 绕画面上一点缩放
function zoomed(f, px = cover() / 2 + W / 2, py = base() / 2) {
  const k = clamp({ ...view, k: view.k * f }).k, x = view.x + (px - W / 2) / view.k, y = view.y + (py - H / 2) / view.k;
  return clamp({ k, x: x - (px - W / 2) / k, y: y - (py - H / 2) / k });
}
// 现在该看哪里：郡国、州，或全国
// 图上的大名字（四边的族名、国名）在哪里：族名看它周围一大片，国名看这一国
const noteSpot = () => { const a = era?.around?.find(a => a[0] === noted), s = realm && seen().states?.find(s => s.name === noted), mine = realm ? notYet().filter(g => g.who === noted) : []; return a ? fit([a[1]], 1300) : mine.length ? fit(mine.flatMap(g => [-1, 1].map(d => [g.at[0] + d * g.r, g.at[1] + d * g.r])), 600) : s ? fit([s.at], s.r * 2.4) : null; };   // 一家占着几块的，都要看得见
function target() {
  const u = units.find(u => u.id === picked), p = groups.find(p => p.id === zhou), e = eventNow();
  if (citied) { const nat = citied[0] === '~' && natural(citied.slice(1)), c = CITIES.find(c => c[0] === citied); if (nat || c) return fit(nat ? nat.pts : [[c[1], c[2]]], 420); }   // 今城市、山、河、湖：到它那里去
  if (noted && noteSpot()) return noteSpot();
  if (e) { const pts = [e.at, ...(e.steps || []).map(s => s[1]), ...(e.routes || []).flatMap(r => r[1])].map(placeOf2).filter(w => w?.p).map(w => w.p);
    if (pts.length) {   // 有地点被右下角的图例盖住：往左让出图例的宽
      const v = fit(pts, 500), box = document.querySelector('.key').getBoundingClientRect(), hid = pts.some(p => (p[0] - v.x) * v.k + W / 2 > box.left - 24 && (p[1] - v.y) * v.k + H / 2 > box.top - 24);
      return hid && box.width && box.width < W / 3 ? fit([...pts, [Math.max(...pts.map(p => p[0])) + (box.width + 30) / v.k, pts[0][1]]], 500) : v;
    } }
  // 没有疆域图的时期，圆点挤在中原：先看圆点所在的一片，名字才写得下
  const pts = era && !realm ? units.flatMap(u => u.main ? [u.main.p] : []) : [];
  return u ? focus(u) : p ? focusZhou(p) : pts.length ? fit(pts, 320) : (home = whole());
}
let roamed = false;   // 自己拖过或缩放过，就不再替人重新取景
function resize() {
  ({ clientWidth: W, clientHeight: H } = $('map'));
  home = whole();
  cancelAnimationFrame(anim);
  view = clamp(roamed ? view : target());
  draw();
}
function fold(yes) {
  if (yes === document.body.classList.contains('folded')) return;
  document.body.classList.toggle('folded', yes);
  caption();
  $('fold').setAttribute('aria-expanded', !yes);
  home = whole();
  if (roamed) draw(); else go(target());
}
// 网址 # 后面可以是郡国、州、时期，或 y 加年份（没有资料的朝代），例如 #ba、#xihan、#y618
function pick() {
  clearTimeout(later); wait = null;
  const hash = decodeURIComponent(location.hash.slice(1)), y = hash.match(/^y(-?\d+)$/);
  const [nEra, nName] = hash.includes('~') ? hash.split('~') : [];   // 时期~名字：图上的大名字
  const evt = typeof EVENTS === 'undefined' ? null : EVENTS.rows.find(e => e.id === hash);
  const id = Object.keys(ERAS).find(id => id === (nEra || hash) || evt?.era === id || ERAS[id].units.some(u => u.id === hash) || [...ERAS[id].groups, ...(ERAS[id].snaps || []).flatMap(s => s.groups || [])].some(p => p.id === hash));
  if (y) { setYear(+y[1]); return; }
  const nat = hash.startsWith('nat-') && natural(hash.slice(4)) ? '~' + hash.slice(4) : '';   // 山、河、湖的一页和今城市的一页是一个做法，名字前加 ~
  if (nat || hash.startsWith('city-') && CITIES.some(c => c[0] === hash.slice(5))) { if (!era) setEra('sanguo');   // 直接打开今城市的网址：先到默认的时期
    keepView(); citied = nat || hash.slice(5); picked = zhou = noted = evented = ''; showPanel(); $('body').scrollTop = 0; roamed = false; return go(target()); }
  citied = '';
  const heavy = Object.keys(HEAVY).find(h => !ERAS[h] && (nEra || hash).split('-')[0].match(HEAVY_IDS[h]));
  if (heavy) return fetchEra(heavy, pick);
  if (hash && (!id || nName) && !loaded) { wait = pick; return; }   // 也许是还没载入的时期；介绍也在后来的资料里
  if (hash && !id) history.replaceState(null, '', location.pathname + location.search);
  const want = id || 'sanguo', same = era?.id === want;
  if (era?.id !== want) { setEra(want); if (periodOf(year)?.era !== want) mark(ERAS[want].at); }
  // 要看的州在另一张图上：换到那张图的年份
  const other = era.snaps?.find(s => s !== snapNow && ((s.groups || era.groups).some(g => g.id === hash) && !groups.some(g => g.id === hash) || era.units.some(u => u.id === hash && u.at && !u.at[snapNow.at] && u.at[s.at])));
  if (other) mark(other.at);
  // 要看的国（或它的州、郡）这一年不在：到它在的那张图去
  if (era.relics) { const t = era.units.find(u => u.id === hash); if (nName ? tale : t && !!t.tale !== tale) setTale(!tale);
    // 这一年它还没有，或已经没了：到它在的年份去（取中间，别家也多半还在）
    const c = nName ? [nName] : t?.culture; if (c && !c.some(cultureOn)) { const h = HOLDS.yuangu.find(h => h.who === c[0]); if (h) mark(Math.round((Math.max(FIRST, h.y[0]) + Math.min(-2071, h.y[1])) / 2)); } }
  const goal = era.snaps && era.units.find(u => u.id === hash), alive = (s, y) => goal.hold ? goal.hold[s.at] : !gone(stateOf(goal), y);
  if (goal && !goal.at && !alive(snapNow, year)) { const s = era.snaps.find(s => alive(s, s.at)); if (s) mark(s.at); }
  keepView();
  const wasEv = evented; evented = evt?.id || '';
  if (evt && (year < evt.y[0] || year > evt.y[1])) mark(evt.y[0]);   // 看一件大事：先到它开始的那一年
  const u = units.find(u => u.id === hash), p = groups.find(p => p.id === hash);
  picked = u?.id || '';
  zhou = p?.id || (u ? zhouOf(u.zhou).id : '');
  const was = noted; noted = nName && noteOf(nName) ? nName : '';
  if (nName && !noted) history.replaceState(null, '', home0());
  showPanel();
  $('body').scrollTop = 0;
  if (same && (noted ? !noteSpot() : was && !picked && !zhou)) return draw();   // 介绍说的东西图上没有位置，或是关介绍：画面不动
  roamed = false;
  go(target());
}
const home0 = () => era && era.id !== 'sanguo' ? '#' + era.id : location.pathname + location.search;
// 选东西以前看的是哪里：第一次选的时候记下，放开时回去（中间自己拖过、缩放过，就留在原地）
let viewBefore = null;
const keepView = () => { if (!(picked || zhou || noted || evented || citied)) viewBefore = { ...view }; };
// 放开选中的东西：地方、国和州、今城市、山河湖、大事、图上的大名字，都是一个做法。点地图空白处和按 Esc 都走这里；画面不动，浏览器的后退能回到刚才选的
function letGo() {
  if (!(picked || zhou || noted || evented || citied)) return false;
  clearTimeout(later); history.pushState(null, '', home0()); picked = zhou = noted = evented = citied = ''; showPanel(); $('body').scrollTop = 0; mark(year);
  if (roamed) draw(); else { if (viewBefore) roamed = true; go(viewBefore || target()); }   // 没有自己动过图：回到选之前看的地方
  viewBefore = null;
  return true;
}
function clearPick() { clearTimeout(later); history.replaceState(null, '', era ? home0() : location.hash); const still = noted; const city = citied; picked = zhou = noted = evented = citied = ''; showPanel(); $('body').scrollTop = 0; if (still || city) return draw(); roamed = false; go(target()); }

// 进到一个朝代里面：放大到看得见各道，都城留在原处
$('view').addEventListener('click', e => { if (e.target.closest('#goin')) enter(); });
function enter() { const c = units.find(capNow)?.main, [px, py] = c ? at(c.p) : [cover() / 2 + W / 2, base() / 2]; if (!small.matches) fold(false); roamed = true; crossed = 0; go(zoomed(least() * 1.65 / view.k, px, py)); }
$('in').onclick = () => { roamed = true; go(zoomed(1.6)); };
$('out').onclick = () => { roamed = true; go(zoomed(1 / 1.6)); };
$('china').onclick = () => { clearPick(); go(home); };
// 手机：菜单、图例点开才出来，点图上别处就收起
for (const [id, name] of [['more', 'menu'], ['keyOpen', 'keyed']]) $(id).onclick = () => { const on = document.body.classList.toggle(name); document.body.classList.remove(name === 'menu' ? 'keyed' : 'menu'); for (const [i, n] of [['more', 'menu'], ['keyOpen', 'keyed']]) $(i).setAttribute('aria-expanded', document.body.classList.contains(n)); if (on && small.matches) fold(true); drawMarks(); };
let shutting = false;   // 这一下只是收起菜单、图例，不算点了图上的东西
$('map').addEventListener('pointerdown', () => { const b = document.body.classList.contains('menu') ? $('more') : document.body.classList.contains('keyed') ? $('keyOpen') : null; if (shutting = !!b?.offsetHeight) b.click(); }, true);
$('map').addEventListener('click', e => { if (shutting) { shutting = false; e.preventDefault(); e.stopPropagation(); } }, true);
$('fold').onclick = () => fold(!document.body.classList.contains('folded'));
// 全屏：先收起资料栏，让地图铺满窗口；浏览器允许的话再真正全屏。退出后恢复原来的样子
// 只看地图：面板全收起来。没有拖动过的，图也放大到占满；点了图上的名字就把面板放回来，好看介绍
function onlyMap(on) {
  if (on === bare) return;
  bare = on; document.body.classList.toggle('bare', on); $('unbare').hidden = !on; openYear(false); caption();
  if (roamed) draw(); else go(target());
  (on ? $('unbare') : $('mapOnly')).focus({ preventScroll: true });
}
$('mapOnly').onclick = () => onlyMap(true);
$('unbare').onclick = () => onlyMap(false);
addEventListener('hashchange', () => onlyMap(false));
let wide = false, before = false;
function full(on) {
  if (on === wide) return;
  if (on) before = document.body.classList.contains('folded');
  wide = on;
  caption();
  fold(on || before);
}
$('full').onclick = () => {
  if (wide) { if (document.fullscreenElement) document.exitFullscreen(); full(false); }
  else { full(true); document.documentElement.requestFullscreen?.().catch(() => {}); }
};
addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) full(false); });
for (const [id, key] of [['tRealm', 'realm'], ['tNature', 'nature'], ['tCity', 'city']]) if ($(id)) $(id).onclick = e => { show[key] = !show[key]; e.currentTarget.setAttribute('aria-pressed', show[key]); draw(); };
const bases0 = [...$('bases').querySelectorAll('button')];
function choose(name) {
  show.base = name;
  for (const b of bases0) b.setAttribute('aria-pressed', b.dataset.base === name);
  document.body.classList.toggle('pale', pale()); document.body.classList.toggle('sat', name === 'sat');
}
for (const b of bases0) b.onclick = () => { choose(b.dataset.base); view.k > most() ? go(view) : draw(); };   // 换到卫星图时放得太大：慢慢退到它的上限，不跳
choose(show.base);
svg.addEventListener('wheel', e => {
  e.preventDefault(); cancelAnimationFrame(anim); roamed = true;
  const r = $('map').getBoundingClientRect();
  view = zoomed(Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top); soon();
}, { passive: false });

// 一指或鼠标拖动，两指缩放
const fingers = new Map();
let moved = false;
svg.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); if (!fingers.size) { moved = false; last = 0; } fingers.set(e.pointerId, [e.clientX, e.clientY]); });
addEventListener('pointermove', e => {
  const was = fingers.get(e.pointerId);
  if (!was) return;
  const now = [e.clientX, e.clientY], other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
  if (!moved && !other && Math.hypot(now[0] - was[0], now[1] - was[1]) < 5) return;
  moved = roamed = true;
  fingers.set(e.pointerId, now);
  if (other) {
    const r = $('map').getBoundingClientRect(), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    view = zoomed(d(now, other) / Math.max(1, d(was, other)), (now[0] + other[0]) / 2 - r.left, (now[1] + other[1]) / 2 - r.top);
  } else view = clamp({ ...view, x: view.x - (now[0] - was[0]) / view.k, y: view.y - (now[1] - was[1]) / view.k });
  soon();
});
// 松手：挪动过的两层重画一遍
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (fingers.delete(e.pointerId) && !fingers.size && svg.style.transform) soon(); });
svg.addEventListener('dragstart', e => e.preventDefault());
svg.addEventListener('click', e => {
  if (moved) return e.preventDefault();
  // 点了郡国或州就是想看资料：收起的资料栏要打开。等链接先生效，再重画
  const a = e.target.closest('a');
  if (a?.dataset.enter) { e.preventDefault(); return enter(); }
  // 点在空白处：放开选中的东西，画面不动。拖动不算点
  // 点在某一家占着的颜色上（小块往往写不下名字）：打开那一家的介绍；已经开着的，再点就放开
  if (!a && show.realm) { const r = $('map').getBoundingClientRect(), x = (e.clientX - r.left - W / 2) / view.k + view.x, y = (e.clientY - r.top - H / 2) / view.k + view.y, g = notYet().find(g => g.who && g.color && probe.isPointInPath(g.path, x, y, 'evenodd')), to = g && '#' + (units.find(u => u.name === g.who)?.id || noteId(g.who));
    if (to && to !== decodeURI(location.hash) && to !== location.hash) { location.hash = to; return fold(false); } }
  if (!a) letGo();
  if (a) setTimeout(() => { fold(false); if (roamed && a.getAttribute('href') === location.hash) pick(); });
}, true);

