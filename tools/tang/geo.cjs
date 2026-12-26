// 投影、读疆域文件、点在哪一块里、离某一块多远（公里）
const fs = require('fs');
const rad = Math.PI / 180, n1 = 25 * rad, n2 = 47 * rad, cone = (Math.sin(n1) + Math.sin(n2)) / 2, Cc = Math.cos(n1) ** 2 + 2 * cone * Math.sin(n1);
const rho = lat => 6371 * Math.sqrt(Cc - 2 * cone * Math.sin(lat * rad)) / cone;
const project = (lon, lat) => { const a = cone * (lon - 105) * rad, r = rho(lat); return [r * Math.sin(a), r * Math.cos(a) - rho(30)]; };
const unproject = (x, y) => { const r0 = rho(30), r = Math.hypot(x, r0 + y), a = Math.atan2(x, r0 + y); return [105 + a / cone / rad, Math.asin((Cc - (r * cone / 6371) ** 2) / (2 * cone)) / rad]; };
const line = d => { const p = []; for (let i = 0, x = 0, y = 0; i < d.length; i += 2) p.push([(x += d[i]) / 10, (y += d[i + 1]) / 10]); return p; };
const load = (file, key) => { const s = fs.readFileSync(file, 'utf8'), c = {}; require('vm').runInNewContext(s.replace(/^const (\w+) =/m, 'this.$1 ='), c); let R = Object.values(c)[0]; if (key !== undefined) R = R[key]; const lines = R.edges.map(e => line(e[1]));
  return { R, lines, polys: st => [...st.rings.map(r => r.flatMap(i => i < 0 ? [...lines[~i]].reverse() : lines[i])), ...(st.more || []).map(line)] }; };
const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
const seg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const dist = (p, poly) => Math.min(...poly.map((a, i) => seg(p, a, poly[(i + 1) % poly.length])));
const inState = (G, st, p) => G.polys(st).reduce((c, q) => c !== inside(p, q), false);
module.exports = { project, unproject, line, load, inside, dist, inState, kmTo: (G, st, p) => inState(G, st, p) ? 0 : Math.round(Math.min(...G.polys(st).map(q => dist(p, q)))) };
