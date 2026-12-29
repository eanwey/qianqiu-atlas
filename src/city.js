/* ---------- 今城市：这里在各个时期是什么 ---------- */
// 按距离找：治所在这座城市 25 公里以内的，或今地写着这座城市的。全是本站已有的资料，没有新的说法
// 山、河、湖的名字点开：它在哪几个点上（河是一串点）、多远以内算“在它旁边”
function natural(name) {
  const r = RIVER_NAMES[name], m = RELIEF.find(x => x[0] === name), l = lakeNames.find(x => x[0] === name), h = realm?.rivers?.find(x => x.name === name);
  return r ? { word: '河流', pts: r, near: 30 } : l ? { word: '湖泊', pts: [[l[1], l[2]]], near: 60 } : m ? { word: { 山: '山脉', 地: '地区', 峰: '山峰', 关: '关隘' }[m[1]], pts: [[m[2], m[3]]], near: { 山: 100, 地: 150 }[m[1]] || 40 } : h ? { word: '河流，图上写的是当时的名字', pts: [h.at], near: 60, old: 1 } : null;
}
const toLine = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
function cityView(name) {
  const nat = name[0] === '~' && natural(name = name.slice(1)), c = nat ? null : CITIES.find(c => c[0] === name);
  // 河：标名字的各点连成线（隔得太远的两点之间不连），算到这条线的距离
  const far = nat ? s => Math.min(...nat.pts.map((p, i) => { const q = nat.pts[i + 1]; return q && Math.hypot(q[0] - p[0], q[1] - p[1]) < 250 ? toLine(s.p, p, q) : Math.hypot(s.p[0] - p[0], s.p[1] - p[1]); })) : s => Math.hypot(s.p[0] - c[1], s.p[1] - c[2]);
  const hit = e => e.units.filter(u => u.zhou !== '' && u.pts.some(s => far(s) < (nat ? nat.near : 25) || !nat && s.place.replace(/[市县区]$/, '') === name));
  const line = (e, u) => `<li><a href="#${u.id}">${u.cap ? capIcon : '<i></i>'}<b>${named(u.name)}</b><span>${kindOf(e, u)}${u.seat.name === u.name ? '' : `，${e.seat || '治所'}${u.seat.name}`}，${u.now.say}</span></a></li>`;
  const here = hit(era), best = here.length ? null : units.filter(u => u.main).sort((a, b) => far(a.main) - far(b.main))[0];
  const st = !nat && realm && !realm.rough && realm.states.find(s => probe.isPointInPath(s.path, c[1], c[2], 'evenodd'));
  const others = Object.keys(ERAS).filter(id => id !== era.id).map(prepare).sort((a, b) => a.at - b.at).map(e => [e, hit(e)]).filter(x => x[1].length);
  const waiting = Object.keys(HEAVY).filter(id => !ERAS[id]);
  return `<button class="back" id="back">← ${era.top}</button>
  <h2>${named(name)}</h2><p class="when2">${nat ? nat.word : '今天的城市'}</p>
  <h3>${era.name}时${nat ? `在它旁边的${era.unit}` : ''}</h3>
  ${here.length ? `<ul class="rows">${here.map(u => line(era, u)).join('')}</ul>` : `<p class="gloss">${nat ? `离它 ${nat.near}` : '这座城市 25'} 公里以内，没有本站查到今地的${era.unit}。${best ? `最近的是 <a href="#${best.id}">${best.name}</a>，约 ${Math.round(far(best.main) / 10) * 10} 公里。` : ''}</p>`}
  ${nat ? '' : st ? `<p class="gloss">在图上，这里画在${st.name === era.one?.name || !groups.some(g => g.name === st.name) ? '' : era.name}${st.name}的范围里。</p>` : realm && !realm.rough ? `<p class="gloss">在图上，这里不在${era.name}的范围里。</p>` : ''}
  <h3>别的时期</h3>
  ${others.map(([e, list]) => `<h4>${e.name}${slotEras(e.id)[1] ? `（${e.when}）` : ''}</h4><ul class="rows">${list.map(u => line(e, u)).join('')}</ul>`).join('') || '<p class="gloss">别的时期里没有找到。</p>'}
  ${waiting.length ? `<p class="note">${waiting.map(id => PERIODS.find(p => p.era === id).name).join('、')}的资料正在载入。</p>` : ''}
  <p class="note">${nat ? `这一页是按距离找的：治所离${nat.pts.length > 1 ? '图上这条河的大致走向' : '图上写这个名字的地方'} ${nat.near} 公里以内的都列出来。${nat.old ? '' : '山川是今天的样子，古时河道、湖岸有变。'}今地没有查到的不在里面，所以不全。` : '这一页是按距离找的：治所在这座城市 25 公里以内，或今地写着这座城市的，都列出来。今地没有查到的不在里面，所以不全；同一座城在各时期叫什么，以各条的出处为准。'}</p>`;
}
