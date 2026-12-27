/* ---------- 搜索 ---------- */
// 简体繁体都能查：先都化成简体再比
const toPlain = new Map([...toHant].map(([a, b]) => [b, a])), plainOf = s => [...s].map(c => toSimple.get(c) || toPlain.get(c) || c).join('');
let found = [];   // 搜到的大事
const words0 = u => [u.name, u.king, u.zhou, u.trad, simple(u.trad), u.seat.name, u.seat.trad, u.now.say, u.find, ...u.now.spots.map(s => s.place)].join(' ');
$('q').addEventListener('input', () => {
  const typedWords = $('q').value.trim().split(/\s+/).filter(Boolean).map(w => w.length > 2 ? w.replace(/[市省县縣]$/, '') : w).map(plainOf);
  matches = typedWords.length ? new Set(units.filter(u => typedWords.every(w => plainOf(words0(u)).includes(w))).map(u => u.id)) : null;
  found = matches && era ? eventsOf(era.id).filter(e => typedWords.every(w => plainOf(e.name + e.what).includes(w))) : [];
  write('found', !matches ? '' : !era ? '这一段还没有资料，先在时间轴上换到有资料的时期。' : matches.size || found.length ? [matches.size && `找到 ${matches.size} 个${era.unit}`, found.length && `${matches.size ? '' : '找到 '}${found.length} 件大事`].filter(Boolean).join('、')
    : `${era.name}没有找到“${$('q').value.trim()}”。这里只收了${era.unit}${era.unit === seatWord() ? '' : `和它们的${seatWord()}`}${era.city ? '，没有收下面的县' : ''}。`);
  if (zhou || noted || evented) clearPick(); else { showPanel(); draw(); }
  if (!matches) $('found').textContent = '';
});

addEventListener('hashchange', () => { const was = periodOf(year); Promise.resolve(pick()).then(() => { if (periodOf(year) !== was || $('tell').textContent.indexOf(periodOf(year).name) !== 0) mark(year); }); });   // 同一年换了朝代（两朝起止年重叠）：时间轴那行字跟着换
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
  if (!$('evtip').hidden) hideTip();
  else if (!$('yearbox').hidden) { openYear(false); $('who').focus(); }
  else if (document.activeElement === $('q') && $('q').value) return;   // 搜索框自己会清空
  else if (letGo()) return;
  else if (wide && !document.fullscreenElement) full(false);
});
// 页面上写死的字：记住简体原文，切换时重写
const fixed = [];
{
  const skip = '#view, #tell, #found, #intro, #keyRealm, #keyDots, #who, #svg, #fold, #full, #zi, script';
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const n = walk.currentNode, raw = n.data; if (raw.trim() && !n.parentElement.closest(skip)) fixed.push(() => { n.data = say(raw); }); }
  for (const a of ['aria-label', 'placeholder', 'title']) for (const el of document.querySelectorAll(`[${a}]`)) { const raw = el.getAttribute(a); if (!el.parentElement.closest('#svg')) fixed.push(() => el.setAttribute(a, say(raw))); }
}
function language() {
  document.documentElement.lang = hant ? 'zh-Hant' : 'zh-Hans';
  $('zi').dataset.on = hant ? '繁' : '简';
  for (const f of fixed) f();
}
// 文言的对照表：规矩一份，每个做好的时期一份（index.html 里的 WENYAN_ERAS），打开文言才载入
const wenFiles = {};
function wenLoad() {
  for (const f of ['rules', ...(era && WENYAN_ERAS.includes(era.id) ? [era.id] : [])]) if (!wenFiles[f]) {
    wenFiles[f] = true; const s = document.createElement('script'); s.src = `data/text/wenyan/${f}.js`; s.async = false; s.onload = () => wen && showPanel(); document.head.append(s);
  }
}
const wenNote = () => `<p class="note plain wen">${era && WENYAN_ERAS.includes(era.id) ? '文言是 AI 写的，还没有请懂文言的人看过。只换了本站自己写的话，古书引文没有动；还没有译的句子仍是白话。' : '这个时期还没有文言，先显示白话。'}</p>`;
$('wen').dataset.on = wen ? '文言' : '白话';
$('wen').onclick = () => {
  wen = !wen;
  try { localStorage.setItem('wen', wen ? '文言' : '白话'); } catch { /* 存不了就算了 */ }
  $('wen').dataset.on = wen ? '文言' : '白话'; showPanel();
};
$('zi').onclick = () => {
  hant = !hant;
  try { localStorage.setItem('zi', hant ? '繁' : '简'); } catch { /* 存不了就算了 */ }
  language(); caption(); mark(year); showPanel(); draw();
};
