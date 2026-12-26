// 生成 data/periods/tangzhou.js：唐朝的州府（《旧唐书·地理志》），每州的治所、户口、今地、元和年间属哪个镇
const fs = require('fs'), G = require('./geo.cjs'), T = G.load('../../realm-tang.js', '640'), X = require('./ld.cjs')(process.env.BASE || '../..'); const R = JSON.parse(fs.readFileSync('m3.json', 'utf8')), ID = JSON.parse(fs.readFileSync('slugs.json', 'utf8'));
const J = JSON.parse(fs.readFileSync('jts.json', 'utf8')), Y = JSON.parse(fs.readFileSync('yh.json', 'utf8')), Z = JSON.parse(fs.readFileSync('yh-zhen.json', 'utf8')), TY = JSON.parse(fs.readFileSync('t2s-y.json', 'utf8')), sy = s => TY[s] ?? s;
const D = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const cn = s => { if (!s) return null; let n = 0, sec = 0, d = 0; for (const c of s) { if (D[c]) d = D[c]; else if (c === '十') { sec += (d || 1) * 10; d = 0; } else if (c === '百') { sec += (d || 1) * 100; d = 0; } else if (c === '千') { sec += (d || 1) * 1000; d = 0; } else if (c === '萬') { n += (sec + d || 1) * 10000; sec = 0; d = 0; } } return n + sec + d; };
console.assert(cn('二十萬七千六百五十') === 207650 && cn('萬八千八百二十五') === 18825 && cn('一十四萬四千九十六') === 144096 && cn('十') === 10 && cn('三百五十八') === 358, 'cn');
// 元和：州 → 镇
const zhenOf = {}, zhens = [];
for (const z of Z) { let list = z.zhou; const p = Y['元和郡縣圖志/卷' + String(z.v).padStart(2, '0')];
  if (list.some(x => !/[州府]$|^安南$/.test(x))) { const hs = [...p.text.matchAll(/^(=+)\s*([^=\n]+?)\s*=+\s*$/gm)].map(m => [m[1].length, m[2]]), i = hs.findIndex(h => h[1] === z.seat); list = []; for (let k = i; k < hs.length && (k === i || hs[k][0] === 2) && /[州府]$/.test(hs[k][1]); k++) { if (k > i && Z.some(o => o.seat === hs[k][1])) break; list.push(hs[k][1]); } z.fromHeads = true; }
  const name = sy(z.zhen).replace(/^四川/, '西川').replace(/(节度使?|观察使|经略使|都护府)$/, ''); zhens.push({ name, full: sy(z.zhen), seat: sy(z.seat), v: z.v, rev: z.rev, quote: z.fromHeads ? `今為${z.zhen}理所` : z.quote.replace(/。管州.*$/, '') , list: list.map(sy), q2: z.fromHeads ? null : z.quote.match(/管州[^。]*/)[0] });
  for (const x of list) zhenOf[sy(x)] = name; }
const ALIAS = { 梁州: '兴元府', 镇州: '恒州', 北京: '太原府', 随州: '隋州', 磁州: '礠州', 泸州: '沪州', 松州: '松州', 安南都督府: '交州', 硖州: '峡州' };
const rows = R.map((r, i) => { const j = J.find(j => j.name === r.trad && j.v === r.v && j.xian[0] === r.seatTrad), h = j.head.replace(/\{\{YL\|([^}]*)\}\}/g, '$1').replace(/\{\{專\|\{\{\+\|([^}]*)\}\}\}\}/g, '$1');
  const NUM = '[一二三四五六七八九十百千萬]+', q = [], mo = h.match(new RegExp('舊[^，。]{0,3}領縣(' + NUM + ')[^。戶]*[，；]戶(' + NUM + ')，*口(' + NUM + ')')), mt = h.match(new RegExp('天寶[^戶。]{0,8}戶(' + NUM + ')，口(' + NUM + ')')), mtx = h.match(new RegExp('天寶[，領]*縣(' + NUM + ')')), mp = h.match(new RegExp('(?:^|[^舊寶])(領縣(' + NUM + ')，戶(' + NUM + ')(?:，口(' + NUM + '))?)'));
  if (mo) q.push(mo[0]); if (mt) q.push(mt[0]); if (!mo && !mt && mp) q.push(mp[1]);
  const nq = q[q.length - 1], xq0 = nq.match(new RegExp('縣(' + NUM + ')'));
  const which = mt ? '天宝' : mo ? '旧领' : '所领', xian = cn(xq0?.[1]), hu = mt ? cn(mt[1]) : mo ? cn(mo[2]) : cn(mp[3]), kou = mt ? cn(mt[2]) : mo ? cn(mo[3]) : cn(mp[4]);
  // 治所的引文：县名和它后面的几个字
  const para = J.find(x => x === j) && null; const seatTrad = r.seat.length < r.seatTrad.length ? r.seatTrad.slice(0, r.seat.length) : r.seatTrad;
  // 人看过、词条那一句说的不是唐朝治所的：不用
  const DROP = ['珍州', '渝州', '归义州', '青山州', '景州', '扶州', '青州'];
  const ok = !DROP.includes(r.name) && r.lon !== undefined && (r.km <= 40 || ['泉州', '漳州'].includes(r.name));
  const zh = zhenOf[r.name] || zhenOf[ALIAS[r.name]] || '';
  // 没有查到词条的：排在第一的县和以前时期核对过的治所同名，又落在图上同一道里（界线外 40 公里内），按同一座城算
  let same = 0; const hm = !ok && j.xq.slice(r.seat.length).match(/^漢([^縣郡國]{1,3})?縣(?![地東西南北之])/), han = hm && hm[1];   // 《旧唐书》写“漢縣”，或写“漢某縣”（这个县在汉朝叫什么）
  if (hm) { const st = T.R.states.find(s => s.name === r.dao10); for (const [eid, e] of Object.entries(X.ERAS)) { if (eid === 'tang' || same) continue; for (const u of e.units) { const sp = u.now.spots[0]; if ((han ? u.seat.trad !== han && u.seat.name !== han : u.seat.name !== r.seat) || !sp || sp.lon === undefined || u.now.grade === '异说') continue; const km = G.kmTo(T, st, G.project(sp.lon, sp.lat)); if (km <= 40) { same = han ? [u.id, e.name, u.name, km, u.seat.name] : [u.id, e.name, u.name, km]; break; } } } }
  return [ID[i], r.dao10, r.name, r.trad, r.v, r.seat, seatTrad, xian, hu, kou, which, q.join('……'), mo ? 1 : 0, zh, ok ? [r.rev, r.title, r.sent, r.place, r.lon, r.lat, r.wd, r.km, r.from] : same ? same : 0, j.xq, j.rev]; });
const body = `// 唐朝的州府。由 tools/tang/ 里的脚本照《旧唐书·地理志》（维基文库点校本卷 38—41）和《元和郡县图志》生成，不要手改。
// 每行：编号、道、州名、原文写法、《旧唐书》卷次、排在第一的县（简、原文）、县数、户、口、这三个数是哪一年的、原文、有没有“旧领”、
// 元和年间属哪个镇、今地（词条的固定版本、词条名、原话、今地、经度、纬度、维基数据编号、离图上本道界线几公里、取自县词条 x／州词条 z／消歧义页 d）
// 许可：CC BY-SA 4.0，见 LICENSE-DATA。
const TANG_ZHOU = {
  rows: [
${rows.map(r => '    ' + JSON.stringify(r)).join(',\n')},
  ],
  // 元和年间的镇：名字、原书写的全名、理所、《元和郡县图志》卷次和固定版本、原话
  zhen: [
${zhens.map(z => '    ' + JSON.stringify([z.name, z.full, z.seat, z.v, z.rev, z.quote, z.q2, z.list])).join(',\n')},
  ],
};
`;
fs.writeFileSync('../../data/periods/tangzhou.js', body);
const st = rows.reduce((a, r) => { a.placed += r[14] ? 1 : 0; a.same += r[14] && typeof r[14][0] === 'string' ? 1 : 0; a.zhen += r[13] ? 1 : 0; a.nohu += r[8] ? 0 : 1; return a; }, { placed: 0, same: 0, zhen: 0, nohu: 0 });
console.log(rows.length, st, body.length, '字节；镇', zhens.length, zhens.map(z => z.name + z.list.length).join(' '));
console.log('没有归镇：', rows.filter(r => !r[13]).map(r => r[2]).join(' '));
