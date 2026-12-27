/* ---------- 大事 ---------- */
let evOpen = false;   // 左栏的大事展开着没有：换朝代、换年份重写名单时照旧
$('view').addEventListener('toggle', e => { if (e.target.matches('.evs')) evOpen = e.target.open; }, true);
const eventsOf = id => typeof EVENTS === 'undefined' ? [] : EVENTS.rows.filter(e => e.era === id || e.also === id).sort((a, b) => a.y[0] - b.y[0] || a.y[1] - b.y[1]);   // also：年份在前一个时期，这个时期的名单里也列出来
const eventNow = () => evented && EVENTS.rows.find(e => e.id === evented);
const yr = y => y < 0 ? `前 ${-y}` : y, years = e => e.y[0] === e.y[1] ? `${yr(e.y[0])} 年` : `${yr(e.y[0])}—${yr(e.y[1])} 年`;   // 公元前的年份写“前 206”
// 大事的地点：州府的编号，或自带今地和坐标。返回 { p 图上的位置, name 名字, id 州府的编号 }；今地不详的州没有位置
const placeOf2 = a => { if (!a) return null; if (typeof a !== 'string') return { p: a.p ||= project(a), name: `今${a.place}`, old: a.old }; const u = era.units.find(u => u.id === a); return u && { p: u.main?.p, name: u.name, id: u.id }; };
const eventRows = list => `<ul class="rows ev">${list.map(e => `<li><a href="#${e.id}"><i class="evi"></i><b>${named(e.name)}</b><span>${years(e)}${placeOf2(e.at) ? `，${placeOf2(e.at).name}` : ''}</span></a></li>`).join('')}</ul>`;
function eventView(e) {
  const at = a => { const w = placeOf2(a); return !w ? '' : w.id ? ` <a href="#${w.id}">${w.name}</a>` : `（${w.name}）`; };
  return `<button class="back" id="back">← ${era.top}</button>
  <h2>${named(e.name)}</h2>
  <p class="when2">${years(e)}${placeOf2(e.at) ? ` · ${placeOf2(e.at).name}` : ''}</p>
  <p class="gloss">${e.what}${badge('推定')}</p>
  <h3>后来怎样</h3><p class="gloss">${e.then}</p>
  ${e.steps ? `<h3>经过</h3><ol class="steps">${e.steps.map(([y, a, say]) => `<li data-y="${y}" class="${y > year ? 'later' : ''}"><button type="button" data-y="${y}">${yr(y)} 年</button><span>${say}${at(a)}</span></li>`).join('')}</ol>
  <p class="note">点年份，地图换到那一年：到那一年为止的画实线，以后的画淡。箭头只把先后到的地方连起来，不是行军走的路。</p>` : ''}
  ${evidence('出处', [...e.ev, ...(e.steps || []).map(s => [s[3], s[4]])])}
  <p class="note">${EVENTS.basis.say}</p>`;
}
let lastSel = '', pulseAt = 0;   // 选中的东西换了：资料栏的标题闪一下，地图上选中的圆点外面荡开一圈
function showPanel() {
  stale = true;
  { const now = [picked, zhou, noted, evented, citied].join('|'), v = $('view'); if (now !== lastSel) { lastSel = now; v.classList.remove('fresh'); void v.offsetWidth; if (now.length > 4) { v.classList.add('fresh'); pulseAt = performance.now(); } } }
  const u = units.find(u => u.id === picked), p = groups.find(p => p.id === zhou), e = eventNow();
  shownIn = inside();
  if (wen) wenLoad();
  // 白话、文言只管资料栏里的说明，所以开关放在这里：打开了有文言的一页才出现
  $('wen').hidden = citied || !(era && WENYAN_ERAS.includes(era.id) && (p || u || e || noted && !holdOf(noted))) && !wen; write('wen', wen ? '改看白话' : '改看文言');
  write('view', (wen && era ? wenNote() : '') + (citied ? cityView(citied) : e ? eventView(e) : noted ? noteView(noted) : u ? unitView(u) : p ? zhouView(p) : listView()));
  if (citied) { $('back').onclick = clearPick; const h = Object.keys(HEAVY).find(id => !ERAS[id]); if (h) fetchEra(h, () => citied && showPanel()); return; }
  if (e) { $('back').onclick = clearPick; for (const b of document.querySelectorAll('.steps button')) b.onclick = () => setYear(+b.dataset.y); return; }
  for (const b of document.querySelectorAll('.moves button')) b.onclick = () => { setYear(+b.dataset.y); roamed = false; go(target()); };
  if (u && (u.of || !era.flat) && !noted) $('back').onclick = () => { location.hash = u.of || zhouOf(u.zhou).id; };
  else if (u || p || noted) $('back').onclick = clearPick;
}

