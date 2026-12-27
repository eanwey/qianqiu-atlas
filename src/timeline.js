/* ---------- 时间轴 ---------- */
const FIRST = PERIODS[0].from, LAST = PERIODS[PERIODS.length - 1].to;
const said = y => y < 0 ? `前 ${-y} 年` : `公元 ${y} 年`, brief = y => y < 0 ? `前${-y}` : y;
let year = ERAS.sanguo.at;
const periodOf = y => (era && PERIODS.find(p => p.era === era.id && p.from <= y && y <= p.to)) || PERIODS.findLast(p => p.from <= y);   // 起止年重叠时，算后一个朝代；正开着前一个朝代，就还算它
// 每个朝代一个颜色，和它在地图上的颜色同一路；时间轴、播放键、资料栏的顶边跟着它换。都够深，上面写得了白字
const AGE = { 远古: '#7d6547', 夏: '#96682c', 商: '#8a4f33', 西周: '#94701f', 春秋: '#54793f', 战国: '#44699c', 秦: '#85641c', 楚汉: '#974a6f', 西汉: '#b2432b', 新: '#6c7730', 东汉: '#b0502f', 三国: '#3c65a8', 西晋: '#6559a3', 东晋: '#8f5686', 南北朝: '#4b7748', 隋: '#ad632b', 唐: '#9a7014', 五代: '#a04436', 北宋: '#b04c35', 南宋: '#b25a38', 元: '#5f7c39', 明: '#a83529', 清: '#3f5f9c' };
$('ages').innerHTML = PERIODS.map(p => `<button style="flex-grow:${Math.min(300, p.to - p.from)};--c:${AGE[p.name]}" class="${p.era ? 'has' : ''}${{ 春秋: ' dz1', 战国: ' dz2' }[p.name] || ''}" title="${p.name}${{ 春秋: '（东周前半段）', 战国: '（东周后半段）' }[p.name] || ''}，${said(p.from)}到${said(p.to)}${p.era ? '' : '，还没有资料'}">${p.name}<small>${brief(p.from)}<s>年</s><u>起</u></small>${p.name === '战国' ? '<em aria-hidden="true">东周</em>' : ''}</button>`).join('') + '<div id="knob" role="slider" tabindex="0" aria-label="拖动选年份"></div>';
const cells = [...$('ages').querySelectorAll('button')], knob = $('knob');
const lastOf = i => PERIODS[i + 1] ? PERIODS[i + 1].from - 1 : PERIODS[i].to;
const step = (y, d) => { const n = Math.min(LAST, Math.max(FIRST, y + d)); return n || Math.sign(d) || 1; };   // 没有公元 0 年
function placeOf(y) {
  const i = PERIODS.indexOf(periodOf(y)), c = cells[i], from = PERIODS[i].from;
  return c.offsetLeft + 3 + (c.offsetWidth - 6) * Math.min(1, (y - from) / Math.max(1, lastOf(i) - from));
}
function yearAt(x) {
  const i = Math.max(0, cells.findLastIndex(c => c.offsetLeft <= x)), c = cells[i], from = PERIODS[i].from;
  return step(Math.round(from + Math.min(1, Math.max(0, (x - c.offsetLeft - 3) / (c.offsetWidth - 6))) * (lastOf(i) - from)), 0);
}
// 时间轴说明里的一句：这一年哪些国已经没了、哪些还没有（图上涂接手的那一国的颜色，没写归谁的画灰斜线）。一行写不下太多，超过四个只写前三个和总数
const lostLine = y => { const all = era?.id === periodOf(y).era ? lostAt(y) : [], list = w => { const n = all.filter(x => x[1].word === w).map(x => x[0]); return n.length > 4 ? `${n.slice(0, 3).join('、')}等 ${n.length} ${/迁/.test(w) ? '处' : '国'}` : n.join('、'); }; const used = all.some(x => fate(x[0]).kind) ? `这一年的都城：${era.units.filter(u => fate(u.name)?.kind && !gone(u.name, y)).map(u => u.name + (fate(u.name).by ? `（${fate(u.name).by}说）` : '')).join('、') || '不详'}（年份是约数）；` : '';
  const rival = used.includes('说）');   // 两部书说法不同：只说都城，话才写得下；迁走和没迁来的看卡片
  return all.length ? `。<button type="button" id="lost" title="看各国的年份和出处">${rival ? used.slice(4, -1) : used}${rival ? '' : [['已亡', '这一年已亡'], ['一度被灭', '这一年被灭'], ['还没有', '还没有'], ['已迁走', '已迁走'], ['还没迁来', '还没迁来']].filter(([w]) => list(w)).map(([w, t]) => `${t}：${list(w)}`).join('；')}</button>` : ''; };
let lostKey = '';
// 只动时间轴本身：滑块、年份框、说明
// 时间轴上的大事：只标正在看的这个朝代的，一件一条细竖线（全标出来太密）；挨得太近的合成一条粗的，指着或点一下就列出是哪几件
// 滑块走的彩带：照历史年表的样子，一条是一国，从哪年到哪年，颜色和它在图上的一样；统一时是一整条，分裂时几条并行。
// 每个朝代：[分几条，[国名，颜色，起，止，从第几条起，占几条]…]。只画大国；年份照本站各时期资料里的存亡
const BAND = (() => { const Y = '#e9c33a', JIN = '#7568b8', LIANG = '#e9c33a', full = (n, c) => [1, [n, c, -9999, 9999, 0, 1]];
  return {
    远古: full('', '#b59a72'), 夏: full('夏', '#dcc257'), 商: full('商', '#3f9d5a'), 西周: full('周', '#dcc257'),
    春秋: [5, ['秦', '#8d8f96', -770, -476, 0, 1], ['晋', '#4a78b5', -770, -476, 1, 1], ['齐', '#e2914f', -770, -476, 2, 1], ['楚', '#cf6b62', -770, -476, 3, 1], ['吴', '#d8809a', -585, -476, 4, 1]],
    战国: [7, ['秦', '#8d8f96', -475, -222, 0, 1], ['晋', '#4a78b5', -475, -404, 1, 3], ['魏', '#4a78b5', -403, -225, 1, 1], ['赵', '#9dbb3f', -403, -222, 2, 1], ['韩', '#dcc257', -403, -230, 3, 1], ['燕', '#3a9ea6', -475, -222, 4, 1], ['齐', '#e2914f', -475, -222, 5, 1], ['楚', '#cf6b62', -475, -223, 6, 1]],
    秦: full('秦', '#d9a441'), 楚汉: [2, ['汉', '#5c6fb8', -206, -202, 0, 1], ['西楚', '#b5524c', -206, -202, 1, 1]], 西汉: full('西汉', '#cf6a52'), 新: full('新', '#8fb86a'),
    东汉: [3, ['东汉', '#c8553d', 25, 189, 0, 3], ['东汉', '#c8553d', 190, 191, 0, 1], ['东汉', '#c8553d', 190, 213, 1, 1], ['东汉', '#c8553d', 190, 194, 2, 1], ['曹操', '#4a78c8', 192, 219, 0, 1], ['刘备', '#4f9f55', 214, 219, 1, 1], ['孙氏', '#d2524a', 195, 219, 2, 1]],
    三国: [3, ['魏', '#4a78c8', 220, 265, 0, 1], ['蜀', '#4f9f55', 221, 263, 1, 1], ['魏', '#4a78c8', 264, 265, 1, 1], ['吴', '#d2524a', 222, 265, 2, 1]],
    西晋: [3, ['西晋', JIN, 266, 303, 0, 1], ['汉赵', '#6d9b61', 304, 316, 0, 1], ['西晋', JIN, 266, 316, 1, 1], ['吴', '#d2524a', 266, 279, 2, 1], ['西晋', JIN, 280, 316, 2, 1]],
    东晋: [3, ['后赵', '#5fae5a', 319, 350, 0, 1], ['前燕', '#3a9ea6', 352, 369, 0, 1], ['前秦', '#6f8fd0', 370, 383, 0, 1], ['后燕', '#3a9ea6', 384, 397, 0, 1], ['北魏', '#4f6db0', 398, 419, 0, 1], ['前赵', '#8d8f96', 319, 328, 1, 1], ['后赵', '#5fae5a', 329, 350, 1, 1], ['前秦', '#6f8fd0', 351, 385, 1, 1], ['后秦', '#cf6b62', 386, 416, 1, 1], ['夏', '#a06cc4', 418, 419, 1, 1], ['东晋', Y, 317, 419, 2, 1]],
    南北朝: [4, ['北魏', '#6f8fd0', 420, 533, 0, 2], ['东魏', '#3a9ea6', 534, 549, 0, 1], ['北齐', '#3a9ea6', 550, 576, 0, 1], ['西魏', '#cf6b62', 534, 556, 1, 1], ['北周', '#cf6b62', 557, 576, 1, 1], ['北周', '#cf6b62', 577, 580, 0, 2], ['宋', Y, 420, 478, 2, 2], ['齐', Y, 479, 501, 2, 2], ['梁', Y, 502, 556, 2, 2], ['陈', Y, 557, 580, 2, 2]],
    隋: [2, ['隋', '#d9925a', 581, 588, 0, 1], ['陈', Y, 581, 588, 1, 1], ['隋', '#d9925a', 589, 617, 0, 2]],
    唐: [1, ['唐', '#d8a23c', 618, 689, 0, 1], ['周', '#b9832b', 690, 704, 0, 1], ['唐', '#d8a23c', 705, 906, 0, 1]],
    五代: [4, ['后梁', LIANG, 907, 922, 0, 2], ['后唐', LIANG, 923, 935, 0, 2], ['后晋', LIANG, 936, 946, 0, 2], ['后汉', LIANG, 947, 950, 0, 2], ['后周', LIANG, 951, 959, 0, 2], ['吴', '#cf6b62', 907, 936, 2, 1], ['南唐', '#cf6b62', 937, 959, 2, 1], ['前蜀', '#d8809a', 907, 924, 3, 1], ['后蜀', '#d8809a', 934, 959, 3, 1]],
    北宋: [4, ['辽', '#7f9a68', 960, 1124, 0, 1], ['金', '#6d8fc4', 1125, 1126, 0, 1], ['西夏', '#e0b84e', 1038, 1126, 1, 1], ['北宋', '#cf7158', 960, 1126, 2, 2]],
    南宋: [4, ['金', '#6d8fc4', 1127, 1233, 0, 1], ['蒙古', '#86a061', 1234, 1270, 0, 1], ['西夏', '#e0b84e', 1127, 1226, 1, 1], ['蒙古', '#86a061', 1227, 1270, 1, 1], ['南宋', '#cf7158', 1127, 1270, 2, 2]],
  }; })();
const BAND_H = 24;
function drawBand() {
  const wide = $('ages').scrollWidth, r = v => Math.round(v * 10) / 10; let old = $('band');
  const bars = PERIODS.flatMap((p, i) => { const c = cells[i], x0 = c.offsetLeft, w = c.offsetWidth, end = lastOf(i), X = y => x0 + w * Math.min(1, Math.max(0, (y - p.from) / Math.max(1, end + 1 - p.from))), b = BAND[p.name];
    return b ? b.slice(1).map(([, color, a, z, top, n]) => { const x = X(a), y = BAND_H * top / b[0], h = BAND_H * n / b[0]; return `<rect x="${r(x)}" y="${r(y)}" width="${r(Math.max(.8, X(z + 1) - x - .7))}" height="${r(h - (b[0] > 1 && b[0] < 7 ? .8 : .5))}" fill="${color}"/>`; }) : [`<rect x="${x0}" y="0" width="${w - 1}" height="${BAND_H}" fill="#e6dfd2"/>`]; }).join('');
  if (!old) { old = document.createElement('div'); old.id = 'band'; old.setAttribute('aria-hidden', 'true'); $('ages').prepend(old); }
  old.innerHTML = `<svg width="${wide}" height="${BAND_H}" viewBox="0 0 ${wide} ${BAND_H}">${bars}</svg>`;
}
let dotsAt = '', dots = [];
function eventDots() {
  if (typeof EVENTS === 'undefined') return;
  const box = $('ages'), now = periodOf(year).era, key = [box.scrollWidth, EVENTS.rows.length, now].join('/');
  if (key !== dotsAt) {   // 窗口宽窄变了、资料到齐了才重排
    dotsAt = key; $('evdots')?.remove(); dots = []; hideTip();
    const all = EVENTS.rows.filter(e => e.era === now).map(e => { const i = PERIODS.findIndex(p => p.era === e.era), c = cells[i], from = PERIODS[i].from; return { e, x: c.offsetLeft + 3 + (c.offsetWidth - 6) * Math.min(1, Math.max(0, (e.y[0] - from) / Math.max(1, lastOf(i) - from))) }; }).sort((a, b) => a.x - b.x);
    for (const { e, x } of all) { const last = dots.at(-1); if (last && x - last.x < 5) last.list.push(e); else dots.push({ x, list: [e] }); }
    const layer = document.createElement('div'); layer.id = 'evdots'; layer.setAttribute('aria-hidden', 'true');   // 键盘和读屏用左栏的名单、搜索和“这一年”那行，那里都有
    for (const d of dots) {
      d.el = document.createElement('i'); d.el.className = d.list.length > 1 ? 'many' : ''; d.el.style.left = d.x + 'px';
      d.el.onpointerdown = ev => ev.stopPropagation();   // 不当成拖时间轴
      d.el.onpointerenter = ev => { if (ev.pointerType === 'mouse') showTip(d); };
      d.el.onpointerleave = ev => { if (ev.pointerType === 'mouse') tipTimer = setTimeout(hideTip, 250); };
      d.el.onclick = ev => { ev.stopPropagation(); if (d.list.length > 1 || ev.pointerType !== 'mouse') showTip(d); else { hideTip(); location.hash = d.list[0].id; } };
      layer.append(d.el);
    }
    box.insertBefore(layer, knob);
  }
  for (const d of dots) d.el.classList.toggle('on', d.list.some(e => e.id === evented || e.y[0] <= year && year <= e.y[1]));
}
let tipTimer;
function hideTip() { clearTimeout(tipTimer); $('evtip').hidden = true; }
$('evtip').onpointerenter = () => clearTimeout(tipTimer);
$('evtip').onpointerleave = e => { if (e.pointerType === 'mouse') tipTimer = setTimeout(hideTip, 250); };
$('evtip').onclick = e => { if (e.target.closest('a')) hideTip(); };
new ResizeObserver(() => { drawBand(); eventDots(); }).observe($('ages'));   // 窗口变宽变窄：竖线重排
function showTip(d) {
  clearTimeout(tipTimer);
  const tip = $('evtip'), time = $('time').getBoundingClientRect(), r = d.el.getBoundingClientRect();
  tip.innerHTML = say(d.list.map(e => `<a href="#${e.id}"><span>${years(e)}</span>${e.name}</a>`).join(''));
  tip.hidden = false;
  tip.style.left = Math.min(time.width - tip.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - time.left - tip.offsetWidth / 2)) + 'px';
  tip.style.bottom = time.bottom - r.top + 4 + 'px';
}
function mark(y) {
  year = y;
  const p = periodOf(y), next = PERIODS[PERIODS.indexOf(p) + 1], drawn = snapOf(ERAS[p.era], y) || ERAS[p.era];
  cells.forEach((c, i) => PERIODS[i] === p ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'));
  knob.style.left = placeOf(y) + 'px';
  document.documentElement.style.setProperty('--era', AGE[p.name]);
  for (const [k, v] of [['valuemin', FIRST], ['valuemax', LAST], ['valuenow', y], ['valuetext', `${said(y)}，${p.name}`]]) knob.setAttribute('aria-' + k, say(String(v)));
  $('year').value = say(said(y));
  const cap = era?.id === p.era && lostAt(y).some(x => fate(x[0]).kind);   // 都城随年份变的时期：只说这一年的都城，话才写得下
  const where = y > p.to ? `${p.name}和${next.name}之间` : p.name;
  write('tell', p.era && !ERAS[p.era] ? `<b>${where}</b>。正在载入` : p.era ? `<b>${where}</b>。${cap ? '' : tale && ERAS[p.era].relics ? '图上是古书里说的五帝住过的地方，没有可靠的年份，拖时间轴不会变' : ERAS[p.era].whole ? `地图画的是${ERAS[p.era].when}${ERAS[p.era].undated ? '；' + ERAS[p.era].undated : ''}` : y === drawn.at ? drawn.when : `地图画的是${drawn.when}的样子，${(ERAS[p.era].gaps || []).filter(g => y >= g[0] && y <= g[1]).map(g => `<a href="#${p.era}">${g[2]}</a>，`).join('')}${ERAS[p.era].snaps?.some(s => s.from) ? `这一时期有几张图，${ERAS[p.era].snaps.filter(s => s.from > y).map(s => s.from).join('、') || '以后没有别的图'}${ERAS[p.era].snaps.some(s => s.from > y) ? ' 年起换下一张' : ''}` : ERAS[p.era].snaps ? '这一时期有几张图，用的是年份最近的一张' : era?.id === p.era && notYet().length ? '' : era?.id === p.era && era.gains?.length ? '有几年的归属照史书改过' : '疆界不随年份变'}${era?.id === p.era && notYet().length ? `${ERAS[p.era].snaps ? '，' : ''}照史书改过这一年的归属` : ''}`}${cap ? lostLine(y).slice(1) : lostLine(y)}` : `<b>${where}</b>。还没有资料，只显示今天的山川`);
  const snap = era?.id === p.era && snapOf(era, y);
  if (snap && useSnap()) {   // 换一张图：各点落在哪一块要重算，图例和名单跟着换；选中的在这张图上没有，就放开
    const lost = (picked && !units.some(u => u.id === picked)) || (zhou && !groups.some(g => g.id === zhou));
    if (lost) { picked = zhou = ''; address(home0()); }
    caption(); if (loaded && (lost || (!picked && !zhou && !matches))) showPanel();
  }
  const turned = settle();
  if (turned && loaded && !matches) { showPanel(); if (!roamed && units.find(u => u.id === picked)?.moves) go(target()); }   // 都城换了：资料栏跟着换；正看着这个国，图也跟过去
  { const list = eventsOf(p.era), on = list.filter(e => e.y[0] <= y && y <= e.y[1]), next = list.find(e => e.y[0] > y), link = e => `<a href="#${e.id}">${e.name}</a>（${years(e)}）`;
    write('happen', list.length ? on.length ? `<b>这一年</b>${on.map(link).join('、')}` : next ? `<b>下一件大事</b>${link(next)}` : list.length ? `<b>上一件大事</b>${link(list.at(-1))}` : '' : '');
    $('happen').hidden = !list.length; }   // 有大事的时期一直占着这一行，播放时时间轴不会忽高忽低
  eventDots();
  for (const li of document.querySelectorAll('.steps li')) li.classList.toggle('later', +li.dataset.y > y);
  const key = era ? (evented ? y : '') + eventsOf(era.id).filter(e => e.y[0] <= y && y <= e.y[1]).map(e => e.id) + (snap ? snap.at : '') + units.filter(capNow).map(u => u.id + u.seat.name) + capsNow().map(c => c.name) + (era.posts || []).filter(p => p.y[0] <= y && y <= p.y[1]).map(p => p.name + p.y[0]) + (era.one ? oneName() : '') + notYet().map(g => g.who + g.y) + lostAt(y).map(x => x[0] + x[1].word).join() : '';   // 灰掉的国变了、图换了才重画地图
  if (turned || key !== lostKey) { lostKey = key; caption(); if (loaded) { if (era?.relics && !matches && !picked && !noted) showPanel(); draw(); } }
  showYear();
}
// 有几张图的时期：这一年用哪一张；分组和名单跟着换（唐：640 年看十道，763 年起看藩镇）。换了返回 true
function useSnap() {
  const s = era?.snaps ? snapOf(era, year) : null;
  if (s === snapNow) return false;
  snapNow = s;
  if (!s) return true;
  realm = s.realm; groups = s.groups || era.groups;
  for (const u of era.units) { if (u.at) u.zhou = u.at[s.at]; if (u.main) u.main.home = undefined; if (u.as?.[s.at]) [u.name, u.trad] = u.as[s.at]; }   // 名字跟着年份换（640 年叫岐州，后来叫凤翔府）
  for (const u of era.units) if (u.hold) { u.out = !u.hold[s.at]; u.of = u.hold[s.at] || Object.values(u.hold).find(Boolean) || u.of; }   // 归哪一国跟着图换（五代的州）；这张图上归别人、或还没有设的不画
  units = era.units.filter(u => u.zhou);
  return true;
}
// 迁过都的国：这一年用哪一座都城。哪一段都不在的年份（出处没有写都城在哪里），图上不画方框。换了返回 true
function settle() {
  let changed = false;
  for (const [y, unit, words] of era?.unitBy || []) if (y <= year || y === era.unitBy[0][0]) { era.unit = unit; if (words) era.rank = { ...era.rank, words }; }   // 隋 607 年改州为郡，唐 742—757 年又改过一次
  for (const u of era?.units || []) if (u.moves) { const m = u.moves.find(m => m.y[0] <= year && year <= m.y[1]) || null;
    if (m === u.move) continue;
    changed = true; u.move = m; const s = m || u.moves.find(m => !m.main) || u.moves[0];
    u.seat = s.seat; u.now = s.now; u.pts = m ? m.pts : []; u.main = m?.main; }
  // 名字和存废跟着年份走的（北宋的府州）：names 是 [从哪年起，名字，原文写法]，open 是 [从哪年起，到哪年]
  for (const u of era?.units || []) {
    const n = u.names && (u.names.filter(n => n[0] <= year).at(-1) || u.names[0]), shut = !!u.open && !u.open.some(([a, b]) => a <= year && year <= b);
    if (n && u.name !== n[1]) { changed = true; if (u.seat.name === u.name) u.seat = { ...u.seat, name: n[1], trad: n[2] }; [, u.name, u.trad] = n; }
    if (shut !== !!u.shut) { changed = true; u.shut = shut; }
  }
  return changed;
}
function setEra(id) {
  era = id ? prepare(id) : null;
  ({ units, groups, realm } = era || { units: [], groups: [], realm: null });
  snapNow = null; useSnap(); settle();
  tale = false; if (era?.relics) units = era.units.filter(u => !u.tale);
  picked = zhou = noted = evented = citied = ''; matches = null; $('q').value = ''; $('found').textContent = '';
  caption();
}
// 远古：考古和传说换着看
function setTale(on) { tale = on; units = era.units.filter(u => !!u.tale === on); caption(); mark(year); }
// 随时期、简繁和按钮状态变的几处文字
const striped = () => !!(realm && era?.snaps && seen().states.some(s => !heirOf(s.name, year)));   // 这一年图上有没有斜线
let everyPower = false;   // 图例里的各家：全部列出，还是只列前几家
$('keyWho').addEventListener('click', e => { if (e.target.id === 'powers') { everyPower = !everyPower; caption(); $('powers')?.focus(); } });
function caption() {
  write('intro', era ? era.intro : '这一段还没有资料');
  write('keyRealm', era?.relics ? tale ? '图上的点是古人说的五帝都城，只是传说' : '颜色是各考古文化的大概范围，照出处写的分布地方圈的，不是国界；同一种颜色的人用同一类东西' : snapNow?.inner ? '整个疆域据现代图集。走近看到的各镇颜色是大概范围：把每一处算给最容易走到的、查到今地的州（翻山、过大河算难走），同一镇的并成一片；界线是推的，所以不画' : era?.extent ? '各王的颜色是大概范围：照今人名单里各王所领的秦郡拼的，郡界是推的，所以不画界线' : realm?.rough ? '那片颜色是大概的势力范围，据现代图集；史书没有写明疆界，所以不画界线' : realm ? `疆域是大致位置，据现代图集；四周族名是大致方位${era?.islets ? '。范围不清楚的小国不涂颜色，只标都城、写国名' + (realm.kinds['推'] ? '；虚线是推出来的界线' : '') : era?.id === 'qin' ? '。史书没有写郡界，各郡的范围是推的：每一处算给最容易走到的郡治（翻山、过大河算难走），画成虚线' : realm.parts ? '。各国里面的深浅和虚线是州：史书没有写州界，是照各郡的位置和山川推的大概范围' : ''}` : era ? '史书没有写明疆界，所以没有画疆域' : '');
  $('keyDots').hidden = !era;
  if (era) { const w = era.rank?.words || {}; write('keyDots', [!era.caps && !era.capWord && w[1] && `<span><i class="k1"></i>${w[1]}</span>`, !era.caps && !(era.capZhou && era.groups.length === 1) && `<span><i></i>${w[2] || (tale ? '传说的都城' : era.unit)}</span>`, (!era.caps || era.sub) && w[3] && `<span><i class="k3"></i>${w[3]}</span>`, era.caps && era.chief && `<span class="cap">${capIcon}${era.chiefWord}</span>`, era.capWord && `<span class="cap">${era.chief || !era.capZhou ? capIcon : capIcon.replace('class="capi"', 'class="capi lesser"')}${era.capWord}</span>`, era.posts && '<span><svg viewBox="-8 -8 16 16" width="13" height="13" aria-hidden="true"><path class="postm" d="M0-6L6 0L0 6L-6 0z"/></svg> 都护府（641 年以后跟着年份换）</span>', (era.caps || era.tint) && `<span class="cap">${(realm ? seen().states.filter(s => s.color).slice(0, 3) : []).map(s => capIconOf(s.color)).join('') || capIconOf('', 'lesser')}${era.chief ? '别国' : '各国'}的都城，颜色随国</span>`, era.caps && era.islets && `<span class="cap">${capIconOf('', 'lesser')}深色方框、只有国名：范围不详</span>`, era.units.some(isYi) && '<span><i class="yi"></i>位置有几种说法，点开看</span>', (era.capital || !era.caps && !era.tint && !era.capWord && era.units.some(u => u.cap)) && '<span class="cap"><svg class="capk" viewBox="-9 -9 18 18" width="13" height="13" aria-hidden="true"><path d="M-7-7H7V7H-7Z" fill="#fff"/><path class="capm" d="' + CAP + '"/></svg>都城</span>', typeof MORE !== 'undefined' && MORE.fates.rows.some(f => f.era === era.id && f.kind) && '<span><i class="k0"></i>淡的：这一年不是都城</span>', striped() && '<span><i class="khatch"></i>斜线：这一年归谁没有查到</span>', evented && '<span class="cap"><i class="kev"></i>大事</span>'].filter(Boolean).join('')); }
  // 这一年图上的各家，一家一个颜色；太多时先写地盘大的
  { const all = powersNow(), top = everyPower || all.length < 10 ? all : all.slice(0, 8); $('keyWho').hidden = !all.length;
    write('keyWho', all.length ? `<b>这一年各家</b>${top.map(([n, c, id]) => id ? `<a href="#${id}"><i style="background:${c}"></i>${n}</a>` : `<span><i style="background:${c}"></i>${n}</span>`).join('')}${all.length > 9 ? `<button type="button" id="powers" aria-expanded="${everyPower}">${everyPower ? '收起' : `等 ${all.length} 家`}</button>` : ''}` : ''); }
  for (const a of ['aria-label', 'title']) $('fold').setAttribute(a, say(document.body.classList.contains('folded') ? '展开资料栏' : '收起资料栏'));
  $('who').textContent = say($('yearbox').hidden ? '查看详情' : '收起详情');
  $('fullText').textContent = say(wide ? '退出全屏' : '全屏');
  document.title = say(`千秋舆图 · ${era ? era.name : periodOf(year).name}`);
}
