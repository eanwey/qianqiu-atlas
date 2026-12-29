// 网站本身的东西：介绍、全站搜索、时间播放。接在 src/ 里别的脚本后面，用它们的 ERAS、setYear、say 等；地图和资料栏在那些脚本里
{
  const about = $('about'), q = $('q');
  const open = () => { if (!about.open) about.showModal(); };
  const search = () => { about.close(); fold(false); q.focus(); };
  for (const b of document.querySelectorAll('[data-about]')) b.onclick = open;
  for (const b of document.querySelectorAll('[data-search]')) b.onclick = search;
  for (const b of about.querySelectorAll('[data-shut]')) b.onclick = () => about.close();
  about.addEventListener('click', e => { if (e.target === about) about.close(); });   // 点旁边就收起；里面的字都在 .in 里
  // 反馈：不收集任何东西，只把写的字和正在看的地方填进 GitHub 的新问题页，由访客自己提交
  {
    const box = $('fb'), text = $('fbText'), sel = () => (units.find(u => u.id === picked) || groups.find(g => g.id === zhou) || eventNow() || {}).name || noted || citied.replace('~', '');
    const where = () => [era?.name || periodOf(year).name, said(year), sel()].filter(Boolean).join('，');
    const whole = () => `${text.value.trim()}\n\n正在看：${where()}`;
    const fill = () => { $('fbGo').href = 'https://github.com/eanwey/qianqiu-atlas/issues/new?' + new URLSearchParams({ title: '反馈：' + where(), body: whole().slice(0, 5000) }); };
    $('fbOpen').onclick = () => { $('fbWhere').textContent = say(where()); $('fbCopy').textContent = say('复制文字'); fill(); box.showModal(); text.focus(); };
    text.oninput = fill;
    $('fbCopy').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(whole()); } catch { const t = text.value; text.value = whole(); text.select(); ok = document.execCommand('copy'); text.value = t; } $('fbCopy').textContent = say(ok ? '已复制' : '复制不了，请自己选中文字复制'); };
    box.querySelector('[data-shut]').onclick = () => box.close();
    box.addEventListener('click', e => { if (e.target === box) box.close(); });
  }
  // 第一次来先介绍网站；带着地点的网址直接看那个地点
  let seen = false;
  try { seen = localStorage.getItem('seen') === '1'; localStorage.setItem('seen', '1'); } catch { /* 存不了就每次都介绍 */ }
  if (!seen && !location.hash) open();
  addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || about.open || e.target.closest?.('input, select, textarea')) return;
    e.preventDefault(); search();
  });

  /* ---------- 别的时期里也找：地名、国家、大事、君主、年号、今城市、山河 ---------- */
  const eraAt = y => PERIODS.findLast(p => p.from <= y);
  let index = null, sized = 0;
  // 一条：name 名字，all 可以搜的全部文字，to 网址；君主和年号没有自己的一页，记年份 y
  function build() {
    const size = Object.keys(ERAS).length + (loaded ? 100 : 0);
    if (index && size === sized) return index;
    sized = size; index = [];
    const add = (era, name, sub, to, more = '', y) => index.push({ era, name, sub, to, y, key: plainOf(name), all: plainOf(`${name} ${more}`) });
    for (const p of SLOTS) if (p.era) add('', p.name, `时期，${said(p.from)}到${said(endOf(p))}`, p.era, `${p.name}朝 ${p.name}代`);
    for (const [id, e] of Object.entries(ERAS)) {
      for (const g of new Map([...e.groups, ...(e.snaps || []).flatMap(s => s.groups || [])].map(g => [g.id, g])).values()) if (!g.du) add(id, g.name, `${e.name}`, g.id);
      for (const u of e.units) add(id, u.king ? `${u.name} ${u.king}` : u.name, `${e.name}，${u.now.say}`, u.id, words0(u));
      for (const n of e.notes || []) add(id, n.names[0], `${e.name}，介绍`, `${id}~${n.names[0]}`, n.names.join(' '));
      if (typeof HOLDS !== 'undefined') for (const h of HOLDS[id] || []) if (h.who && !e.units.some(u => u.name === h.who) && !e.notes?.some(n => n.names.includes(h.who))) add(id, h.who, h.y ? `${e.name}，考古文化，${h.where}` : `${e.name}，占过一块地方`, `${id}~${h.who}`, h.say);
    }
    if (typeof EVENTS !== 'undefined') for (const e of EVENTS.rows) add(e.era, e.name, `大事，${years(e)}`, e.id, e.what);
    if (typeof REGIMES !== 'undefined') for (const r of [...REGIMES, ...MORE.reigns]) for (const [list, word] of [[r.rulers, '君主'], [r.eras, '年号']]) for (const x of list) if (eraAt(x[1])?.era) add('', word === '君主' ? titled(r.name, x[0]) : x[0], `${r.name}${word}，${span(x)}`, '', `${r.name} ${x[0]}`, x[1]);
    for (const c of CITIES) add('', c[0], '今天的城市，各时期是什么', 'city-' + c[0]);
    for (const [names, word] of [[Object.keys(RIVER_NAMES), '河流'], [lakeNames.map(l => l[0]), '湖泊'], [RELIEF.map(r => r[0]), '山川地形']]) for (const n of names) if (n) add('', n, word, 'nat-' + n);
    return index;
  }
  const MOST = 30;
  function look() {
    const typed = plainOf(q.value.trim()).split(/\s+/).filter(Boolean);
    if (!typed.length) { $('else').innerHTML = ''; return; }
    const first = typed[0], rank = x => x.key === first ? 0 : x.key.startsWith(first) ? 1 : x.key.includes(first) ? 2 : 3;
    // 现在这个时期的地方和大事，上面已经列了
    const mine = id => matches?.has(id) || found.some(e => e.id === id);
    const hits = build().filter(x => typed.every(w => x.all.includes(w)) && !mine(x.to)).map(x => [rank(x), x]).sort((a, b) => a[0] - b[0]);
    if (hits.length && !matches?.size && !found.length) $('found').textContent = '';   // 这个时期没有、别处有：不先说“没有找到”
    const missing = Object.keys(HEAVY).filter(id => !ERAS[id]);
    write('else', `<h3>全站${hits.length ? `找到 ${hits.length} 条` : '没有找到'}</h3>${hits.length ? `<ul class="rows">${hits.slice(0, MOST).map(([, x]) => `<li><a href="#${x.to || 'y' + x.y}"${x.to ? '' : ` data-y="${x.y}"`}><i></i><b>${esc(x.name)}</b><span>${esc(x.sub)}</span></a></li>`).join('')}</ul>` : ''}
      ${hits.length > MOST ? `<p class="note">只列了前 ${MOST} 条，多写几个字会更准，例如“洛阳 唐”。</p>` : ''}${missing.length || !loaded ? '<p class="note">还有资料正在载入，到了会补上。</p>' : ''}`);
    if (loaded) for (const id of missing) fetchEra(id, () => { showPanel(); look(); });
    else setTimeout(look, 400);
  }
  q.addEventListener('input', look);   // src/search.js 先找现在这个时期，这里再找全站
  $('zi').addEventListener('click', look);
  $('else').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    q.value = ''; matches = null; $('found').textContent = '';
    if (a.dataset.y) { e.preventDefault(); clearPick(); setYear(+a.dataset.y); openYear(true); }   // 君主和年号：换到那一年，打开年份卡
    else if (decodeURIComponent(a.hash) === decodeURIComponent(location.hash)) pick();
  });

  /* ---------- 播放：年份自己往后走 ---------- */
  const run = $('run'), pace = $('pace'), END = PERIODS.findLast(p => p.era).to;
  let timer = 0;
  const shown = () => {
    run.setAttribute('aria-pressed', !!timer);
    for (const a of ['aria-label', 'title']) run.setAttribute(a, say(timer ? '暂停' : '播放：年份自己往后走'));
    $('runIcon').setAttribute('d', timer ? 'M4 2.5h3v11H4zM9 2.5h3v11H9z' : 'M4 2.5l9 5.5-9 5.5z');
  };
  const stop = () => { clearTimeout(timer); timer = 0; shown(); };
  // 点网站名：回到刚打开时的样子（默认的时期和年份，什么都没选）
  for (const a of document.querySelectorAll('[data-home]')) a.onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); stop(); $('q').value = ''; matches = null; $('found').textContent = ''; history.pushState(null, '', location.pathname + location.search); fold(false); if (era?.id === 'sanguo') mark(ERAS.sanguo.at); viewBefore = null; pick(); };
  function tick() {   // 远古五千年里变化少，走快 20 倍
    const n = +pace.value, wait = Math.max(100, 1000 / n);   // 一秒最多换 10 次，再快就一次跨几年
    const p = periodOf(year);
    if (!document.hidden && (!p.era || era?.id === p.era)) {   // 切到别的标签页，或这个时期还在载入：等着
      setYear(Math.min(END, step(year, Math.round(n * wait / 1000 * (p.era === 'yuangu' ? 20 : 1)))));
      if (year >= END) return stop();
    }
    timer = setTimeout(tick, wait);
  }
  const play = () => { about.close(); if (year >= END) setYear(FIRST); timer = setTimeout(tick, 300); shown(); };
  run.onclick = () => timer ? stop() : play();
  $('fromStart').onclick = () => { stop(); if (location.hash) clearPick(); setYear(FIRST); play(); };
  // 自己动了时间轴，或点开了什么，就停下来
  $('time').addEventListener('pointerdown', e => { if (timer && !e.target.closest('#run, #pace')) stop(); }, true);
  $('time').addEventListener('keydown', e => { if (timer && !e.target.closest('#run, #pace')) stop(); }, true);
  addEventListener('hashchange', () => { if (timer) stop(); });
  $('zi').addEventListener('click', shown);
  shown();
}
