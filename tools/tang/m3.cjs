// 每个查到今地的州：点落在 640 年图上的哪个道；不在本道的算距离。输出 m3.json
const fs = require('fs'), G = require('./geo.cjs'), T = G.load('../../realm-tang.js', '640'), T8 = G.load('../../realm-tang.js', '813');
const R = JSON.parse(fs.readFileSync('m2.json', 'utf8')), W = JSON.parse(fs.readFileSync('wd2.json', 'utf8'));
const DAO = { 河西道: '陇右道', 桂管十五州: '岭南道', 邕管十州: '岭南道', 容管十州: '岭南道', 安南府: '岭南道' };
let ok = 0, near = 0, far = [];
for (const r of R) { r.dao10 = DAO[r.dao] || r.dao; const w = r.now && W[r.now]; if (!w || w.lon === undefined) continue;
  const p = G.project(w.lon, w.lat), st = T.R.states.find(s => s.name === r.dao10); r.wd = w.wd; r.lon = w.lon; r.lat = w.lat; r.place = w.title;
  r.km = G.kmTo(T, st, p); r.inAny = T.R.states.filter(s => G.inState(T, s, p)).map(s => s.name)[0] || ''; r.in813 = T8.R.states.some(s => G.inState(T8, s, p));
  r.km ? r.km <= 40 ? near++ : far.push(`${r.name}(${r.seat}→${r.place} ${r.km}km 在${r.inAny || '外'})`) : ok++; }
fs.writeFileSync('m3.json', JSON.stringify(R));
console.log('在本道内', ok, '界外 40 公里内', near, '更远', far.length, '\n', far.join(' '));
