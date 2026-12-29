/* ---------- 这一年谁在位、用什么年号 ---------- */
// 名单在 data/shared/nianhao.js：每个政权的君主和年号各一行，起止是公历年。同一年里换了人、换了年号的，几个都列出来
const DIGIT = '零一二三四五六七八九';
const nth = n => n === 1 ? '元' : (n > 19 ? DIGIT[Math.floor(n / 10)] : '') + (n > 9 ? '十' : '') + (n % 10 ? DIGIT[n % 10] : '');
let FIRST_ERA_YEAR;   // 最早的年号是哪一年，名单载入以后才知道
// 一行里只写得下三个，主要朝代排在前面
const MAIN = '商 周 秦 西汉 新朝 更始 东汉 曹魏 蜀汉 孙吴 西晋 东晋 宋 齐 梁 陈 北魏 东魏 西魏 北齐 北周 隋朝 唐朝 武周 后梁 后唐 后晋 后汉 后周 北宋 南宋 辽朝 西夏 金朝 元朝 明朝 清朝'.split(' ');
// 只写名字的君主补上身份（data/shared/more.js 的 titles）；名单原文不动
const titled = (r, n) => { const T = typeof MORE === 'undefined' ? null : MORE.titles; return T?.one[`${r}/${n}`] || (T?.by[r] && !/[王帝]/.test(n) ? T.by[r] + n : n); };
function reigning(y) {
  const out = [];
  // 楚汉之际名单里没有：项羽照《史记》补；其余的王只在分封那一年，取楚汉图上各国的王
  const more = typeof MORE === 'undefined' ? [] : [...MORE.reigns, ...(y === ERAS.chuhan?.at ? ERAS.chuhan.units.filter(u => !['西楚', '汉'].includes(u.name)).map(u => ({ name: u.name, src: u.src, rulers: [[u.king, y, y, u.text]], eras: [] })) : [])];
  for (const r of [...REGIMES, ...more]) {
    const pick = list => list.filter(x => x[1] <= y && y <= x[2]).map(x => ({ x, src: r.src, all: list })), rulers = pick(r.rulers), eras = pick(r.eras);
    if (!rulers.length && !eras.length) continue;
    if (gone(r.name, y)?.word === '还没有') continue;   // 名单把称王以前的年份也算进去（例如 923 年以前的后唐）：图上还没有的国不列
    const last = out[out.length - 1];
    // 西汉的君主出自两份名单（武帝以前、以后），并成一段
    if (last?.name === r.name) { last.rulers.push(...rulers); last.eras.push(...eras); } else out.push({ name: r.name, rulers, eras, late: more.indexOf(r) > 0 });
  }
  // 秦统一以前的宋、齐、陈和后世的朝代同名，另排：先周王，再大国
  const order = y > -221 ? MAIN : '商 周 秦 齐 晋 楚 秦国 魏 赵 韩 燕'.split(' '), rank = r => r.late ? 100 : order.includes(r.name) ? order.indexOf(r.name) : 99;   // late：楚汉之际项羽封的王，排在最后
  return out.sort((a, b) => rank(a) - rank(b));
}
// 第几年从起用那年数起；中间改过元又改回来的（东汉中平、西晋永安），接着前一段数
const eraYear = (e, y, f = s => s) => `${f(e.x[0])}${nth(y - Math.min(...e.all.filter(o => o[0] === e.x[0] && o[1] <= e.x[1] && o[2] >= e.x[1] - 1).map(o => o[1])) + 1)}年`;
const span = x => x[1] === x[2] ? `${brief(x[1])} 年` : `${brief(x[1])}—${brief(x[2])} 年`;
// 出处把这一年的年号列在谁名下（那位君主的在位年份出处另写，接不上）
const under = r => [...new Set(r.eras.map(e => e.x[5]).filter(Boolean))].join('、');
const yearNote = y => typeof MORE === 'undefined' ? null : MORE.years.find(n => n.y === y);
// 政权名字的底色：用它在图上的颜色，一眼对得上
const ON_MAP = { 西汉: '汉', 曹魏: '魏', 蜀汉: '蜀', 孙吴: '吴', 新朝: '新', 武周: '唐', 前赵: '汉赵', 刘宋: '宋', 南齐: '齐' };
const tagTint = name => { const n = [name, name.replace(/朝$/, ''), ON_MAP[name]], c = powersNow().find(p => n.includes(p[0]))?.[1] || (era?.one && (n.includes(era.one.name) || n.includes(oneName())) ? oneColor() : ''); return c ? ` style="background:${shade(c)}"` : ''; };
// 民国没有君主，也没有年号，用“民国某年”纪年
const mingYear = y => era?.id === 'minguo' && y >= 1912 ? `民国${nth(y - 1911)}年` : '';
function reignLine(y) {
  if (mingYear(y)) return `<b${tagTint('中华民国')}>中华民国</b> ${mingYear(y)}`;
  const all = reigning(y);
  if (!all.length && yearNote(y)) return yearNote(y).short;
  if (periodOf(y).name === '远古') return '这时还没有文字，没有君主和年号的记载';
  if (!all.length) return periodOf(y).name === '夏' ? '<b>夏</b> 出处只列了君主的先后，没有各人在位的年份' : '出处没有列这一年的君主和年号';
  // 一行里最多写三个政权，其余的点开看
  return all.slice(0, 3).map(r => `<button type="button" title="看这一年的君主、年号和出处"><b${tagTint(r.name)}>${r.name}</b> ${r.rulers.map(k => titled(r.name, k.x[0])).join('、') || (under(r) ? `${under(r)}（年号列在他名下）` : '出处没有列君主')}${r.eras.length ? ' · ' + [...new Set(r.eras.map(e => eraYear(e, y)))].join('、') : ''}</button>`).join('　') + (y < FIRST_ERA_YEAR ? '　这时还没有年号' : '') + (all.length > 3 ? `　另有 ${all.length - 3} 个政权` : '');
}
// 旗帜和用本国文字写的国号（data/shared/emblems.js）：点开这一年才载入图
const emblemsOf = (name, y) => typeof EMBLEMS === 'undefined' ? [] : EMBLEMS.rows.filter(e => e[0] === name && (e[6] === undefined || (e[6] <= y && y <= e[7])));
const emblems = (name, y) => emblemsOf(name, y).map(([, file, rev, say, src, quote]) => `<figure class="face emblem"><img src="media/emblems/${file}" alt="" loading="lazy"><figcaption>${say}。${rev ? `<a href="https://commons.wikimedia.org/w/index.php?oldid=${rev}" target="_blank" rel="noopener noreferrer">图片出处</a>` : '图是本站照出处里的字，用电脑上的蒙古文字体排的'}${evidence('', [[src, quote]])}</figcaption></figure>`).join('');
// 君主的画像（data/shared/portraits.js）：点开这一年才载入图
const faces = () => typeof PORTRAITS === 'undefined' ? {} : PORTRAITS.of;
const face = name => { const p = faces()[name]; return p ? `<figure class="face"><img src="media/portraits/${p[0]}" alt="${name}的画像" width="96" loading="lazy"><figcaption>《古帝王图》里题作“${p[2].split('……')[1]}”的一段。<a href="https://commons.wikimedia.org/w/index.php?oldid=${p[1]}" target="_blank" rel="noopener noreferrer">图片出处</a>（公有领域）</figcaption></figure>` : ''; };
// 两汉的年号对过本纪（data/shared/benji.js）：对的结果写在年号下面，引文归到“出处原文”
const benji = (r, e) => typeof BENJI === 'undefined' ? null : BENJI.find(b => b[0] === r.name && b[1] === e.x[0] && b[2] === e.x[1]);
// 各朝的年号对的是哪部史书的哪几卷
const BENJI_BOOK = { 西汉: '《汉书》的本纪', 东汉: '《后汉书》的本纪', 曹魏: '《三国志·魏书》的帝纪', 蜀汉: '《三国志·蜀书》的先主传、后主传', 孙吴: '《三国志·吴书》的吴主传、三嗣主传', 西晋: '《晋书》的帝纪', 东晋: '《晋书》的帝纪', 隋朝: '《隋书》的帝纪' };
const benjiSay = b => { const book = BENJI_BOOK[b[0]], alias = b[6] ? `名单写作“${b[1]}”，史书只写“${b[6]}”；` : '';
  return b[3] === '相符' ? `${alias}对过${book}：那里这个年号数到${nth(b[4])}年，和名单的起止年相符` : b[3] === '名字' ? `${book}里有这个年号，没有单独记年，只对了名字` : `${book}里没有找到这个年号，没有对`; };
function yearBox(y) {
  const all = reigning(y), xia = periodOf(y).name === '夏', link = k => `<a href="${SOURCES[k].site}${SOURCES[k].rev}" target="_blank" rel="noopener">${SOURCES[k].title}</a>`;
  return `<header><h2>${said(y)}</h2><button class="x" id="shut" aria-label="关闭" title="关闭（Esc）"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></header><div class="scroll" tabindex="-1">
  ${(l => l.length ? `<h3>这一年的大事</h3>${eventRows(l)}` : '')(era ? eventsOf(era.id).filter(e => e.y[0] <= y && y <= e.y[1]) : [])}
  <div class="regs${all.length > 1 ? ' two' : ''}">${all.map(r => { const c = tagTint(r.name).match(/background:(.*)"/)?.[1], who = r.rulers.map(k => k.x[0]).filter(n => faces()[n]);
    return `<section${c ? ` style="--c:${c}"` : ''}><h4>${named(r.name)}</h4>
    ${who.map(n => `<img class="mug" src="media/portraits/${faces()[n][0]}" alt="${n}的画像" title="${n}的画像" loading="lazy">`).join('')}
    <p>${r.rulers.map(k => `<strong>${named(titled(r.name, k.x[0]))}</strong><small>${k.x[4] ? '约 ' : ''}${span(k.x)}在位</small>`).join('') || (under(r) ? `<strong>${under(r)}</strong><small>出处把这一年的年号列在他名下，可是写他在位的年份不包括这一年，照原样列出</small>` : '<small>出处没有列这一年的君主</small>')}</p>
    ${y < FIRST_ERA_YEAR ? '' : `<p>${r.eras.map(e => `<strong>${eraYear(e, y, named)}</strong><small>${e.x[4]}</small>`).join('') || '<small>出处没有列这一年的年号</small>'}</p>`}
    ${emblemsOf(r.name, y).map(([, file]) => `<img class="glyph" src="media/emblems/${file}" alt="${r.name}用本国文字写的国号或旗帜" loading="lazy">`).join('')}</section>`; }).join('')}</div>
  ${xia ? `<h3>夏</h3><p class="why">出处只列了 17 位君主的先后：${XIA_KINGS.names.join('、')}。没有各人在位的公历年份，不能说这一年是谁。</p>${evidence('', [[XIA_KINGS.src, XIA_KINGS.ev]])}` : ''}
  ${periodOf(y).name === '远古' ? '<p class="why">这时还没有文字，没有君主和年号的记载。五帝的传说没有可靠的年份，不能对到哪一年。</p>' : mingYear(y) ? `<p><strong>${mingYear(y)}</strong></p><p class="why">民国用“民国某年”纪年，1912 年是元年，没有君主。</p>${evidence('', [['w95943540', '中華民國政府於民國38年（1949年）底遷臺後']])}` : !all.length && !xia ? yearNote(y) ? `<p class="why">${yearNote(y).say}${badge(yearNote(y).grade)}</p>${evidence('', yearNote(y).ev)}` : '<p class="why">两份名单都没有列这一年的君主和年号。</p>' : ''}
  ${y < FIRST_ERA_YEAR && periodOf(y).name !== '远古' ? `<p class="why">这时还没有年号，只数某王某年。${badge('有载')}</p>${evidence('', [[FIRST_ERA.src, FIRST_ERA.ev]])}` : ''}
  ${lostAt(y).length && era.id === periodOf(y).era ? `<h3>${lostAt(y).some(x => fate(x[0]).kind) ? '这一年的都城' : '这一年的各国'}</h3>${lostAt(y).map(([n, g]) => `<p class="why"><b>${named(n)}</b> ${g.word}：${g.say}。${g.why || ''}${g.grade ? badge(g.grade) : ''}</p>${evidence('', g.ev)}`).join('')}<p class="note">${MORE.fates.say}</p>` : ''}
  <details><summary>说明</summary>
  ${all.flatMap(r => r.eras.filter(e => benji(r, e)).map(e => `<p class="note">${r.name}，${e.x[0]}：${benjiSay(benji(r, e))}。</p>`)).join('')}
  ${all.map(r => r.rulers.map(k => face(k.x[0])).join('') + emblems(r.name, y)).join('')}
  ${all.some(r => r.eras.length) ? `<p class="why">年号后面的“几年”是本站照公历年数的：起用的那一年算元年。${badge('推定')}年底年初改元的，和史书会差一年；一年里换年号的，几个都列出，后面是出处写的起讫月份。</p>` : ''}
  ${all.some(r => r.rulers.some(k => faces()[k.x[0]])) ? `<p class="why">${PORTRAITS.say}${badge(PORTRAITS.grade)}${PORTRAITS.copy}其余君主的画像还没有收。</p>${evidence('', PORTRAITS.ev)}` : ''}
  ${all.some(r => emblemsOf(r.name, y).some(e => e[6])) ? `<p class="why">${EMBLEMS.flag.say}${badge(EMBLEMS.flag.grade)}</p>${evidence('', EMBLEMS.flag.ev)}` : ''}
  ${all.some(r => r.name === '西楚') ? `<p class="why">${MORE.chuhan.say}${badge(MORE.chuhan.grade)}</p>${evidence('', MORE.chuhan.ev)}` : ''}
  ${all.some(r => r.rulers.some(k => titled(r.name, k.x[0]) !== k.x[0])) ? `<p class="why">${MORE.titles.say}${badge(MORE.titles.grade)}</p>${evidence('', MORE.titles.ev)}` : ''}
  ${all.some(r => r.rulers.some(k => k.x[4])) ? '<p class="why">出处在这些年份前写着“约”，不是确数，这里照出处写。</p>' : ''}
  <p class="note">君主和年号照抄 ${link('wNianhao')}和${link('wJunzhu')}的固定版本，一行对一行。只收了各政权自己的年号表：各朝境内其他势力的年号、起讫写着“？”的年号都没有收。汉武帝以前只有商、周、称王以后的战国七国、秦和西汉。春秋图上的诸侯国照抄 ${link('wZhuhou')}的固定版本，只收在位到前 770 年以后、起止年都写明的君主；一格里写了两种年份的，取前一种，另一种留在引文里。楚武王以前的楚君没有收。两汉、三国、两晋、隋的 153 个年号对过《汉书》《后汉书》《三国志》《晋书》《隋书》的纪传：136 个名字和年数都相符，12 个只对了名字，5 个没有找到；南北朝、唐和以后各朝的年号，以及各朝君主的在位年份，还没有对。名字上的拼音照今天辞书的通行读法，由脚本的词典给出，没有逐个引出处；读法没有把握的 9 个名字和带括号的名字没有注音。</p>
  </details>
  ${all.length ? `<details><summary>出处原文</summary>${all.map(r => evidence(r.name, [...r.rulers, ...r.eras].flatMap(k => [[k.src, k.x[3]], ...(k.x[6] ? [[k.src, k.x[6]]] : []), ...(r.eras.includes(k) && benji(r, k) ? benji(r, k)[5] : [])]))).join('')}</details>` : ''}</div>`;
}
function showYear() {
  if (!loaded || typeof REGIMES === 'undefined') return;   // 年号名单还没到
  write('reign', reignLine(year));
  if ($('yearbox').hidden) return;
  write('yearbox', yearBox(year));
  $('shut').onclick = () => openYear(false);
}
function openYear(yes) {
  $('yearbox').hidden = !yes;
  $('who').setAttribute('aria-expanded', yes);
  $('who').textContent = say(yes ? '收起详情' : '查看详情');
  showYear();
}
$('who').onclick = () => openYear($('yearbox').hidden);
// 打开的东西（年份卡、曲目说明、图例的说明），点旁边就收起
document.addEventListener('pointerdown', e => {
  if (!$('yearbox').hidden && !e.target.closest('#time')) openYear(false);
  if (!$('mAbout').hidden && !e.target.closest('#music')) $('mInfo').click();
  if (!$('evtip').hidden && !e.target.closest('#evtip, #evdots')) hideTip();
  if ($('keyMore').open && !e.target.closest('.key')) $('keyMore').open = false;
}, true);
$('tell').onclick = e => { if (e.target.closest('button')) { openYear(true); $('shut')?.focus(); } };
$('reign').onclick = e => { if (e.target.closest('button')) { openYear(true); $('shut')?.focus(); } };   // 点国名或君主名也打开

// 拖动时停下来再改网址：改得太密，浏览器会拦下来
let later;
const address = to => { clearTimeout(later); later = setTimeout(() => history.replaceState(null, '', to), 250); };
// 换年份：跨到别的时期就换地图和名册
function setYear(y) {
  y = step(y, 0); mark(y); wait = null;
  const id = periodOf(y).era || null;
  if (id && !ERAS[id]) return fetchEra(id, () => setYear(y));   // 这个时期还没载入，到了再换
  if (!id) address('#y' + y);
  if ($('intro').textContent && (era?.id || null) === id) { if (!id) caption(); return; }
  const k = inside() && era?.one ? 0 : view.k;   // 原来已经在朝代里面看州郡，换过去也看州郡
  setEra(id); crossed = k; mark(y);   // 换了时期再写一遍说明：哪些国已亡要按新时期算
  if (id) address(home0());
  showPanel(); $('body').scrollTop = 0;
  if (roamed) draw(); else go(target());
}
// 点时间轴上的一个时期：总是先看整片，不管原来放大到多少（拖时间轴、按早一年晚一年时照旧不动画面，方便盯着一个地方看）
const jump = i => {
  const id = PERIODS[i].era;
  roamed = false; viewBefore = null;
  if (!ERAS[id]) { setYear(PERIODS[i].from); if (wait) wait = () => jump(i); return; }   // 没有资料的，或还没载入的：到了再来
  wait = null; setEra(id); mark(ERAS[id].at);   // 不能只换年份：280 年既在三国里也在西晋里，会留在原来的时期
  address(home0()); showPanel(); $('body').scrollTop = 0; go(target());
};
cells.forEach((c, i) => { c.onclick = e => { if (!e.detail) jump(i); }; });   // 键盘按下；鼠标和手指在下面处理
let grip = null;
$('ages').addEventListener('pointerdown', e => {
  if (e.button) return;
  grip = { x: e.clientX, moved: e.target === knob, cell: cells.indexOf(e.target.closest('button')), tap: e.pointerType === 'touch' && e.target !== knob };
  if (grip.tap) return;   // 手指划过去是滚动时间轴，点一下才换年份，拖滑块才逐年走
  $('ages').setPointerCapture(e.pointerId);
  e.preventDefault(); knob.focus({ preventScroll: true });
});
$('ages').addEventListener('pointermove', e => {
  if (grip?.tap) { if (Math.abs(e.clientX - grip.x) > 8) grip = null; return; }
  if (!grip || (!grip.moved && Math.abs(e.clientX - grip.x) < 4)) return;
  grip.moved = true; grip.to = e.clientX;
  grip.frame ||= requestAnimationFrame(() => { if (grip?.frame) dragTo(); });   // 每帧最多换一次年份
});
function dragTo() {
  grip.frame = 0;
  const y = yearAt(grip.to - $('ages').getBoundingClientRect().left + $('ages').scrollLeft);
  if (y !== year) setYear(y);
  // 手机上时间轴比屏幕宽：滑块拖到边上，时间轴跟着滚
  const box = $('ages'), r = box.getBoundingClientRect(), push = grip.to > r.right - 32 ? 6 : grip.to < r.left + 32 ? -6 : 0, was = box.scrollLeft;
  if (push) { box.scrollLeft += push; if (box.scrollLeft !== was) grip.frame = requestAnimationFrame(() => { if (grip?.frame) dragTo(); }); }
}
$('ages').addEventListener('pointerup', () => { if (grip?.frame) dragTo(); if (grip && !grip.moved) { if (grip.cell >= 0) jump(grip.cell); else { grip.to = grip.x; dragTo(); } } const tapped = grip?.tap; grip = null; if (tapped) centre(); });   // 点名字看这个朝代，点彩带到那一年
$('ages').addEventListener('pointercancel', () => { grip = null; });
knob.addEventListener('keydown', e => {
  const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key];
  if (d) setYear(step(year, d)); else if (e.key === 'Home') setYear(FIRST); else if (e.key === 'End') setYear(LAST); else return;
  e.preventDefault();
});
$('prev').onclick = () => setYear(step(year, -1));
$('next').onclick = () => setYear(step(year, 1));
// 可以写 140、前206、-206、公元前206年
function typed() {
  const s = $('year').value, m = s.replace(/[０-９]/g, c => '０１２３４５６７８９'.indexOf(c)).match(/\d+/);
  if (m) setYear(Math.min(LAST, Math.max(FIRST, (/前|[-−–]|bc/i.test(s) ? -1 : 1) * m[0])));
  $('year').value = say(said(year));
}
$('year').onfocus = () => $('year').select();
$('year').onblur = () => { $('year').value = say(said(year)); };
$('year').onkeydown = e => { if (e.key === 'Enter') { typed(); $('year').select(); } };
$('year').onchange = typed;

