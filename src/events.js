/* ---------- 大事 ---------- */
const eventsOf = id => typeof EVENTS === 'undefined' ? [] : EVENTS.rows.filter(e => slotEras(id).some(x => e.era === x || e.also === x)).sort((a, b) => a.y[0] - b.y[0] || a.y[1] - b.y[1]);   // also：年份在前一个时期，这个时期的名单里也列出来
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
  ${(l => { const i = l.indexOf(e), go = (x, word) => x ? `<a href="#${x.id}"><small>${word}</small>${x.name}</a>` : '<span></span>'; return `<nav class="evnav" aria-label="前后的大事">${go(l[i - 1], '前一件')}${go(l[i + 1], '后一件')}</nav><p><button type="button" class="evall" data-events="${era.id}">看全部大事</button></p>`; })(eventsOf(era.id))}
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
  $('wen').hidden = citied || !(era && WENYAN_ERAS.includes(era.id) && (p || u || e || noted)) && !wen; write('wen', wen ? '改看白话' : '改看文言');
  write('view', (wen && era ? wenNote() : '') + (citied ? cityView(citied) : e ? eventView(e) : noted ? noteView(noted) : u ? unitView(u) : p ? zhouView(p) : listView()));
  if (citied) { $('back').onclick = clearPick; const h = Object.keys(HEAVY).find(id => !ERAS[id]); if (h) fetchEra(h, () => citied && showPanel()); return; }
  if (e) { $('back').onclick = clearPick; for (const b of document.querySelectorAll('.steps button')) b.onclick = () => setYear(+b.dataset.y); return; }
  for (const b of document.querySelectorAll('.moves button')) b.onclick = () => { setYear(+b.dataset.y); roamed = false; go(target()); };
  if (u && (u.of || !era.flat) && !noted) $('back').onclick = () => { location.hash = u.of || zhouOf(u.zhou).id; };
  else if (u || p || noted) $('back').onclick = clearPick;
}


/* 大事单独一页：按朝代排好，可以搜；点一件就回到地图（疆域调淡，只留这件事的地点和路线） */
{
  const box = $('evs'), find = $('evsFind'), text = e => plainOf([e.name, e.what, e.then, ...(e.steps || []).map(s => s[2])].join(' '));
  const placeText = e => typeof e.at === 'object' && e.at ? `今${e.at.place}` : ERAS[e.era]?.units.find(u => u.id === e.at)?.name || '';
  function list() {
    const words = plainOf(find.value.trim()).split(/\s+/).filter(Boolean), rows = EVENTS.rows.filter(e => words.every(w => text(e).includes(w)));
    const parts = SLOTS.map(p => [p, rows.filter(e => slotEras(p.era).includes(e.era)).sort((a, b) => a.y[0] - b.y[0] || a.y[1] - b.y[1])]).filter(([, l]) => l.length);
    write('evsCount', words.length ? rows.length ? `找到 ${rows.length} 件` : '没有找到，换个字试试' : `一共 ${rows.length} 件`);
    write('evsNav', parts.map(([p, l]) => `<button type="button" data-to="${p.era}"${era && slotEras(era.id)[0] === p.era ? ' class="on"' : ''}>${p.name}<small>${l.length}</small></button>`).join(''));
    write('evsList', parts.map(([p, l]) => `<section data-era="${p.era}" style="--c:${AGE[p.name]}"><h3>${p.name}<small>${said(p.from)}—${said(endOf(p))}</small></h3><ol>${l.map(e => `<li><a href="#${e.id}"><time>${years(e)}</time><span><b>${e.name}</b>${e.steps || e.routes ? `<i>${e.routes ? '有路线' : '有经过'}</i>` : ''}<em>${placeText(e)}</em><span>${e.what}</span></span></a></li>`).join('')}</ol></section>`).join(''));
  }
  const to = id => { const s = $('evsList').querySelector(`[data-era="${id}"]`); if (s) $('evsList').scrollTop = s.offsetTop; };
  function openEvents(id) {
    if (typeof EVENTS === 'undefined') return;   // 资料还没到
    find.value = ''; list(); if (!box.open) box.showModal(); to(slotEras(id || era?.id || 'yuangu')[0]); $('evsList').focus({ preventScroll: true });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-events]'); if (b) openEvents(b.dataset.events); });
  find.oninput = () => { list(); $('evsList').scrollTop = 0; };
  $('evsNav').onclick = e => { const b = e.target.closest('button'); if (b) to(b.dataset.to); };
  // 翻到哪个朝代，上面那一格就点亮
  $('evsList').onscroll = () => { const top = $('evsList').scrollTop + 60, s = [...$('evsList').children].findLast(s => s.offsetTop <= top); for (const b of $('evsNav').children) { const on = b.dataset.to === s?.dataset.era; if (on && !b.classList.contains('on')) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); b.classList.toggle('on', on); } };
  $('evsList').onclick = e => { const a = e.target.closest('a'); if (!a) return; box.close(); if (a.hash === location.hash) { e.preventDefault(); pick(); } fold(false); };
  box.querySelector('[data-shut]').onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
}
