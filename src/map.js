const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 名字上面注汉语拼音：一个字一格，音节在字的正上方。先转好繁体再拆开，拆开后不再转（class="old"）
const named = s => {
  if (!PINYIN[s]) return s;
  const zi = [...say(s)], yin = PINYIN[s].split(' ');
  return zi.length === yin.length ? zi.map((c, i) => `<ruby class="old">${c}<rt>${yin[i]}</rt></ruby>`).join('') : `<ruby>${s}<rt>${PINYIN[s]}</rt></ruby>`;
};
// 读音的依据：有古注的列出来，没有查实的说明没有注音
const sound = s => { const w = Object.keys(PINYIN_EV).find(w => s.includes(w)); return w ? evidence(`读音：${w} ${PINYIN_EV[w][3]}`, [PINYIN_EV[w]]) : PINYIN_UNSURE.includes(s) ? `<p class="note">“${s}”的读音还没有查到可靠的依据，没有注音。</p>` : ''; };
const badge = g => `<span class="grade ${g}">${g}</span>`;
const num = n => n.toLocaleString('zh-CN');
const pairs = [...SIMPLE], toSimple = new Map(pairs.filter((_, i) => i % 2 === 0).map((c, i) => [c, pairs[i * 2 + 1]]));
const simple = s => [...s].map(c => toSimple.get(c) || c).join('');
// 简体和繁体。资料写的是简体，繁体按 FANTI 换；古书引文（class="old"）存的就是原字，繁体下照原样显示
let hant = false;
try { hant = localStorage.getItem('zi') === '繁'; } catch { /* 有的浏览器不让网页存东西，那就每次从简体开始 */ }
const words = new Map(FANTI.words.split(' ').map(w => [w.slice(0, w.length / 2), w.slice(w.length / 2)]));
const inWords = new RegExp([...words.keys()].sort((a, b) => b.length - a.length).join('|'), 'g');
const toHant = new Map([...FANTI.chars].map((c, i, all) => [c, all[i + 1]]).filter((_, i) => i % 2 === 0));
const chars = s => [...s].map(c => toHant.get(c) || c).join('');
function say(s) {
  if (!hant) return simple(s);
  let out = '', at = 0;
  for (const m of s.matchAll(inWords)) { out += chars(s.slice(at, m.index)) + words.get(m[0]); at = m.index + m[0].length; }
  return out + chars(s.slice(at));
}
function speak(root) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const n = walk.currentNode; n.data = n.parentElement.closest('.old') ? hant ? n.data : simple(n.data) : say(n.data); }
}
const write = (id, html) => { $(id).innerHTML = html; speak($(id)); };
const isYi = u => u.now.grade === '异说';
const state = u => isYi(u) ? 'yi' : '';
// 圆点分三等：1 最要紧（王都、正在用的都城），3 是小国；依据写在各时期资料的 rank 里。这一年不在的降到 3
const capsNow = () => (era?.capital || []).filter(c => !c.on || c.on.some(([a, b]) => a <= year && year <= b));   // 记在时期上的都城，这一年的
// 这一年是不是都城。几国并立的时期（era.caps）：各国的都城都算
const capNow = u => !!(u.cap?.some(([a, b]) => a <= year && year <= b) || (era?.caps || era?.capZhou === u.zhou) && u.main && !gone(stateOf(u), year));
const rankOf = u => { if (capNow(u)) return 1; if (u.rk) return u.rk[snapNow?.at] || 3; if (gone(stateOf(u), year)) return 3; const r = era.rank; if (r) for (const k of [u.name, u.zhou]) for (const n of [1, 2, 3]) if (r[n]?.includes(k)) return n; return 2; };
// 现在看的时期：era 是 ERAS 里的一项（没有资料的朝代是 null），其余是它的郡国、州和疆域，由 setEra 换
let era = null, units = [], groups = [], realm = null, snapNow = null, shownIn = true;   // snapNow：有几张图的时期，这一年用的那一张
const zhouOf = name => groups.find(p => p.name === name);
const unitsOf = p => units.filter(u => u.zhou === p.name);
let noted = '';   // 点开的大名字
let evented = '';   // 点开的大事（data/shared/events.js）
let citied = '';   // 点开的今城市
const noteOf = name => era && ERAS[era.id].notes?.find(n => n.names.includes(name)) || (typeof AROUND !== 'undefined' && AROUND[name] && era?.around.some(a => a[0] === name) ? { names: [name], near: AROUND[name] } : null);
const noteId = name => `${era.id}~${name}`;
const ROAD = { 东: '以东', 西: '以西', 南: '以南', 北: '以北' };

/* ---------- 左侧资料 ---------- */
const evidence = (title, ev) => `<div class="ev">${title ? `<b>${title}</b>` : ''}<ul>${ev.map(([src, quote, note]) => {
  const s = SOURCES[src];
  return `<li><q${src.startsWith('w') ? '' : ' class="old"'}>${esc(quote)}</q><small>${s.by}，<a href="${s.site}${s.rev}" target="_blank" rel="noopener">${esc(s.title)}</a>${note ? '。' + note : ''}</small></li>`;
}).join('')}</ul></div>`;

const EARTH = 6371, rad = Math.PI / 180;
function km(a, b) {
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2;
  return 2 * EARTH * Math.asin(Math.sqrt(h));
}
const plotted = u => u.now.spots.filter(s => s.lon !== undefined);
function apart(u) {
  const spots = plotted(u);
  if (spots.length < 2) return '';
  const d = Math.max(...spots.flatMap(a => spots.map(b => km(a, b))));
  // 某一说的圆点紧挨着别的地方：写明它属于谁
  const close = spots.flatMap(a => units.filter(o => o !== u && o.main && km(a, o.main) < 15).map(o => `“${a.place}”这一说的圆点离${o.seat.name}的圆点只有约 ${Math.max(1, Math.round(km(a, o.main)))} 公里，图上挨在一起：它是${u.seat.name}的一种说法，不是${o.seat.name}。`));
  return `图上各说最远相距约 ${d < 10 ? Math.round(d) : Math.round(d / 10) * 10} 公里。${[...new Set(close)].join('')}`;
}

const about = () => `<details><summary>资料说明</summary>
  <p class="why"><strong>试做版，由 AI 整理，还没有人工核对。</strong>每个治所的今地都对过古书，绝大多数也对过今人的词条。引文已和维基文库、维基百科的固定版本比对过，没有对过古籍扫描本。${hant ? '古文照原书的繁体字，标点' : '古文已转成简体，标点'}为本站所加。</p>
  <p class="why">${badge('有载')} 单看所引的那句古书就能得出。${badge('推定')} 要多走一步或几步。${badge('异说')} 有两种以上带出处的说法，都列出来。</p>
  ${Object.entries(era.shared).filter(([key]) => key !== 'river' || realm).map(([, s]) => `<p class="why">${s.say}${badge(s.grade)}</p>${evidence('', s.ev)}`).join('')}
  ${era.extent ? `<p class="why">${era.extent.say}${badge(era.extent.grade)}</p>${evidence('', era.extent.ev)}<p class="why">${era.extent.left}</p><p class="why">${era.extent.unread}</p><p class="why">每个王领哪几个郡、出处怎么写，点开那个王看。</p>` : realm?.rough ? `<p class="why">史书没有画过疆界。图上那片颜色${badge('推定')}是照下面那本对照图集描的大概势力范围。图集上只有渐淡的颜色，没有边线；本站取颜色明显的地方，只画一片边缘模糊的颜色，不画界线，位置误差有几十公里。${era.around?.length ? '四周的族名照图集标的大致位置。' : ''}</p>` : realm ? `<p class="why">史书没有画过疆界。图上的疆域${realm.states.length > 1 ? era.flat ? '和国界' : realm.kinds['州'] ? '和州界' : '' : ''}${badge('推定')}是照下面那本对照图集描的大致范围，误差有十几公里${era.flat ? '' : '；郡界没有画'}。江苏和渤海西岸的线是图集画的当时的海岸，比今天靠内。${realm.states.some(s => s.name === '西域') ? '西域只画到图集的边框为止，不是到此为界。' : ''}四周的族名照图集标的大致位置。</p>` : ''}
  <p class="note">对照图集：${era.atlas}${era.extent ? '' : realm?.rough ? '那片颜色照它描绘，只作示意，图集的版权属于原作者。' : realm ? '疆域照它描绘，只作示意，图集的版权属于原作者。' : ''}治所的位置没有从图上读，只用它说明支持哪一说。圆点优先放在遗址上；查不到遗址坐标的，放在今天的市县，和古城会差几公里到几十公里。有几种说法的，平时只画${era.whole ? '列在最前的一说' : '对照图集支持的一说，图集没有表示的画列在最前的一说'}；点开后都画出来。</p>
  <p class="note">时间轴上的起止年：<a href="${SOURCES.wDynasty.site}${SOURCES.wDynasty.rev}" target="_blank" rel="noopener">${SOURCES.wDynasty.title}</a>${['wChunqiu', 'wZhanguo', 'wXichu'].map(k => `、<a href="${SOURCES[k].site}${SOURCES[k].rev}" target="_blank" rel="noopener">${SOURCES[k].title}</a>`).join('')}。夏、商、西周的年份是夏商周断代工程推算的，学界还有争论。</p>
  <p class="note">地形：<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen / AWS Terrain Tiles</a>（SRTM、GMTED2010 由美国地质调查局提供，ETOPO1 由 NOAA 提供）。卫星图：<a href="https://s2maps.eu">Sentinel-2 cloudless</a>，EOX IT Services GmbH 制作（含修改过的哥白尼哨兵数据，2016 年），按 <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> 使用；本站改了投影，调亮并压缩过，大范围的颜色照 NASA Blue Marble 调过。河流：<a href="https://www.hydrosheds.org/products/hydrorivers">HydroRIVERS v1.0</a>（Lehner 和 Grill，2013），含 HydroSHEDS 数据 © World Wildlife Fund, Inc.。湖泊、山名、城市：Natural Earth（公有领域）；云南和四川的湖 © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap 贡献者</a>（ODbL）。坐标和部分山名：维基数据（CC0）。维基文库的整理和维基百科的引文：<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans">CC BY-SA 4.0</a>。完整声明见 <a href="NOTICE.txt">NOTICE.txt</a>。</p>
</details>`;

// 今地在今天的地图上：画了圆点的每一说各一组链接，位置和圆点相同。点了才打开别的网站
const MAPS = [
  ['Google 地图', (lat, lon) => `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`],
  ['高德地图', (lat, lon, name) => `https://uri.amap.com/marker?position=${lon},${lat}&coordsys=gps&name=${encodeURIComponent(name)}`],
  ['OpenStreetMap', (lat, lon) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=11/${lat}/${lon}`],
];
const mapLinks = u => { const spots = plotted(u); return spots.length ? `<div class="maps"><b>在今天的地图上看</b>${spots.map(s => `<p>${spots.length > 1 ? `一说${s.place}：` : ''}${MAPS.map(([name, url]) => `<a href="${url(s.lat, s.lon, s.place)}" target="_blank" rel="noopener noreferrer">${name}</a>`).join(' · ')}</p>`).join('')}<p class="note">打开的位置和图上的圆点相同，是遗址或今天市县的坐标，不是古城的确切位置。</p></div>` : ''; };
const seatWord = () => era.seat || '治所';
const title = u => u.king ? `${u.name === '西楚' ? `${named('西楚')}霸王` : named(u.name) + '王'} ${named(u.king)}` : named(u.name);
const capIcon = '<svg class="capi" viewBox="-9 -9 18 18" width="14" height="14" aria-hidden="true"><path d="M-7-7H7V7H-7Z" fill="#fff"/><path class="capm" d="M-7-7H7V7H-7Z M-4.2-4.2V4.2H4.2V-4.2Z M-2-2H2V2H-2Z"/></svg>';   // 名单里都城的记号，和地图上的一样
const kindOf = (e, u) => u.cap ? `都城（${u.cap.map(([a, b]) => a === b ? yr(a) : `${yr(a)}—${yr(b)}`).join('、')} 年）` : e.unit === '州府' ? (u.name.endsWith('府') ? '府' : '州') : e.unit;   // 这一处是什么：都城、府、州，不一律叫这个时期的单位名
const rows = units => `<ul class="rows">${units.map(u => `<li><a href="#${u.id}">${u.cap ? capIcon : `<i class="${state(u)}"${era.flat && ownState(u) ? ` style="background:${colorOf(u)}"` : ''}></i>`}<b>${title(u)}</b><span>${u.tag ? u.tag + '，' : ''}${u.seat.name === u.name ? '' : `${seatWord()}${u.seat.name}，`}${u.now.say}</span></a></li>`).join('')}</ul>`;
const ownState = u => realm?.states.some(s => s.name === u.name);   // 战国、春秋的大国：疆域图上有自己的一块
const colorOf = p => (realm && realm.states.find(s => s.name === p.name)?.color) || 'var(--main)';
function listView() {
  if (!era) return `<p class="why">这一段还没有资料，地图上只有今天的山川。</p><p class="why">已经做好的时期：</p><ul class="rows zhou">${PERIODS.filter(p => p.era).map(p => `<li><a href="#${p.era}"><i></i><b>${named(p.name)}</b><span>${ERAS[p.era]?.intro || ''}</span></a></li>`).join('')}</ul>`;
  if (matches) return rows(units.filter(u => matches.has(u.id))) + (found.length ? `<h3>大事</h3>${eventRows(found)}` : '');
  const happened = eventsOf(era.id).length ? `<h3>大事</h3>${eventRows(eventsOf(era.id))}` : '';
  const dyn = ERAS[era.id].notes?.find(n => n.dyn), intro = dyn ? `<p class="lead"><a href="#${noteId(dyn.names[0])}">${dyn.title}简介：起止、都城、制度、君主</a></p>` : '';
  if (era.flat) return intro + groups.map(p => `<h3>${named(p.name)}</h3>${rows(unitsOf(p))}`).join('') + happened + about();
  // 一统的朝代远看是一片：资料栏也先说这一片（都城、大事），进去以后才列分区
  if (era.one && !inside()) return `${intro}<p class="lead">${units.filter(u => u.cap).map(u => `都城<a href="#${u.id}">${u.name}</a>（${u.cap.map(([a, b]) => `${a}—${b}`).join('、')} 年）`).join('；')}。</p><p><button id="goin" class="goin">进去看${groups[1] ? groups.length - 1 + ' 个' + (snapNow?.part || '分区') + '、' : ''}${units.length} 个${era.unit} →</button></p>${happened}${about()}`;
  return `${intro}<ul class="rows zhou">${groups.map(p => `<li><a href="#${p.id}"><i style="background:${colorOf(p)}"></i><b>${named(p.name)}</b><span>${p.count} 个${era.unit}${p.cheng ? `，${p.cheng} ${era.city}` : ''}</span></a></li>`).join('')}</ul>${happened}${about()}`;
}
// 国和州的更多情况（data/shared/more.js）：照今人词条写的几句话，引文列在后面
// 各国的存亡（MORE.fates）。一个郡国算在哪个国名下：三国是它所在的国，春秋战国就是它自己
const stateOf = u => fate(u.zhou) ? u.zhou : u.name;
const fate = name => typeof MORE === 'undefined' || !era ? null : MORE.fates.rows.find(f => f.era === era.id && f.name === name);
// y 年这个国是不是还没有、已经没了、正好一度被灭；都不是就返回 null
function gone(name, y) {
  const f = fate(name), gap = f?.gaps?.find(g => y >= g[0] && y <= g[1]);
  if (!f) return null;
  if (f.from && y < f.from[0]) return { word: f.kind ? '还没迁来' : '还没有', say: `${said(f.from[0])}${f.from[1]}`, ev: f.from[2], grade: f.from[3] };
  if (f.to && y > f.to[0]) return { word: f.kind ? '已迁走' : '已亡', say: `${said(f.to[0])}${f.to[1]}`, ev: f.to[2], grade: f.to[3] };
  return gap ? { word: '一度被灭', say: gap[2], ev: gap[3], grade: gap[4], why: gap[5] } : null;
}
const lostAt = y => era ? [...new Set([...era.units.map(stateOf), ...(ERAS[era.id].notes || []).flatMap(n => n.names)])].map(n => [n, gone(n, y)]).filter(x => x[1]) : [];
const fateView = name => { const f = fate(name); return !f ? '' : `<h3>${f.kind ? '哪些年是都城' : '存亡'}</h3>${[f.from && [`${said(f.from[0])}${f.from[1]}。`, f.from[2], f.from[3]], ...(f.gaps || []).map(g => [g[2] + '。' + (g[5] || ''), g[3], g[4]]), f.to && [`${said(f.to[0])}${f.to[1]}。`, f.to[2], f.to[3]], f.note && [f.note[0], f.note[1], f.note[2]]].filter(Boolean).map(([t, ev, g]) => `<p class="why">${t}${g ? badge(g) : ''}</p>${evidence('', ev)}`).join('')}<p class="note">${MORE.fates.say}</p>`; };
// 楚汉：这个王领哪几个秦郡，出处怎么写
const extentView = u => { const r = era.extent?.rows.find(r => r.name === u.name); return !r ? '' : `<h3>疆域</h3><p class="fact"><strong>${r.of.map(n => (q => q ? `<a href="#${q.id}">${n}</a>` : n)(ERAS.qin?.units.find(q => q.name === n)) + (r.part?.[n] ? (r.part[n] === 'west' ? '西半' : '东半') : '')).join('、')}</strong>${badge(r.grade || era.extent.grade)}</p><p class="note">郡名点开是秦代那个郡的介绍。</p>${r.note ? `<p class="why">${r.note}</p>` : ''}${evidence('', r.ev)}`; };
// 一条“更多情况”用在哪些时期：only 写明的，或者默认的两个加上 eras
const moreEras = (list, g) => g.only || [...(list === 'zhou' ? ['donghan', 'xihan'] : ['chunqiu', 'zhanguo']), ...(g.eras || [])];
const moreOf = (list, name) => typeof MORE === 'undefined' ? null : MORE[list].find(g => g.names.includes(name) && moreEras(list, g).includes(era.id)) || null;
const moreView = g => !g ? '' : `<h3>更多情况</h3>${g.facts.filter(f => f[0]).map(f => `<p class="why">${f[0]}</p>`).join('')}
  <p class="note">${MORE.say}</p><details><summary>这几句的出处</summary>${evidence('', g.facts.map(f => [g.src, f[1]]))}</details>`;
const box = (name, n) => `<div><dt>${name}</dt><dd>${n === null ? '没有记' : num(n)}</dd></div>`;
function zhouView(p) {
  const list = unitsOf(p), sum = i => list.reduce((a, u) => a + (u.n[i] || 0), 0), blank = list.filter(u => u.n[2] === null).map(u => u.name), some = sum(3) > 0;
  return `<button class="back" id="back">← ${era.top}</button>
  <h2>${named(p.name)}</h2>
  ${some ? `<dl class="nums">${box(era.unit, p.count)}${box(era.city, sum(1))}${box('人口', sum(3))}</dl>
  <p class="note">${era.city}数和人口是各${era.unit}相加${blank.length ? `，${blank.join('、')}原书没有记户口` : ''}。</p>` : ''}
  ${p.say ? `<p class="why">${p.say}</p>` : ''}
  ${moreView(moreOf('zhou', p.name) || moreOf('states', p.name))}
  ${rows(list)}
  ${p.text ? `<p class="text old">${esc(p.text)}</p>
  <p class="note"><a href="${SOURCES[p.src].site}${SOURCES[p.src].rev}" target="_blank" rel="noopener">${SOURCES[p.src].title}</a>。${p.note ?? (p.cheng ? '原书在每州末尾自己写的总数，和各郡国相加一致。' : '原书在这一州开头写的总数。')}</p>` : ''}`;
}
function unitView(u) {
  const [li, cheng, hu, kou] = u.n, { seat, now, founded } = u;
  return `<button class="back" id="back">← ${era.flat ? era.top : u.zhou}</button>
  <h2>${title(u)}</h2>
  <p class="gloss">${u.origin}${li ? `在京城雒阳${ROAD[u.dir] || u.dir} ${num(li)} 里。` : ''}</p>
  ${extentView(u)}${era.flat ? fateView(stateOf(u)) + moreView(moreOf('states', u.name) || moreOf('zhou', u.name)) : ''}
  ${u.n.some(v => v !== null) ? `<dl class="nums">${box(era.city, cheng)}${box('户', hu)}${box('人口', kou)}</dl>` : ''}
  <h3>${u.cap ? '都城' : seatWord()}</h3><p class="fact"><strong>${named(seat.name)}</strong>${badge(seat.sure ? '有载' : '推定')}</p>
  <h3>今天在哪</h3><p class="fact"><strong>${now.say}</strong>${badge(now.grade)}</p>
  <p class="why">${now.why}${apart(u)}</p>
  ${mapLinks(u)}
  <p class="note">对照图集：${now.atlas}</p>
  <h3>${u.src.startsWith('w') ? '今人的说法' : '史书原文'}</h3>
  <p class="text${u.src.startsWith('w') ? '' : ' old'}">${esc(u.text)}</p>
  <p class="note"><a href="${SOURCES[u.src].site}${SOURCES[u.src].rev}" target="_blank" rel="noopener">${SOURCES[u.src].title}</a>。${hant ? '' : '已转成简体，'}标点为本站所加${u.text.includes('……') ? '，“……”是略去的文字' : ''}。${u.textNote || ''}</p>
  <details><summary>全部依据</summary>
    ${now.spots.map(s => evidence(`今地：${s.place}`, s.ev) + (s.note ? `<p class="note">${s.note}</p>` : '')).join('')}
    ${now.ev ? evidence('今地', now.ev) : ''}
    ${evidence(`${u.cap ? '都城' : seatWord()}：${seat.name}`, seat.ev)}
    ${sound(u.name)}${seat.name === u.name ? '' : sound(seat.name)}
    ${founded ? `<p class="why">${founded.say}${badge(founded.grade)}</p>${evidence('', founded.ev)}` : ''}
  </details>`;
}
// 朝代的君主：照名单，只列在这一时期起止年里的
const kingsOf = n => {
  if (typeof REGIMES === 'undefined') return '';
  const p = PERIODS.find(p => p.era === era.id), list = n.kings[0] === '夏' ? null : REGIMES.filter(r => n.kings.includes(r.name)).flatMap(r => r.rulers.filter(x => x[2] >= p.from && x[1] <= p.to).map(x => ({ x, src: r.src })));
  const link = `<a href="${SOURCES.wJunzhu.site}${SOURCES.wJunzhu.rev}" target="_blank" rel="noopener">${SOURCES.wJunzhu.title}</a>`;
  if (!list) return `<h3>君主</h3><p class="why">${XIA_KINGS.names.join('、')}。</p><p class="note">照抄 ${link}，只有先后，没有各人在位的年份。</p>${evidence('', [[XIA_KINGS.src, XIA_KINGS.ev]])}`;
  return list.length ? `<h3>君主</h3><ul class="kings">${list.map(k => `<li><b>${named(k.x[0])}</b> <small>${k.x[4] ? '约 ' : ''}${span(k.x)}</small></li>`).join('')}</ul><p class="note">照抄 ${link}和年号表的固定版本，没有对过史书；名单里没有的不列。想看某一年是谁，把时间轴拖到那一年。</p><details><summary>名单原文</summary>${evidence('', list.map(k => [k.src, k.x[3]]))}</details>` : '';
};
function noteView(name) {
  const n = noteOf(name), s = n.near && SOURCES[n.near[0]];
  return `<button class="back" id="back">← ${era.top}</button>
  <h2>${named(n.title || name)}</h2>
  ${(n.rows || []).map(([h, text, grade, ev]) => `${h ? `<h3>${h}</h3>` : ''}<p class="why">${text}${grade ? badge(grade) : ''}</p>${ev ? evidence('', ev) : ''}`).join('')}
  ${n.kings ? kingsOf(n) : ''}
  ${n.dyn ? `<h3>图上画的是什么</h3><p class="why">${$('keyRealm').textContent}。${era.whole ? `地图画的是${era.when}` : `图上是${(snapOf(era, year) || era).when}的样子`}。</p><p class="note">对照图集：${era.atlas}</p><p class="note">${era.unit}都在名单里：点左上角的“← ${era.top}”回去看。</p>` : ''}
  ${s ? `<p class="text">${esc(n.near[1])}</p><p class="note">今人的说法，照抄<a href="${s.site}${s.rev}" target="_blank" rel="noopener">${esc(s.title)}</a>开头的一句。说的是它前后的整个历史，不专指${era.name}这一段。</p>
  <p class="note">图上只照对照图集写了它的大概方位，没有画它的范围，也没有查它的都城。</p>` : ''}`;
}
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
  ${others.map(([e, list]) => `<h4>${e.name}</h4><ul class="rows">${list.map(u => line(e, u)).join('')}</ul>`).join('') || '<p class="gloss">别的时期里没有找到。</p>'}
  ${waiting.length ? `<p class="note">${waiting.map(id => PERIODS.find(p => p.era === id).name).join('、')}的资料正在载入。</p>` : ''}
  <p class="note">${nat ? `这一页是按距离找的：治所离${nat.pts.length > 1 ? '图上这条河的大致走向' : '图上写这个名字的地方'} ${nat.near} 公里以内的都列出来。${nat.old ? '' : '山川是今天的样子，古时河道、湖岸有变。'}今地没有查到的不在里面，所以不全。` : '这一页是按距离找的：治所在这座城市 25 公里以内，或今地写着这座城市的，都列出来。今地没有查到的不在里面，所以不全；同一座城在各时期叫什么，以各条的出处为准。'}</p>`;
}
/* ---------- 音乐 ---------- */
// 访客点了才开始，在这以前什么都不载入；开没开、第几首、音量记在这台电脑上。曲目和许可见 NOTICE.txt
const MUSIC = [
  { file: 'media/music/wuxia.mp3', title: 'Wuxia', label: '管弦乐一 · Wuxia', orig: '原题是拉丁字母写的“武侠”', by: '作曲、制作：PeriTune（むつき醒 Sei Mutsuki），2018 年；中国风的管弦乐，电脑制作', page: 'https://peritune.com/blog/2018/06/24/wuxia/', lic: 'CC BY 4.0' },
  { file: 'media/music/wuxia2.mp3', title: 'Wuxia2', label: '管弦乐二 · Wuxia2', orig: '原题是拉丁字母写的“武侠”加数字 2，和上一首是同一位作者的两首曲子', by: '作曲、制作：PeriTune（むつき醒 Sei Mutsuki），2018 年；中国风的管弦乐，电脑制作', page: 'https://peritune.com/blog/2018/10/13/wuxia2/', lic: 'CC BY 4.0' },
  { file: 'media/music/yangguan.mp3', title: '阳关三叠', label: '古琴一 · 阳关三叠', by: '古曲，谱据《琴学入门》（1867 年）；古琴：Charlie Huang', page: 'https://commons.wikimedia.org/wiki/File:Guqin-Yangguan_Sandie.ogg', lic: 'CC BY-SA 3.0' },
  { file: 'media/music/zuiyu.mp3', title: '醉渔唱晚', label: '古琴二 · 醉渔唱晚', by: '古曲，谱据《天闻阁琴谱》（1876 年）；古琴：Charlie Huang', page: 'https://commons.wikimedia.org/wiki/File:Guqin-Zuiyu_Changwan.ogg', lic: 'CC BY-SA 3.0' },
];
{
  let audio = null, mem = {};
  try { mem = JSON.parse(localStorage.getItem('music') || '{}'); } catch {}
  let i = mem.i % MUSIC.length || 0;
  const keep = () => { try { localStorage.setItem('music', JSON.stringify({ on: audio && !audio.paused, i, vol: +$('mVol').value })); } catch {} };
  const shown = () => {
    const on = !!audio && !audio.paused, t = MUSIC[i];
    $('mPlay').setAttribute('aria-pressed', on); $('mPlay').setAttribute('aria-label', say(on ? '暂停音乐' : '播放音乐')); $('mPlay').title = say(on ? '暂停' : '音乐');
    $('mIcon').setAttribute('d', on ? 'M4 2.5h3v11H4zM9 2.5h3v11H9z' : 'M6 12.5a2 2 0 1 1-1.2-1.8V3.2l7-1.4v8.9a2 2 0 1 1-1.2-1.8V4.6L6 5.5z');
    $('mMore').hidden = !audio; $('mInfo').textContent = say(t.label);   // 按钮上写“哪一类第几首 · 原题”，四首一眼分得开
    $('mAbout').innerHTML = say(`<b>${t.title}</b>${t.orig ? `（${t.orig}）` : ''}<br>第 ${MUSIC.indexOf(t) + 1} 首，共 ${MUSIC.length} 首<br>${t.by}<br><a href="${t.page}" target="_blank" rel="noopener">录音来源</a> · ${t.lic} · 本站转成了 mp3`);
  };
  const play = () => {
    if (!audio) { audio = new Audio(); audio.onended = () => { i = (i + 1) % MUSIC.length; play(); }; audio.onplay = audio.onpause = () => { shown(); keep(); }; }
    if (!audio.src.endsWith(MUSIC[i].file)) audio.src = MUSIC[i].file;
    audio.volume = +$('mVol').value;
    shown();
    return audio.play();
  };
  $('mVol').value = mem.vol ?? .6;
  $('mPlay').onclick = () => { audio && !audio.paused ? audio.pause() : play().catch(() => {}); };
  $('mNext').onclick = () => { i = (i + 1) % MUSIC.length; play().catch(() => {}); };
  $('mVol').oninput = () => { if (audio) audio.volume = +$('mVol').value; keep(); };
  $('mInfo').onclick = () => { $('mAbout').hidden = !$('mAbout').hidden; $('mInfo').setAttribute('aria-expanded', !$('mAbout').hidden); };
  // 上次开着：这次接着放。浏览器不让自动出声的，等第一次点按再开始
  if (mem.on) play().catch(() => { const go = () => { removeEventListener('pointerdown', go); removeEventListener('keydown', go); play().catch(() => {}); }; addEventListener('pointerdown', go); addEventListener('keydown', go); shown(); });
}
/* ---------- 大事 ---------- */
const eventsOf = id => typeof EVENTS === 'undefined' ? [] : EVENTS.rows.filter(e => e.era === id || e.also === id);   // also：年份在前一个时期，这个时期的名单里也列出来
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
  write('view', citied ? cityView(citied) : e ? eventView(e) : noted ? noteView(noted) : u ? unitView(u) : p ? zhouView(p) : listView());
  if (citied) { $('back').onclick = clearPick; const h = Object.keys(HEAVY).find(id => !ERAS[id]); if (h) fetchEra(h, () => citied && showPanel()); return; }
  if (e) { $('back').onclick = clearPick; for (const b of document.querySelectorAll('.steps button')) b.onclick = () => setYear(+b.dataset.y); return; }
  if (u && !era.flat && !noted) $('back').onclick = () => { location.hash = zhouOf(u.zhou).id; };
  else if (u || p || noted) $('back').onclick = clearPick;
}

/* ---------- 地图 ---------- */
// 亚尔勃斯等积圆锥投影，单位是公里；要和 map/basemap.js、terrain 里的图一致
const n1 = 25 * rad, n2 = 47 * rad, cone = (Math.sin(n1) + Math.sin(n2)) / 2;
const C = Math.cos(n1) ** 2 + 2 * cone * Math.sin(n1);
const rho = lat => EARTH * Math.sqrt(C - 2 * cone * Math.sin(lat * rad)) / cone;
const project = ({ lon, lat }) => { const a = cone * (lon - 105) * rad, r = rho(lat); return [r * Math.sin(a), r * Math.cos(a) - rho(30)]; };

// 地形图覆盖的范围：x, y, 宽, 高（公里）
const picture = (src, box) => { const img = new Image(); img.onload = () => draw(); img.src = src; return { img, box }; };
const BOX = [-2650, -2300, 5300, 3950], bases = {};
// 四套底图：素色、起伏、地形、卫星。用到哪套才载入哪套
const folder = () => ({ flat: 'media/terrain/flat/', plain: 'media/terrain/plain/', color: 'media/terrain/', sat: 'media/terrain/sat/' })[show.base];
const pale = () => show.base === 'flat' || show.base === 'plain';   // 浅底图：疆域用实色
const base0 = () => bases[folder()] ??= picture(folder() + 'china.webp', BOX);
// 近看用的分块地形，看到哪里才载入哪里。由 tools/map/relief.py 生成，格子要一致
const TILES = { x: -1500, y: -1450, size: 580, have: ['0_0', '1_0', '1_1', '1_2', '1_3', '1_4', '2_0', '2_1', '2_2', '2_3', '2_4', '2_5', '3_0', '3_1', '3_2', '3_3', '3_4', '3_5', '4_0', '4_1', '4_2', '4_3', '4_4', '5_0', '5_1', '5_2', '5_3'] };
const tiles = new Map();
// split 和 dir：卫星图还有更细的一级，每块再分 3×3，放在 near/ 里
function tile(name, split = 1, dir = '') {
  const [i, j] = name.split('_').map(Number), size = TILES.size / split, box = [TILES.x + i * size, TILES.y + j * size, size, size];
  const [l, t] = [view.x - W / 2 / view.k, view.y - H / 2 / view.k];
  if (box[0] > l + W / view.k || box[0] + box[2] < l || box[1] > t + H / view.k || box[1] + box[3] < t) return null;
  const src = `${folder()}${dir}${name}.webp`;
  if (!tiles.has(src)) tiles.set(src, picture(src, box));
  return tiles.get(src);
}

function trace(path, deltas, close) {
  const p = [];
  for (let i = 0, x = 0, y = 0; i < deltas.length; i += 2) p.push([(x += deltas[i]) / 10, (y += deltas[i + 1]) / 10]);
  path.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++) path.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  path.lineTo(...p[p.length - 1]);
  if (close) path.closePath();
}
const riverPaths = Array.from({ length: 6 }, () => new Path2D());
for (const [w, d] of RIVERS) trace(riverPaths[w], d);
// 长江：HydroRIVERS 的线到江阴以西为止，海岸线（map/coast.js）的江口从南通以西开始，中间空了八十多公里。把两份数据各自的端点直线接上
trace(riverPaths[5], [14100, -3270, 830, 110]);   // 最细的两级在 map/basemap-near.js，近看才画，后载入
const lakePath = new Path2D(), lakeNames = [];
let seaNear = null, seaFar = null; const seas = {};   // 今天的海（图框减去 map/coast.js 的陆地），近看和远看各一份
for (const [name, d] of LAKES) {
  trace(lakePath, d, true);
  if (!name) continue;
  let x = 0, y = 0, sx = 0, sy = 0;
  for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; sx += x; sy += y; }
  lakeNames.push([name, sx / d.length * 2 / 10, sy / d.length * 2 / 10]);
}

// 新朝没有单独的图：沿用西汉的疆域，合成一块。新朝改了州制，所以不画州界；西域照旧单列
function asOne(R, name, color) {
  const west = R.states.filter(s => s.name === '西域'), keep = new Set(west.flatMap(s => s.rings.flat()).map(i => i < 0 ? ~i : i));
  return { ...R, edges: R.edges.map(([kind, d], i) => [kind === '州' ? keep.has(i) ? '界' : '' : kind, d]), states: [...west, { name, color, at: [640, -250], r: 700, rings: R.states.filter(s => s.name !== '西域').flatMap(s => s.rings), more: R.states.filter(s => s.name !== '西域').flatMap(s => s.more || []) }] };
}
// 疆域：哪个时期的 realm 文件不在，就不画哪个
const REALMS = () => ({
  donghan: typeof REALM === 'undefined' ? null : REALM,
  xihan: typeof REALM_XIHAN === 'undefined' ? null : REALM_XIHAN,
  xin: typeof REALM_XIHAN === 'undefined' ? null : asOne(REALM_XIHAN, '新', '#8fb86a'),
  qin: typeof REALM_QIN === 'undefined' ? null : REALM_QIN,
  sanguo: typeof REALM_SANGUO === 'undefined' ? null : REALM_SANGUO,
  xijin: typeof REALM_XIJIN === 'undefined' ? null : REALM_XIJIN,
  zhanguo: typeof REALM_ZHANGUO === 'undefined' ? null : REALM_ZHANGUO,
  chunqiu: typeof REALM_CHUNQIU === 'undefined' ? null : REALM_CHUNQIU,
  chuhan: typeof REALM_CHUHAN === 'undefined' ? null : REALM_CHUHAN,
  dongjin: typeof REALM_DONGJIN === 'undefined' ? null : REALM_DONGJIN,
  nanbeichao: typeof REALM_NANBEICHAO === 'undefined' ? null : REALM_NANBEICHAO,
  sui: typeof REALM_SUI === 'undefined' ? null : REALM_SUI,
  tang: typeof REALM_TANG === 'undefined' ? null : REALM_TANG,
  wudai: typeof REALM_WUDAI === 'undefined' ? null : REALM_WUDAI,
  ...(typeof REALM_EARLY === 'undefined' ? {} : REALM_EARLY),
});
function buildRealm(R) {
  if (!R) return null;
  const line = d => { const p = []; for (let i = 0, x = 0, y = 0; i < d.length; i += 2) p.push([(x += d[i]) / 10, (y += d[i + 1]) / 10]); return p; };
  const lines = R.edges.map(e => line(e[1])), kinds = {};
  R.edges.forEach(([kind], i) => { const path = kinds[kind] ??= new Path2D(); lines[i].forEach((p, j) => j ? path.lineTo(...p) : path.moveTo(...p)); });
  const all = lines.flat(), bbox = [Math.min(...all.map(p => p[0])), Math.max(...all.map(p => p[0])), Math.min(...all.map(p => p[1])), Math.max(...all.map(p => p[1]))];   // 疆域的外框，取景用
  const states = R.states.map(s => {
    const path = new Path2D();
    for (const ring of s.rings) { ring.flatMap(i => i < 0 ? [...lines[~i]].reverse() : lines[i]).forEach((p, j) => j ? path.lineTo(...p) : path.moveTo(...p)); path.closePath(); }
    for (const d of s.more || []) { line(d).forEach((p, j) => j ? path.lineTo(...p) : path.moveTo(...p)); path.closePath(); }   // 向海多出的一圈，见 tools/map/seaward.py
    return { ...s, path };
  });
  const rivers = (R.rivers || []).map(r => { const path = new Path2D(); trace(path, r.line); return { ...r, path }; });
  return { kinds, states, rivers, rough: R.rough, fade: R.fade || 90, bbox };
}

// 一个时期有几张疆域图的（snaps），y 年用年份最近的那一张
// 这一年用哪张图：写了 from 的，从那一年起用；没写的，用年份最近的一张
const snapOf = (e, y) => e?.snaps?.reduce((a, b) => (b.from ? y >= b.from : Math.abs(b.at - y) < Math.abs(a.at - y)) ? b : a);
// 每个时期第一次看到时才准备。main 是平时画的那一点：对照图集支持的一说，没有就用列在最前的一说
const eras = {};
function prepare(id) {
  return eras[id] ??= {
    ...ERAS[id], id, realm: ERAS[id].snaps ? null : buildRealm(REALMS()[id]),
    // 一个时期有几张图的：每张各备一份。统一的朝代（one）另备合成一片的一份，远看时用
    snaps: ERAS[id].snaps?.map(s => { const R = REALMS()[id]?.[s.at], one = ERAS[id].one; return { ...s, realm: buildRealm(REALMS()[id]?.[s.inner] || R), whole: R && one ? buildRealm(asOne(R, one.name, one.color)) : null }; }),   // inner：进去以后另画一张（唐的藩镇）
    capital: ERAS[id].capital && [ERAS[id].capital].flat().map(c => ({ ...c, p: project(c) })),   // 都城可以不止一座，各有年份
    around: (ERAS[id].around || []).map(([name, lon, lat]) => [name, project({ lon, lat })]),
    units: ERAS[id].units.map(u => { const pts = plotted(u).map(s => ({ ...s, p: project(s) })); return { label: 'e', ...u, pts, main: pts.find(s => s.atlas) || pts[0] }; }),
  };
}
const svg = $('svg'), canvas = $('land'), ctx = canvas.getContext('2d');
const show = { realm: true, nature: true, city: true, base: 'flat' };
let loaded = false, wait = null;   // 其余的资料到齐了没有；没到齐时想做的事，到齐了再做
let W = 1, H = 1, view = { x: 0, y: 0, k: 1 }, home, picked = '', zhou = '', matches = null;   // picked 是郡国，zhou 是州

const at = ([x, y]) => [(x - view.x) * view.k + W / 2, (y - view.y) * view.k + H / 2];
// 资料栏盖住的左边、时间轴盖住的底边，都不算可用画面
const cover = () => $('panel').getBoundingClientRect().right;
const base = () => $('time').getBoundingClientRect().top;

// 不让画面跑到地形图外面
// 竖着的窗口（例如手机）比图还高，就让图居中，上下留空
const least0 = () => Math.max(W / BOX[2], Math.min(H, W) / BOX[3]);
// 又宽又矮的窗口里，一个时期的疆域要整片看得见，图就得比窗口窄：最小只缩到刚好看全这一时期
const least = () => { const w = whole(); return w.k ? Math.min(least0(), w.k) : least0(); };
// 屏幕上一个网页像素合几个真的像素（手机把网页缩小了看，就不到 1）
const density = () => Math.min(2, (devicePixelRatio || 1) * Math.min(1, window.visualViewport?.scale || 1));
// 最多放大到每公里几个像素。卫星图最细 200 米一格，再放大就糊，所以只到图上一格合屏幕 1.2 格为止
const most = () => show.base === 'sat' ? 6 / Math.max(1, density()) : 9;
function clamp(v) {
  const [x, y, w, h] = BOX, k = Math.min(most(), Math.max(least(), v.k)), hold = (v, a, size, view, before, after) => { const lo = a + (view / 2 - before) / k, hi = a + size - (view / 2 - after) / k; return Math.min(Math.max(lo, hi), Math.max(Math.min(lo, hi), v)); };   // 图比窗口大：不露出图外（左栏和时间轴底下可以露，那里本来就看不见）；图比窗口小：整张图留在窗口里
  return { k, x: hold(v.x, x, w, W, cover(), 0), y: hold(v.y, y, h, H, 0, H - base()) };
}
function fit(pts, minSpan) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), left = cover(), low = base();
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const sx = Math.min(110, (W - left) * .13), sy = Math.min(120, low * .14);   // 上面要让开右上角的按钮
  const k = Math.min((W - left - 2 * sx) / Math.max(x1 - x0, minSpan), (low - 2 * sy) / Math.max(y1 - y0, minSpan));
  return { k, x: (x0 + x1) / 2 - left / 2 / k, y: (y0 + y1) / 2 + (H - low) / 2 / k };
}
// 看一个郡国：先看周围 320 公里；候选点挨得太近，就再放大到分得开
function focus(u) {
  if (!u.pts.length) return focusZhou(zhouOf(u.zhou));   // 今地不详的，看它所在的州
  const pts = u.pts.map(s => s.p), wide = fit(pts, 320), tight = fit(pts, 1);
  const gaps = pts.flatMap((a, i) => pts.slice(i + 1).map(b => Math.hypot(a[0] - b[0], a[1] - b[1])));
  const k = Math.min(tight.k, Math.max(wide.k, 34 / Math.min(...gaps))), shift = 1 / wide.k - 1 / k;
  return { k, x: wide.x + cover() / 2 * shift, y: wide.y - (H - base()) / 2 * shift };
}

// 灰斜线的花纹，线距不随缩放变
let hatched = null;
function hatch(k) {
  if (!hatched) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 10; x.strokeStyle = '#6f6f6f'; x.lineWidth = 2.4; for (const d of [-10, 0, 10]) { x.beginPath(); x.moveTo(d, 10); x.lineTo(d + 10, 0); x.stroke(); } hatched = ctx.createPattern(c, 'repeat'); }
  hatched.setTransform(new DOMMatrix().scale(1 / k));
  return hatched;
}
// 放得越大，色块越淡：图集比例小，边界误差有十几公里
// 统一的朝代远看是一片、一个名字；放大、选了州或搜索时进到里面，看它的道和州
const inside = () => !era?.one || !!(zhou || picked || matches || citied) || !evented && view.k >= least() * 1.25;
const seen = () => (!inside() && snapNow?.whole) || realm;
const isIslet = u => !!(era?.islets && realm && u.main && !realm.states.some(s => s.name === u.name) && !gone(u.name, year));   // 没有自己那片颜色的小国
function drawRealm(k, realm = seen()) {
  const strong = Math.min(1, Math.max(.35, 1.35 - k * .6));
  for (const s of realm.states) {
    ctx.fillStyle = gone(s.name, year) ? hatch(k) : s.color;   // 这一年还没有或已经亡了的国：不上色，画灰斜线。它的地方归了谁，图上不画
    if (realm.rough) {   // 只知道大概范围：不画界线，边缘分六层向外淡出（一般 90 公里，楚汉 30 公里）
      const a = (pale() ? .6 : show.base === 'sat' ? .34 : .4);
      // 淡出的边只画在所有颜色的外面：邻居之间不再互相压出一道深色
      if (!realm.outAll) { realm.outAll = new Path2D(); realm.outAll.rect(-1e5, -1e5, 2e5, 2e5); for (const t of realm.states) realm.outAll.addPath(t.path); }
      const out = realm.outAll;
      if (pale()) ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = a; ctx.fill(s.path, 'evenodd');
      if (gone(s.name, year)) { ctx.globalCompositeOperation = 'source-over'; continue; }   // 亡了的国不留彩色的边
      ctx.save(); ctx.clip(out, 'evenodd'); ctx.strokeStyle = s.color; ctx.lineJoin = 'round'; ctx.globalAlpha = a / 6;
      for (let i = 1; i <= 6; i++) { ctx.lineWidth = realm.fade / 3 * i; ctx.stroke(s.path); }
      ctx.restore(); ctx.globalCompositeOperation = 'source-over'; continue;
    }
    if (pale()) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .55 + .4 * strong; ctx.fill(s.path, 'evenodd'); ctx.globalCompositeOperation = 'source-over'; continue; }
    if (show.base === 'sat') { ctx.globalAlpha = .12 + .36 * strong; ctx.fill(s.path, 'evenodd'); continue; }
    ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = .55 * strong; ctx.fill(s.path, 'evenodd');
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .16 * strong; ctx.fill(s.path, 'evenodd');
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // 落在别国颜色里的小国：不画范围，只在 drawMarks 里标都城、写国名
  ctx.globalAlpha = 1;
  const line = (kind, color, width, dash = []) => { if (!realm.kinds[kind]) return; ctx.strokeStyle = color; ctx.lineWidth = width / k; ctx.setLineDash(dash.map(d => d / k)); ctx.stroke(realm.kinds[kind]); };
  if (pale()) {
    line('州', 'rgba(255,255,255,.75)', 1.6); line('界', 'rgba(90,50,50,.55)', 1.5); line('推', 'rgba(90,50,50,.7)', 1.5, [6, 5]);
    ctx.setLineDash([]);
    return line;
  }
  line('州', 'rgba(255,255,255,.85)', 3.4); line('州', '#5b3a4a', 1.3, [7, 4]);
  line('界', 'rgba(255,255,255,.9)', 5); line('界', '#7b1f3a', 2.4);
  line('推', 'rgba(255,255,255,.9)', 4); line('推', '#7b1f3a', 1.8, [6, 5]);   // 推出来的界线：虚线
  ctx.setLineDash([]);
  return line;
}

const focusZhou = p => {
  const pts = units.filter(u => u.zhou === p.name).flatMap(u => u.pts.map(s => s.p)), s = realm?.states.find(s => s.name === p.name);
  // 一个圆点都没有的州，看图上那一州的中间一块
  return fit(pts.length || !s ? pts : [[s.at[0] - s.r, s.at[1] - s.r], [s.at[0] + s.r, s.at[1] + s.r]], 300);
};
// 打开一个时期先看哪里：整片疆域都落在资料栏右边、时间轴上面、右边那列按钮左边。没有疆域图的时期看全图
const whole = () => {
  const b = (snapNow?.whole || realm)?.bbox,   // 不用 seen()：它要问 inside()，inside() 又要问这里
   left = cover(), low = base(), k0 = least0();
  if (!b || W < 700) return { x: -left / 2 / k0, y: -300 + (H - low) / 2 / k0, k: 0 };
  const top = 12, right = 64, pad = 14, w = Math.max(b[1] - b[0], 1800), h = Math.max(b[3] - b[2], 1400);
  const k = Math.min((W - left - right - 2 * pad) / w, (low - top - 2 * pad) / h);
  return { k, x: (b[0] + b[1]) / 2 - (left - right) / 2 / k, y: (b[2] + b[3]) / 2 - (top + low - H) / 2 / k };
};

function drawLand() {
  // 手机把 1280 宽的网页缩小了看，屏幕上没有那么多像素：照屏幕真有的像素画，不多画
  const dpr = density(), { k } = view;
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - view.x * k), dpr * (H / 2 - view.y * k));
  ctx.imageSmoothingQuality = 'high';
  // 图比窗口窄时会露出图外：图外一律是纸色，图的四周画一圈图廓线，像一张印出来的图（底图资料只到这里）
  ctx.fillStyle = '#e6dfd0'; ctx.fillRect(BOX[0] - 9000, BOX[1] - 9000, BOX[2] + 18000, BOX[3] + 18000);
  ctx.fillStyle = '#4a3d31'; ctx.fillRect(BOX[0] - 6 / k, BOX[1] - 6 / k, BOX[2] + 12 / k, BOX[3] + 12 / k);
  ctx.fillStyle = '#e6dfd0'; ctx.fillRect(BOX[0] - 4 / k, BOX[1] - 4 / k, BOX[2] + 8 / k, BOX[3] + 8 / k);
  ctx.save(); ctx.beginPath(); ctx.rect(...BOX); ctx.clip();   // 图以外不画
  if (base0().img.naturalWidth) ctx.drawImage(base0().img, ...BOX);
  const near = Math.min(1, Math.max(0, (k - .3) / .15));
  if (near) {
    ctx.globalAlpha = near;
    for (const name of TILES.have) {
      const t = tile(name), [x, y, w, h] = t?.box || [];
      if (t?.img.naturalWidth) ctx.drawImage(t.img, x, y, w + .6 / k, h + .6 / k);   // 多画一点，免得块之间有缝
    }
    // 卫星图放大到粗的那级不够用了（600 米一格，屏幕密的更早），再换成细一级的图（约 200 米一格）
    const close = show.base === 'sat' ? Math.min(1, Math.max(0, (k - 3 / Math.max(1, dpr)) / .5)) : 0;
    if (close) {
      ctx.globalAlpha = close;
      for (const name of TILES.have) {
        const [i, j] = name.split('_').map(Number);
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
          const t = tile(`${i * 3 + a}_${j * 3 + b}`, 3, 'near/'), [x, y, w, h] = t?.box || [];
          if (t?.img.naturalWidth) ctx.drawImage(t.img, x, y, w + .6 / k, h + .6 / k);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  const line = realm && show.realm && drawRealm(k);
  // 疆域的海岸是照图集描的，很粗；底图的海岸放大了发虚，卫星图的海面还有拼缝。所以照今天的海岸线（map/coast.js）把海再涂一遍，盖住画到海上的疆域
  const seaPath = k < 1.2 ? seaFar : seaNear;
  if (seaPath && pale()) { ctx.fillStyle = '#a9cfee'; ctx.fill(seaPath, 'evenodd'); }
  else if (seaPath) {
    const sea = seas[folder()] ??= picture(folder() + 'sea.webp', BOX);
    if (sea.img.naturalWidth) { ctx.save(); ctx.clip(seaPath, 'evenodd'); ctx.drawImage(sea.img, ...BOX); ctx.restore(); }
  }
  // 图集特意画的旧海岸（苏北、渤海西岸）在今天的陆地上，画在海的后面
  if (line) { pale() ? line('古岸', 'rgba(60,100,150,.55)', 1.1) : (line('古岸', 'rgba(255,255,255,.85)', 3), line('古岸', '#2a6f97', 1.4, [5, 4])); ctx.setLineDash([]); }
  const from = [1.5, .85, 0, 0, 0, 0], width = [.8, 1, 1.2, 1.9, 2.9, 4], grow = Math.min(1.7, Math.max(.55, Math.sqrt(k / .6)));
  riverPaths.forEach((p, w) => {
    if (k < from[w]) return;
    ctx.lineWidth = width[w] * grow / k;
    ctx.strokeStyle = !pale() ? w < 2 ? '#4f9bc4' : '#2580b3' : w < 2 ? 'rgba(150,200,240,.8)' : '#9dcbf2';
    ctx.stroke(p);
  });
  if (realm && show.realm) for (const r of realm.rivers) {
    if (!pale()) { ctx.lineWidth = 6.4 * grow / k; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke(r.path); }
    ctx.lineWidth = 3.4 * grow / k; ctx.strokeStyle = !pale() ? '#0a3f86' : '#4f93d6'; ctx.stroke(r.path);
  }
  ctx.fillStyle = !pale() ? '#6db4d6' : '#a8cfee'; ctx.fill(lakePath);
  ctx.lineWidth = .9 / k; ctx.strokeStyle = !pale() ? '#2580b3' : '#7fb4e2'; ctx.stroke(lakePath);
  ctx.restore();
  landAt = view; canvas.style.transform = '';
}

const SPOTS = [-.75, -.6, -.45, -.3, -.15, 0, .15, .3, .45, .6, .75].flatMap(a => [-.75, -.6, -.45, -.3, -.15, 0, .15, .3, .45, .6, .75].map(b => [a, b])).sort((p, q) => Math.hypot(...p) - Math.hypot(...q));   // 大名字在疆域里可以挪到的地方，先近后远
const LABEL = { e: [13, 0, 0], w: [-13, 0, -1], n: [0, -24, -.5], s: [0, 24, -.5], ne: [9, -20, 0], se: [9, 20, 0], nw: [-9, -20, -1], sw: [-9, 20, -1] };
// 名字尽量整个写在圆点所在的那一国（州）里，不压疆界：取名字四角和上下边中点，都在那一国里才算
const probe = document.createElement('canvas').getContext('2d');
const homeOf = u => realm.rough ? null : u.main.home !== undefined ? u.main.home : u.main.home = realm.states.find(s => probe.isPointInPath(s.path, ...u.main.p)) || null;
const within = (b, s) => [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]], [(b[0] + b[2]) / 2, b[1]], [(b[0] + b[2]) / 2, b[3]]].every(([x, y]) => probe.isPointInPath(s.path, (x - W / 2) / view.k + view.x, (y - H / 2) / view.k + view.y));
// 放大到 1 公里 1 个像素以上，名字和圆点一起慢慢变大，放到最大时是 1.6 倍：整层照 1/z 的尺寸排，再由 viewBox 放大
const lens = () => { const z = 1 + .6 * Math.max(0, Math.log(view.k) / Math.log(9)); return { z, W: W / z, H: H / z, at: p => at(p).map(v => v / z) }; };
// 都城的记号：红色的“回”字方框（城墙套城墙），白底。不用五角星，免得和今天的政治标志相混
const CAP = 'M-7-7H7V7H-7Z M-4.2-4.2V4.2H4.2V-4.2Z M-2-2H2V2H-2Z', capMark = (x, y, s = 1, cls = '', mid = '', lesser = false) => `<g transform="translate(${x} ${y}) scale(${lesser ? s * .84 : s})"><path d="M-7-7H7V7H-7Z" fill="#fff"/><path class="${cls} capm${lesser ? ' lesser' : ''}" d="M-7-7H7V7H-7Z M-4.2-4.2V4.2H4.2V-4.2Z"/><path class="capc${lesser ? ' lesser' : ''}" d="M-2.3-2.3H2.3V2.3H-2.3Z"${mid ? ` style="fill:${mid}"` : ''}/></g>`;
const chief = u => !!u.cap?.some(([a, b]) => a <= year && year <= b) || era.chief === 'all' || !!era.chief?.includes(stateOf(u));   // 这个时期为首的都城（红）；别的国的都城是深色
const tintOf = u => !(era.caps || era.tint) || !realm ? '' : (realm.states.find(s => s.name === stateOf(u)) || (realm.rough ? null : homeOf(u)))?.color || '#a39a8d';   // 记号中间一格：这个国在图上的颜色；没画范围的国是灰的
// 统一的朝代这一年叫什么（唐在 690—705 年叫周）
const oneName = () => era.one.alt?.find(([a, b]) => a <= year && year <= b)?.[2] || era.one.name;
function drawMarks() {
  const { k } = view, { z, W, H, at } = lens(), out = [], taken = [], left = cover() / z, low = base() / z, box = $('map').getBoundingClientRect();
  const free = b => b[0] > left + 2 && b[2] < W - 2 && b[1] > 2 && b[3] < low - 2 && !taken.some(t => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3]);
  const claim = b => free(b) && taken.push(b);
  for (const el of document.querySelectorAll('.tools .grp, .key, #fold')) {
    const r = el.getBoundingClientRect();
    // 手机上图例在地图外面
    if (r.top < box.bottom) taken.push([r.left - box.left, r.top - box.top, r.right - box.left, r.bottom - box.top].map(v => v / z));
  }
  taken.push([left, low - 40, left + 230, low]);
  const fs = W < 520 ? 13 : 15, sorted = [...units].sort((a, b) => (b.id === picked) - (a.id === picked) || !!capNow(b) - !!capNow(a) || (capNow(a) ? isIslet(a) - isIslet(b) : 0) || rankOf(a) - rankOf(b) || (b.early || 0) - (a.early || 0));
  const far = k < .42, inn = inside();
  const written = new Set();
  const spots = u => u.id === picked ? u.pts : u.main ? [u.main] : [];   // 点开了才画出各种说法
  const dotBox = (s, u) => { const [x, y] = at(s.p), r = u && rankOf(u) === 1 ? 12 : far ? 6 : 8; return [x - r, y - r, x + r, y + r]; };
  // 有几张图的时期国太多：这一年不在的国不画圆点（名单里还有），除非正选中或搜到
  const absent = u => era.snaps && u.id !== picked && !matches?.has(u.id) && gone(stateOf(u), year);
  // 州名：字随州的大小变，太小或放得太大就不写
  const eraCaps = capsNow().map(c => { const [cx, cy] = at(c.p); return [cx - 8, cy - 8, cx + 10 + 16 * c.name.length, cy + 8]; });
  const nameStates = () => { const dots = era?.flat ? units.filter(u => u.main && rankOf(u) < 3 && !absent(u)).map(u => dotBox(u.main, u)) : [], caps = units.filter(u => u.main && capNow(u)).map(u => { const [x, y] = at(u.main.p), w = 16 * u.seat.name.length + 8, [dx, , ax] = LABEL[u.label] || LABEL.e, x1 = x + dx + ax * w; return [Math.min(x - 11, x1), y - 13, Math.max(x + 11, x1 + w), y + 13]; }), hits0 = 0, hits = (b, on) => on.concat(eraCaps).some(t => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3]); if (realm && show.realm && k < 1.6) for (const s0 of seen().states) {
    if ((inn || evented) && s0.name === era.one?.name) continue;   // 已经在里面，或正看一件大事：不再写朝代的大名字
    const whole = !inn && s0.name === era.one?.name, s = whole ? { ...s0, name: oneName() } : s0;
    const gap = s.name.startsWith('未归');   // 不是史书上的名字，是本站资料的缺口：字小，不和真的镇名争
    const room = s.r * k / z * .55, px = gap ? 13 : Math.min(seen().states.length > 1 ? 34 : 76, Math.max(12, room)), [x0, y0] = at(s.at);
    const p = whole ? { id: era.id, name: s.name, enter: 1 } : zhouOf(s.name) || units.find(u => u.name === s.name) || (noteOf(s.name) && { id: noteId(s.name), name: s.name, note: 1 }), w = px * (s.name.length + .5), h = px * 1.35;
    // 正中被资料栏、图例挡住，或压着都城的圆点（战国、春秋）：在疆域里挪一挪
    const open = room < 6 ? [] : SPOTS.map(([a, b]) => [x0 + a * s.r * k / z, y0 + b * s.r * k / z]).map(([x, y]) => [x, y, [x - w / 2, y - h / 2, x + w / 2, y + h / 2]]).filter(c => free(c[2]));
    const spot = open.find(c => !hits(c[2], dots) && !hits(c[2], caps)) || open.find(c => !hits(c[2], caps));   // 先找不压圆点的地方；压着都城就不写，国名写在都城旁边
    if (!spot) continue;
    const [x, y] = spot;
    taken.push(spot[2]);
    written.add(s.name);
    const text = `<text class="halo t州${gone(s.name, year) ? ' gone' : ''}${noted === s.name ? ' on' : ''}" text-anchor="middle" x="${x}" y="${y + h * .3}" font-size="${px.toFixed(1)}">${s.name}</text>`;
    out.push(p ? `<a href="#${p.id}" ${p.enter ? ' data-enter="1"' : ''} aria-label="${p.name}${p.enter ? `，进去看${era.top}的${groups.length > 1 ? groups[1].name.slice(-1) : ''}和${era.unit}` : p.count ? `，${p.count} 个${era.unit}` : p.note ? '，看介绍' : ''}"><rect class="hit" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6"/>${text}</a>` : text);
  } };
  if ((far || era?.one) && !era?.flat) nameStates();

  // 选中的都城上下要写名字和今地，国名先让开
  const mine = units.find(u => u.id === picked)?.main, room = mine && (([x, y]) => [x - 75, y - 40, x + 75, y + 34])(at(mine.p));
  if (era?.flat) { if (room) taken.push(room); nameStates(); if (room) taken.splice(taken.indexOf(room), 1); }
  // 郡国：先放指定的一侧，被挡住就换一侧；都放不下就先不写名字
  // 看全国时只画小圆点；选了一个州，就只写这个州的郡名
  const named = u => u.id === picked || matches?.has(u.id) || capNow(u) || (!matches && inn && (era.flat || (zhou ? zhouOf(u.zhou).id === zhou : !far || era.one)));
  // 写得下名字的才画圆点：没有名字的圆点认不出是谁。要紧的先占位置，其余的放大了再出来；名单和搜索里都有
  const drawn = sorted.filter(u => u.pts.length && !absent(u) && (u.id === picked || named(u)) && (!evented || capNow(u)));   // 看大事时只留都城，别的圆点让开
  const mine0 = (units.find(u => u.id === picked)?.pts || []).map(s => at(s.p)), several = mine0.length > 1;   // 选中的有几种说法：别的圆点都变淡，免得把这一说认成旁边的地方
  const top = u => u.id === picked || capNow(u), capNames = [], lbls = [], hidden = new Set();
  for (const b of eraCaps) taken.push(b);
  for (const u of drawn) if (top(u)) for (const s of spots(u)) taken.push(dotBox(s, u));
  let rest = false;
  const others = () => { rest = true; for (const v of drawn) if (!top(v) && rankOf(v) < 3) { const q = at(v.main.p); if (capNames.some(b => q[0] > b[0] - 9 && q[0] < b[2] + 9 && q[1] > b[1] - 5 && q[1] < b[3] + 5)) hidden.add(v); else for (const s of spots(v)) taken.push(dotBox(s, v)); } };
  const shown = [];   // 已经画了的圆点
  const rings = [];
  if (era && !evented) for (const e of eventsOf(era.id)) { const w = e.y[0] <= year && year <= e.y[1] && placeOf2(e.at); if (w?.p) { const [x, y] = at(w.p); taken.push([x - 13, y - 13, x + 13, y + 13]); rings.push([x, y]); } }   // 这一年的大事的红圈先占住，地名不写在圈上
  const centres = drawn.map(u => [u, at(u.main.p)]);
  // 窗口里的圆点多过三十个：普通的圆点和名字都画小一号，让州名和都城先被看见（老地图集也是这样分大小的）
  const busy = !zhou && drawn.filter(u => { const [x, y] = at(u.main.p); return x > left && x < W && y > 0 && y < H; }).length > 30;
  const unbox = u => { const i = taken.findIndex(t => t.join() === dotBox(u.main, u).join()); if (rankOf(u) < 3 && i >= 0) taken.splice(i, 1); };
  // 小国的名字：用国名的字体写在都城的方框旁边，远看也有
  const isletNames = (show.realm ? units.filter(isIslet) : []).map(u => { const [x, y] = at(u.main.p), r = 9, w = 15 * u.name.length + 6;
    const tries = [[x - w / 2, y - r - 18], [x - w / 2, y + r + 2], [x + r + 2, y - 8], [x - r - w - 2, y - 8]].map(([bx, by]) => [bx, by, bx + w, by + 16]), b = tries.find(free);
    if (!b) return '';   // 放不下就先不写，走近了再写
    taken.push(b); written.add(u.name);
    return `<a href="#${u.id}" aria-label="${u.name}"><rect class="hit" x="${b[0]}" y="${b[1]}" width="${w}" height="16" rx="4"/><text class="halo t州${u.id === picked ? ' on' : ''}" text-anchor="middle" x="${b[0] + w / 2}" y="${b[1] + 13.5}" font-size="14">${u.name}</text></a>`; }).join('');
  const marks = isletNames + drawn.map(u => {
    const on = u.id === picked, seen = spots(u), pts = seen.map(s => at(s.p)), xs = pts.map(p => p[0]), main = pts.length === 1, rank = rankOf(u);
    if (!rest && !top(u)) others();
    if (hidden.has(u)) return '';
    if (!on && rank === 3 && !free(dotBox(u.main))) return '';
    if (!on && !(capNow(u) && chief(u)) && shown.some(q => Math.hypot(q[0] - pts[0][0], q[1] - pts[0][1]) < q[2])) { unbox(u); return ''; }   // 压在更要紧的圆点上，会把名字认错：放大了再画
    if (!on && several && mine0.some(q => Math.hypot(q[0] - pts[0][0], q[1] - pts[0][1]) < 16)) return '';   // 被选中的那一说盖住了
    const cls = [state(u), far ? 'far' : '', on ? 'on' : several ? 'dim' : '', !on && gone(stateOf(u), year) ? 'gone' : '', 'r' + rank, busy && !on && rank > 1 ? 'busy' : ''].join(' ');
    // 实心：平时画的那一点；空心：其他说法。最要紧的一等外面多一圈
    const r = on ? 8 : busy && rank > 1 ? 3.6 : [0, 7, far ? 4.5 : 6, far ? 3.5 : 4.5][rank];
    const dots = pts.map(([x, y], i) => `<circle class="hit" cx="${x}" cy="${y}" r="${far ? 10 : 17}"/>${capNow(u) && seen[i] === u.main ? capMark(x, y, 1.1, 'dot', tintOf(u), !chief(u)) : ''}${capNow(u) ? '' : rank === 1 && seen[i] === u.main ? `<circle class="ring" cx="${x}" cy="${y}" r="${r + 4.5}"/>` : ''}${capNow(u) && seen[i] === u.main ? '' : `<circle class="dot ${seen[i] === u.main ? '' : 'maybe'}" cx="${x}" cy="${y}" r="${r}"/>`}`).join('');
    let places = '';
    if (on) places = pts.map(([x, y], i) => {
      // 每一说前面都写上是谁的说法
      const text = (main ? '' : `${u.seat.name}：一说`) + (/^原/.test(seen[i].place) ? '' : '今') + seen[i].place, w = text.length * 14;
      const first = main ? 0 : x === Math.min(...xs) ? -1 : x === Math.max(...xs) ? 1 : 0;
      // 先放惯用的一侧；压到别的字或圆点，就换一侧、再往下挪
      const tries = [[first, 0], [0, 0], [1, 0], [-1, 0], [0, 18], [1, 18], [-1, 18], [0, 36]].map(([side, dy]) => {
        const tx = side ? x + side * 14 : Math.min(W - 4 - w / 2, Math.max(left + 4 + w / 2, x)), ty = y + dy + (side ? 5 : 27), x0 = tx - (side < 0 ? w : side ? 0 : w / 2);
        return { side, tx, ty, b: [x0, ty - 14, x0 + w, ty + 4] };
      });
      const { side, tx, ty, b } = tries.find(t => free(t.b)) || tries[1];
      taken.push(b);
      return `<text class="place halo" text-anchor="${['end', 'middle', 'start'][side + 1]}" x="${tx}" y="${ty}">${text}</text>`;
    }).join('');
    const size = on || rank === 1 ? 16 : rank === 3 || busy ? 13 : era.flat && far ? 14 : fs, h = size + 9, from = at(u.main.p);
    let label = '';
    // 选中的名字先试上方和两侧，再试下方，免得压住旁边的圆点；都不行才放回上方
    const sides = on ? ['n', 'nw', 'ne', 'w', 'e', 's', 'sw', 'se', 'n'] : [u.label, ...Object.keys(LABEL)], home = realm && show.realm && named(u) ? homeOf(u) : null;
    // 国名后面带王的名字或都城；放不下就只写国名。国名已经写在疆域里的，圆点旁只写都城
    const lead = u.lead?.[snapNow?.at];   // 节度使驻在这个州：名字前面写镇名
    const names = capNow(u) && !era.flat ? [u.seat.name] : lead && !far ? [`${lead} ${u.name}`, u.name] : u.king ? [`${u.name} ${u.king}`, u.name] : written.has(u.name) ? (u.seat.name === u.name ? [] : [u.seat.name]) : era.flat && u.seat.name !== u.name ? [`${u.name} ${u.seat.name}`, u.name] : [u.name];
    if (named(u)) place: for (const name of names) for (const strict of home ? [1, 0] : [0]) for (const [i, side] of sides.entries()) {
      const w = [...name].reduce((a, c) => a + (c === ' ' ? .3 : 1), 0) * size + 6;
      const [dx, dy, ax] = LABEL[side], out = (rank === 1 && !on ? 4 : 0) + (rings.some(q => Math.hypot(q[0] - from[0], q[1] - from[1]) < 6) ? 7 : 0),   // 圆点上有大事的红圈：名字写在圈外
       x = from[0] + dx + Math.sign(dx) * out + ax * w, y = from[1] + dy + Math.sign(dy) * out - h / 2;
      const b = [x - 2, y - 1, x + w + 2, y + h + 1];
      if (!(on && name === names[names.length - 1] && i === sides.length - 1) && lbls.some(q => b[1] < q[3] && q[1] < b[3] && b[0] - 9 < q[2] && q[0] < b[2] + 9)) continue;   // 和别的名字挨着写在一行，会被读成一个名字
      if (strict && !within(b.map(v => v * z), home)) continue;
      const last = !strict && name === names[names.length - 1] && i === sides.length - 1;
      if (!(on && last) && centres.some(([v, q]) => v !== u && !hidden.has(v) && (!top(u) || top(v)) && q[0] > b[0] - 9 && q[0] < b[2] + 9 && q[1] > b[1] - 5 && q[1] < b[3] + 5)) continue;   // 贴着别的圆点：会被认成那个圆点的名字
      if (!claim(b)) { if (on && last) taken.push(b); else continue; }   // 选中的一定要写；别的（都城也是）写不下就先不写，方框照画
      if (top(u)) capNames.push(b);
      lbls.push(b);
      label = `<text class="pname halo" font-size="${size}" text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + size * .36}">${name}</text>`;
      break place;
    }
    if (!label && !on && !capNow(u)) { unbox(u); return ''; }   // 都城没有地方写名字，方框也照画
    shown.push([...from, rank === 1 ? 14 : 8]);
    if (rank === 3 && !on) taken.push(dotBox(u.main));
    return `<a href="#${u.id}" class="${cls}" aria-label="${title(u).replace(/<rt>.*?<\/rt>|<[^>]+>/g, '')}，${seatWord()}${u.seat.name}，${u.now.say}">${dots}${label}${places}</a>`;
  }).reverse().join('') + (mine && performance.now() - pulseAt < 2500 ? (([x, y]) => `<circle class="pulse" cx="${x}" cy="${y}" r="12"/>`)(at(mine.p)) : '');

  if (!far && !era?.one && !era?.flat) nameStates();
  // 四周的族名不能压在别人的疆域上：字的四角和中心有一处落在某一片颜色里，就顺着离开疆域中心的方向往外挪，一次 25 公里
  const outside = (name, p, hw, hh) => { const r = realm && show.realm && !realm.rough && seen(), b = r?.bbox; if (!b) return p;
    const cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2, d = Math.hypot(p[0] - cx, p[1] - cy) || 1, ux = (p[0] - cx) / d, uy = (p[1] - cy) / d;
    for (let i = 0; i < 24; i++) { const q = [p[0] + ux * 25 * i, p[1] + uy * 25 * i];
      if (![[0, 0], [-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh], [-hw, 0], [hw, 0]].some(([dx, dy]) => r.states.some(s => probe.isPointInPath(s.path, q[0] + dx, q[1] + dy, 'evenodd')))) return q; }
    return p; };
  if (era && show.realm && k < 1.3) for (const [name, p0] of era.around) {
    const px = Math.min(26, Math.max(15, 60 * k)), w = px * name.length * 1.4, h = px * 1.1, [x, y] = at(outside(name, p0, w / 2 / k, h / 2 / k));
    if (!claim([x - w / 2, y - h / 2, x + w / 2, y + h / 2])) continue;
    // 有介绍的才是链接；没有的写得淡一些，不像能点
    const text = `<text class="halo t邻${noteOf(name) ? noted === name ? ' on' : '' : ' off'}" text-anchor="middle" x="${x}" y="${y + h * .3}" font-size="${px.toFixed(1)}">${name}</text>`;
    out.push(noteOf(name) ? `<a href="#${noteId(name)}" aria-label="${name}，看介绍"><rect class="hit" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6"/>${text}</a>` : text);
  }

  // 大事：点开的一件画出经过（到这一年为止的实，以后的淡）；没点开时，这一年正在发生的各标一个红圈和名字
  const ev = era && eventNow(), tag = (p, text, cls, href, short) => {
    const [x, y] = at(p), w = [...text].length * 14 + 6;
    const b = [[x + 14, y - 10, x + 14 + w, y + 10], [x - 14 - w, y - 10, x - 14, y + 10], [x - w / 2, y + 12, x + w / 2, y + 32], [x - w / 2, y - 32, x - w / 2 + w, y - 12], [x + 10, y + 10, x + 10 + w, y + 30], [x - 10 - w, y + 10, x - 10, y + 30], [x + 10, y - 30, x + 10 + w, y - 10], [x - 10 - w, y - 30, x - 10, y - 10]].find(free);
    if (!b && short) return tag(p, short, cls, href);   // 连年份写不下：只写地名
    const ring = `<circle class="evring ${cls}" cx="${x}" cy="${y}" r="11"/>`, t = b ? `<text class="tevent halo ${cls}" x="${b[0] + 3}" y="${b[3] - 5}">${text}</text>` : '';
    if (b) taken.push(b);
    out.push(href ? `<a href="#${href}" aria-label="${text}，看这件事">${ring}<circle class="hit" cx="${x}" cy="${y}" r="16"/>${t}</a>` : ring + t);
  };
  if (ev) {
    for (const [who, stops, y] of ev.routes || []) {
      const pts = stops.map(placeOf2).filter(w => w?.p).map(w => at(w.p));
      if (pts.length > 1) out.push(`<path class="route${y > year ? ' later' : ''}" marker-end="url(#arrow)" d="M${pts.map((p, i) => { const q = pts[i + 1] || pts[i - 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, cut = i === pts.length - 1 ? 13 : i ? 0 : 11; return [p[0] + (q[0] - p[0]) / d * cut, p[1] + (q[1] - p[1]) / d * cut].map(v => v.toFixed(1)).join(' '); }).join('L')}"><title>${who}，${y} 年</title></path>`);
    }
    const seenAt = new Map();
    for (const [y, a] of ev.steps || [[ev.y[0], ev.at]]) { const w = placeOf2(a); if (w?.p) (seenAt.get(w.name) || seenAt.set(w.name, { w, ys: [] }).get(w.name)).ys.push(y); }
    for (const { w } of seenAt.values()) { const [x, y] = at(w.p); taken.push([x - 12, y - 12, x + 12, y + 12]); }   // 先占住各个圈，名字才不会压在别的圈上
    for (const { w, ys } of seenAt.values()) tag(w.p, `${w.old || w.name} ${[...new Set(ys)].map(yr).join('、')}`, ys[0] > year ? 'later' : '', '', w.old || w.name);
  } else if (era) for (const e of eventsOf(era.id)) { const w = e.y[0] <= year && year <= e.y[1] && placeOf2(e.at); if (w?.p) tag(w.p, e.name, '', e.id); }

  for (const c of capsNow()) { const [cx, cy] = at(c.p); out.push(`${capMark(cx, cy)}<text class="place halo" x="${cx + 12}" y="${cy + 5}">${c.name}</text>`); }   // 都城一定画，不管旁边有什么字

  const word = (cls, text, x, y, w, h, extra = '', pad = cls.startsWith('t河') ? 9 : 0) => claim([x - w / 2 - pad, y - h / 2 - pad, x + w / 2 + pad, y + h / 2 + pad]) && out.push((t => cls === 't岸' ? t : `<a href="#nat-${text}" class="nat${citied === '~' + text ? ' on' : ''}" aria-label="${text}，看它旁边有哪些地方"><rect class="hit" x="${x - text.length * 8}" y="${y - 10}" width="${text.length * 16}" height="20" ${extra}/>${t}</a>`)(`<text class="halo ${cls}" text-anchor="middle" x="${x}" y="${y + h * .3}" ${extra}>${text}</text>`));
  if (realm && show.realm && k > .2) for (const { name, at: [x, y, ang] } of realm.rivers) {
    const [a, b] = at([x, y]), w = name.length * 13 + 6, c = Math.abs(Math.cos(ang * rad)), s = Math.abs(Math.sin(ang * rad));
    word('t河 han', name, a, b, w * c + 14 * s, w * s + 14 * c, `transform="rotate(${ang} ${a} ${b})"`);
  }
  if (show.nature) {
    for (const [name, kind, x, y, ang, k0, k1] of RELIEF) {
      if (k < k0 || k > k1) continue;
      const [a, b] = at([x, y]), px = kind === '地' ? 27 : 18, w = name.length * px;
      if (kind === '峰' || kind === '关') { if (claim([a - 7, b - 7, a + 12 + name.length * 13, b + 7])) out.push(`<path d="${kind === '峰' ? 'M0-6 6 5H-6Z' : 'M-5 5V-5H5V5'}" transform="translate(${a} ${b})" fill="${kind === '峰' ? '#5a3416' : 'none'}" stroke="${kind === '峰' ? '#fff' : '#5a3416'}" stroke-width="${kind === '峰' ? 1 : 2.4}"/><text class="halo t城" x="${a + 9}" y="${b + 4}">${name}</text>`); continue; }
      const c = Math.abs(Math.cos(ang * rad)), s = Math.abs(Math.sin(ang * rad));
      word('t' + kind, name, a, b, w * c + px * s, w * s + px * c, ang ? `transform="rotate(${ang} ${a} ${b})"` : '');
    }
    for (const [name, spots] of Object.entries(RIVER_NAMES)) {
      let last = null;
      for (const [x, y, ang] of [...spots].sort((p, q) => Math.hypot(p[0] - view.x, p[1] - view.y) - Math.hypot(q[0] - view.x, q[1] - view.y))) {
        const [a, b] = at([x, y]);
        if (last && Math.hypot(a - last[0], b - last[1]) < 420) continue;
        const w = name.length * 13 + 6, c = Math.abs(Math.cos(ang * rad)), s = Math.abs(Math.sin(ang * rad));
        if (word('t河', name, a, b, w * c + 14 * s, w * s + 14 * c, `transform="rotate(${ang} ${a} ${b})"`)) last = [a, b];
      }
    }
    // 图集画的古海岸和今天的海岸之间：今天是陆地，疆域没有涂到。就地写一句，免得看成画错了
    if (realm && show.realm && !realm.rough && seaNear && k > .55) for (const [x, y] of [[1527, -341], [1416, -506]]) if (!realm.states.some(s => probe.isPointInPath(s.path, x, y, 'evenodd')) && !probe.isPointInPath(seaNear, x, y, 'evenodd')) { const [a, b] = at([x, y]); word('t岸', '古海岸外，今为陆地', a, b, 9 * 12 + 4, 14); }
    for (const [name, x, y] of lakeNames) if (k > .75 || (k > .3 && /青海|洞庭|鄱阳|太湖/.test(name))) { const [a, b] = at([x, y]); word('t湖', name, a, b, name.length * 12 + 4, 14); }
  }
  if (show.city) for (const [name, x, y, rank] of CITIES) {
    if (k < [0, .3, .62, .95][rank]) continue;
    const [a, b] = at([x, y]);
    if (claim([a - 5, b - 7, a + 9 + name.length * 12, b + 7])) out.push(`<a href="#city-${name}" class="city${citied === name ? ' on' : ''}" aria-label="今${name}，看这里在各时期是什么"><rect class="hit" x="${a - 8}" y="${b - 10}" width="${20 + name.length * 12}" height="20" rx="5"/><rect class="sq" x="${a - 3}" y="${b - 3}" width="6" height="6"/><text class="halo t城" x="${a + 7}" y="${b + 4}">${name}</text></a>`);
  }
  const span = [1000, 500, 200, 100, 50, 20, 10].find(d => d * k < 140) || 10;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  // 重画会丢掉键盘焦点，记下来再还回去
  const focused = svg.contains(document.activeElement) && document.activeElement.getAttribute('href');
  $('keyDots').classList.toggle('nodots', !marks);   // 这一档一个圆点也没画：图例里不列圆点
  const all = (far ? marks + out.join('') : out.join('') + marks) + `<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="context-stroke"/></marker></defs><g class="bar" transform="translate(${left + 18} ${low - 18})"><path d="M0-6V0H${span * k / z}V-6"/><text class="place halo" x="${span * k / z + 8}" y="3">${span} 公里</text></g>`;
  svg.innerHTML = hant ? all.replace(/(>|aria-label=")([^<>"]+)/g, (_, a, b) => a + say(b)) : all;
  if (focused) svg.querySelector(`a[href="${focused}"]`)?.focus({ preventScroll: true });
  marksAt = view; svg.style.transform = ''; stale = false;
  // 放大进到里面、缩小退出来：名单跟着换
  if (era?.one && shownIn !== inside() && !(picked || zhou || noted || evented || citied || matches)) { shownIn = inside(); write('view', listView()); }
}
function draw() { drawLand(); drawMarks(); }
// 每帧最多重画一次：手指、鼠标和滚轮的事件比屏幕刷新密
let due = 0;
const soon = () => { due ||= requestAnimationFrame(t => { due = 0; if (coarse && fingers.size) glide(t); else draw(); }); };
// 手机来不及每帧重写名字：画面在动的时候，把写好的名字整层挪动、缩放，停下来再重写。
// 底图照样每帧重画；接连两帧都超过 50 毫秒，就连底图也整层挪动
const coarse = matchMedia('(pointer: coarse)').matches;
let landAt, marksAt, slow = 0, last = 0, stale = false;   // stale：资料栏换了内容，地图上的名字还是旧的
const shift = (el, was) => { el.style.transform = `translate(${(was.x - view.x) * view.k}px,${(was.y - view.y) * view.k}px) scale(${view.k / was.k})`; };
function glide(t) {
  shift(svg, marksAt);
  if (slow > 1) return shift(canvas, landAt);
  slow = last && t - last > 50 ? slow + 1 : 0; last = t;
  drawLand();
}

let anim;
function go(to) {
  to = clamp(to);
  cancelAnimationFrame(anim);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden || (to.k === view.k && to.x === view.x && to.y === view.y)) { view = to; draw(); return; }
  if (coarse && stale) draw();   // 换了时期或选了别的郡国：先照新的内容画一遍，再挪动
  const from = view, t0 = performance.now();
  last = 0;
  anim = requestAnimationFrame(function step(t) {
    const f = Math.min(1, Math.max(0, (t - t0) / 450)), e = 1 - (1 - f) ** 3, k = from.k * (to.k / from.k) ** e;
    view = f === 1 ? to : { k, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
    if (coarse && f < 1) glide(t); else draw();
    if (f < 1) anim = requestAnimationFrame(step);
  });
}
// 绕画面上一点缩放
function zoomed(f, px = cover() / 2 + W / 2, py = base() / 2) {
  const k = clamp({ ...view, k: view.k * f }).k, x = view.x + (px - W / 2) / view.k, y = view.y + (py - H / 2) / view.k;
  return clamp({ k, x: x - (px - W / 2) / k, y: y - (py - H / 2) / k });
}
// 现在该看哪里：郡国、州，或全国
// 图上的大名字（四边的族名、国名）在哪里：族名看它周围一大片，国名看这一国
const noteSpot = () => { const a = era?.around?.find(a => a[0] === noted), s = realm && seen().states?.find(s => s.name === noted); return a ? fit([a[1]], 1300) : s ? fit([s.at], s.r * 2.4) : null; };
function target() {
  const u = units.find(u => u.id === picked), p = groups.find(p => p.id === zhou), e = eventNow();
  if (citied) { const nat = citied[0] === '~' && natural(citied.slice(1)), c = CITIES.find(c => c[0] === citied); if (nat || c) return fit(nat ? nat.pts : [[c[1], c[2]]], 420); }   // 今城市、山、河、湖：到它那里去
  if (noted && noteSpot()) return noteSpot();
  if (e) { const pts = [e.at, ...(e.steps || []).map(s => s[1])].map(placeOf2).filter(w => w?.p).map(w => w.p); if (pts.length) return fit(pts, 500); }
  // 没有疆域图的时期，圆点挤在中原：先看圆点所在的一片，名字才写得下
  const pts = era && !realm ? units.flatMap(u => u.main ? [u.main.p] : []) : [];
  return u ? focus(u) : p ? focusZhou(p) : pts.length ? fit(pts, 320) : (home = whole());
}
let roamed = false;   // 自己拖过或缩放过，就不再替人重新取景
function resize() {
  ({ clientWidth: W, clientHeight: H } = $('map'));
  home = whole();
  cancelAnimationFrame(anim);
  view = clamp(roamed ? view : target());
  draw();
}
function fold(yes) {
  if (yes === document.body.classList.contains('folded')) return;
  document.body.classList.toggle('folded', yes);
  caption();
  $('fold').setAttribute('aria-expanded', !yes);
  home = whole();
  if (roamed) draw(); else go(target());
}
// 网址 # 后面可以是郡国、州、时期，或 y 加年份（没有资料的朝代），例如 #ba、#xihan、#y618
function pick() {
  clearTimeout(later); wait = null;
  const hash = decodeURIComponent(location.hash.slice(1)), y = hash.match(/^y(-?\d+)$/);
  const [nEra, nName] = hash.includes('~') ? hash.split('~') : [];   // 时期~名字：图上的大名字
  const evt = typeof EVENTS === 'undefined' ? null : EVENTS.rows.find(e => e.id === hash);
  const id = Object.keys(ERAS).find(id => id === (nEra || hash) || evt?.era === id || ERAS[id].units.some(u => u.id === hash) || [...ERAS[id].groups, ...(ERAS[id].snaps || []).flatMap(s => s.groups || [])].some(p => p.id === hash));
  if (y) { setYear(+y[1]); return; }
  const nat = hash.startsWith('nat-') && natural(hash.slice(4)) ? '~' + hash.slice(4) : '';   // 山、河、湖的一页和今城市的一页是一个做法，名字前加 ~
  if (nat || hash.startsWith('city-') && CITIES.some(c => c[0] === hash.slice(5))) { if (!era) setEra('sanguo');   // 直接打开今城市的网址：先到默认的时期
    keepView(); citied = nat || hash.slice(5); picked = zhou = noted = evented = ''; showPanel(); $('body').scrollTop = 0; roamed = false; return go(target()); }
  citied = '';
  const heavy = Object.keys(HEAVY).find(h => !ERAS[h] && (nEra || hash).split('-')[0] === h);
  if (heavy) return fetchEra(heavy, pick);
  if (hash && (!id || nName) && !loaded) { wait = pick; return; }   // 也许是还没载入的时期；介绍也在后来的资料里
  if (hash && !id) history.replaceState(null, '', location.pathname + location.search);
  const want = id || 'sanguo', same = era?.id === want;
  if (era?.id !== want) { setEra(want); if (periodOf(year)?.era !== want) mark(ERAS[want].at); }
  // 要看的州在另一张图上：换到那张图的年份
  const other = era.snaps?.find(s => s !== snapNow && ((s.groups || era.groups).some(g => g.id === hash) && !groups.some(g => g.id === hash) || era.units.some(u => u.id === hash && u.at && !u.at[snapNow.at] && u.at[s.at])));
  if (other) mark(other.at);
  keepView();
  const wasEv = evented; evented = evt?.id || '';
  if (evt && (year < evt.y[0] || year > evt.y[1])) mark(evt.y[0]);   // 看一件大事：先到它开始的那一年
  const u = units.find(u => u.id === hash), p = groups.find(p => p.id === hash);
  picked = u?.id || '';
  zhou = p?.id || (u ? zhouOf(u.zhou).id : '');
  const was = noted; noted = nName && noteOf(nName) ? nName : '';
  if (nName && !noted) history.replaceState(null, '', home0());
  showPanel();
  $('body').scrollTop = 0;
  if (same && (noted ? !noteSpot() : was && !picked && !zhou)) return draw();   // 介绍说的东西图上没有位置，或是关介绍：画面不动
  roamed = false;
  go(target());
}
const home0 = () => era && era.id !== 'sanguo' ? '#' + era.id : location.pathname + location.search;
// 选东西以前看的是哪里：第一次选的时候记下，放开时回去（中间自己拖过、缩放过，就留在原地）
let viewBefore = null;
const keepView = () => { if (!(picked || zhou || noted || evented || citied)) viewBefore = { ...view }; };
// 放开选中的东西：地方、国和州、今城市、山河湖、大事、图上的大名字，都是一个做法。点地图空白处和按 Esc 都走这里；画面不动，浏览器的后退能回到刚才选的
function letGo() {
  if (!(picked || zhou || noted || evented || citied)) return false;
  clearTimeout(later); history.pushState(null, '', home0()); picked = zhou = noted = evented = citied = ''; showPanel(); $('body').scrollTop = 0; mark(year);
  if (roamed) draw(); else { if (viewBefore) roamed = true; go(viewBefore || target()); }   // 没有自己动过图：回到选之前看的地方
  viewBefore = null;
  return true;
}
function clearPick() { clearTimeout(later); history.replaceState(null, '', era ? home0() : location.hash); const still = noted; const city = citied; picked = zhou = noted = evented = citied = ''; showPanel(); $('body').scrollTop = 0; if (still || city) return draw(); roamed = false; go(target()); }

// 进到一个朝代里面：放大到看得见各道，都城留在原处
$('view').addEventListener('click', e => { if (e.target.closest('#goin')) enter(); });
function enter() { const c = units.find(capNow)?.main, [px, py] = c ? at(c.p) : [cover() / 2 + W / 2, base() / 2]; fold(false); roamed = true; go(zoomed(least() * 1.3 / view.k, px, py)); }
$('in').onclick = () => { roamed = true; go(zoomed(1.6)); };
$('out').onclick = () => { roamed = true; go(zoomed(1 / 1.6)); };
$('china').onclick = () => { clearPick(); go(home); };
$('fold').onclick = () => fold(!document.body.classList.contains('folded'));
// 全屏：先收起资料栏，让地图铺满窗口；浏览器允许的话再真正全屏。退出后恢复原来的样子
let wide = false, before = false;
function full(on) {
  if (on === wide) return;
  if (on) before = document.body.classList.contains('folded');
  wide = on;
  caption();
  fold(on || before);
}
$('full').onclick = () => {
  if (wide) { if (document.fullscreenElement) document.exitFullscreen(); full(false); }
  else { full(true); document.documentElement.requestFullscreen?.().catch(() => {}); }
};
addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) full(false); });
for (const [id, key] of [['tRealm', 'realm'], ['tNature', 'nature'], ['tCity', 'city']]) if ($(id)) $(id).onclick = e => { show[key] = !show[key]; e.currentTarget.setAttribute('aria-pressed', show[key]); draw(); };
const bases0 = [...$('bases').querySelectorAll('button')];
function choose(name) {
  show.base = name;
  for (const b of bases0) b.setAttribute('aria-pressed', b.dataset.base === name);
  document.body.classList.toggle('pale', pale()); document.body.classList.toggle('sat', name === 'sat');
}
for (const b of bases0) b.onclick = () => { choose(b.dataset.base); view.k > most() ? go(view) : draw(); };   // 换到卫星图时放得太大：慢慢退到它的上限，不跳
choose(show.base);
svg.addEventListener('wheel', e => {
  e.preventDefault(); cancelAnimationFrame(anim); roamed = true;
  const r = $('map').getBoundingClientRect();
  view = zoomed(Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top); soon();
}, { passive: false });

// 一指或鼠标拖动，两指缩放
const fingers = new Map();
let moved = false;
svg.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); if (!fingers.size) { moved = false; last = 0; } fingers.set(e.pointerId, [e.clientX, e.clientY]); });
addEventListener('pointermove', e => {
  const was = fingers.get(e.pointerId);
  if (!was) return;
  const now = [e.clientX, e.clientY], other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
  if (!moved && !other && Math.hypot(now[0] - was[0], now[1] - was[1]) < 5) return;
  moved = roamed = true;
  fingers.set(e.pointerId, now);
  if (other) {
    const r = $('map').getBoundingClientRect(), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    view = zoomed(d(now, other) / Math.max(1, d(was, other)), (now[0] + other[0]) / 2 - r.left, (now[1] + other[1]) / 2 - r.top);
  } else view = clamp({ ...view, x: view.x - (now[0] - was[0]) / view.k, y: view.y - (now[1] - was[1]) / view.k });
  soon();
});
// 松手：挪动过的两层重画一遍
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (fingers.delete(e.pointerId) && !fingers.size && svg.style.transform) soon(); });
svg.addEventListener('dragstart', e => e.preventDefault());
svg.addEventListener('click', e => {
  if (moved) return e.preventDefault();
  // 点了郡国或州就是想看资料：收起的资料栏要打开。等链接先生效，再重画
  const a = e.target.closest('a');
  if (a?.dataset.enter) { e.preventDefault(); return enter(); }
  // 点在空白处：放开选中的东西，画面不动。拖动不算点
  if (!a) letGo();
  if (a) setTimeout(() => { fold(false); if (roamed && a.getAttribute('href') === location.hash) pick(); });
}, true);

/* ---------- 时间轴 ---------- */
const FIRST = PERIODS[0].from, LAST = PERIODS[PERIODS.length - 1].to;
const said = y => y < 0 ? `前 ${-y} 年` : `公元 ${y} 年`, brief = y => y < 0 ? `前${-y}` : y;
let year = ERAS.sanguo.at;
const periodOf = y => (era && PERIODS.find(p => p.era === era.id && p.from <= y && y <= p.to)) || PERIODS.findLast(p => p.from <= y);   // 起止年重叠时，算后一个朝代；正开着前一个朝代，就还算它
$('ages').innerHTML = PERIODS.map(p => `<button style="flex-grow:${Math.min(300, p.to - p.from)}" class="${p.era ? 'has' : ''}" title="${p.name}，${said(p.from)}到${said(p.to)}${p.era ? '' : '，还没有资料'}">${p.name}<small>${brief(p.from)}</small></button>`).join('') + '<div id="knob" role="slider" tabindex="0" aria-label="拖动选年份"></div>';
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
// 时间轴说明里的一句：这一年哪些国已经没了、哪些还没有（图上画灰斜线）。一行写不下太多，超过四个只写前三个和总数
const lostLine = y => { const all = era?.id === periodOf(y).era ? lostAt(y) : [], list = w => { const n = all.filter(x => x[1].word === w).map(x => x[0]); return n.length > 4 ? `${n.slice(0, 3).join('、')}等 ${n.length} ${/迁/.test(w) ? '处' : '国'}` : n.join('、'); }; const used = all.some(x => fate(x[0]).kind) ? `这一年的都城：${era.units.filter(u => fate(u.name)?.kind && !gone(u.name, y)).map(u => u.name + (fate(u.name).by ? `（${fate(u.name).by}说）` : '')).join('、') || '不详'}（年份是约数）；` : '';
  const rival = used.includes('说）');   // 两部书说法不同：只说都城，话才写得下；迁走和没迁来的看卡片
  return all.length ? `。<button type="button" id="lost" title="看各国的年份和出处">${rival ? used.slice(4, -1) : used}${rival ? '' : [['已亡', '这一年已亡'], ['一度被灭', '这一年被灭'], ['还没有', '还没有'], ['已迁走', '已迁走'], ['还没迁来', '还没迁来']].filter(([w]) => list(w)).map(([w, t]) => `${t}：${list(w)}`).join('；')}</button>` : ''; };
let lostKey = '';
// 只动时间轴本身：滑块、年份框、说明
function mark(y) {
  year = y;
  const p = periodOf(y), next = PERIODS[PERIODS.indexOf(p) + 1], drawn = snapOf(ERAS[p.era], y) || ERAS[p.era];
  cells.forEach((c, i) => PERIODS[i] === p ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'));
  knob.style.left = placeOf(y) + 'px';
  for (const [k, v] of [['valuemin', FIRST], ['valuemax', LAST], ['valuenow', y], ['valuetext', `${said(y)}，${p.name}`]]) knob.setAttribute('aria-' + k, say(String(v)));
  $('year').value = say(said(y));
  const cap = era?.id === p.era && lostAt(y).some(x => fate(x[0]).kind);   // 都城随年份变的时期：只说这一年的都城，话才写得下
  const where = y > p.to ? `${p.name}和${next.name}之间` : p.name;
  write('tell', p.era && !ERAS[p.era] ? `<b>${where}</b>。正在载入` : p.era ? `<b>${where}</b>。${cap ? '' : ERAS[p.era].whole ? `地图画的是${ERAS[p.era].when}${ERAS[p.era].undated ? '；' + ERAS[p.era].undated : ''}` : y === drawn.at ? drawn.when : `地图画的是${drawn.when}的样子，${(ERAS[p.era].gaps || []).filter(g => y >= g[0] && y <= g[1]).map(g => `<a href="#${p.era}">${g[2]}</a>，`).join('')}${ERAS[p.era].snaps?.some(s => s.from) ? `这一时期有几张图，${ERAS[p.era].snaps.filter(s => s.from > y).map(s => s.from).join('、') || '以后没有别的图'}${ERAS[p.era].snaps.some(s => s.from > y) ? ' 年起换下一张' : ''}` : ERAS[p.era].snaps ? '这一时期有几张图，用的是年份最近的一张' : '疆界不随年份变'}`}${cap ? lostLine(y).slice(1) : lostLine(y)}` : `<b>${where}</b>。还没有资料，只显示今天的山川`);
  const snap = era?.id === p.era && snapOf(era, y);
  if (snap && useSnap()) {   // 换一张图：各点落在哪一块要重算，图例和名单跟着换；选中的在这张图上没有，就放开
    const lost = (picked && !units.some(u => u.id === picked)) || (zhou && !groups.some(g => g.id === zhou));
    if (lost) { picked = zhou = ''; address(home0()); }
    caption(); if (loaded && (lost || (!picked && !zhou && !matches))) showPanel();
  }
  { const list = eventsOf(p.era), on = list.filter(e => e.y[0] <= y && y <= e.y[1]), next = list.find(e => e.y[0] > y), link = e => `<a href="#${e.id}">${e.name}</a>（${years(e)}）`;
    write('happen', list.length ? [on.length && `<b>这一年</b>${on.map(link).join('、')}`, next && `<b>下一件大事</b>${link(next)}`].filter(Boolean).join('　') : '');
    $('happen').hidden = !list.length; }
  for (const li of document.querySelectorAll('.steps li')) li.classList.toggle('later', +li.dataset.y > y);
  const key = era ? (evented ? y : '') + eventsOf(era.id).filter(e => e.y[0] <= y && y <= e.y[1]).map(e => e.id) + (snap ? snap.at : '') + units.filter(capNow).map(u => u.id) + capsNow().map(c => c.name) + (era.one ? oneName() : '') + lostAt(y).map(x => x[0] + x[1].word).join() : '';   // 灰掉的国变了、图换了才重画地图
  if (key !== lostKey) { lostKey = key; if (loaded) draw(); }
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
  units = era.units.filter(u => u.zhou);
  return true;
}
function setEra(id) {
  era = id ? prepare(id) : null;
  ({ units, groups, realm } = era || { units: [], groups: [], realm: null });
  snapNow = null; useSnap();
  picked = zhou = noted = evented = citied = ''; matches = null; $('q').value = ''; $('found').textContent = '';
  caption();
}
// 随时期、简繁和按钮状态变的几处文字
function caption() {
  write('intro', era ? era.intro : '这一段还没有资料');
  write('keyRealm', snapNow?.inner ? '整个疆域据现代图集。走近看到的各镇颜色是大概范围：把每一处算给离它最近的、查到今地的州，同一镇的并成一片；界线是推的，所以不画' : era?.extent ? '各王的颜色是大概范围：照今人名单里各王所领的秦郡拼的，郡界是推的，所以不画界线' : realm?.rough ? '那片颜色是大概的势力范围，据现代图集；史书没有写明疆界，所以不画界线' : realm ? `疆域是大致位置，据现代图集；四周族名是大致方位${era?.islets ? '。落在大国颜色里的小国画成一个带边的小圆片，旁边写着国名；圆片不是它的范围' + (realm.kinds['推'] ? '；虚线是推出来的界线' : '') : ''}` : era ? '史书没有写明疆界，所以没有画疆域' : '');
  $('keyDots').hidden = !era;
  if (era) { const w = era.rank?.words || {}; write('keyDots', [!era.caps && !era.capWord && w[1] && `<span><i class="k1"></i>${w[1]}</span>`, !era.caps && !(era.capZhou && era.groups.length === 1) && `<span><i></i>${w[2] || era.unit}</span>`, !era.caps && w[3] && `<span><i class="k3"></i>${w[3]}</span>`, era.caps && era.chief && era.chief !== 'all' && `<span class="cap">${capIcon}${era.chiefWord}</span>`, era.capWord && `<span class="cap">${era.chief || !era.capZhou ? capIcon : capIcon.replace('class="capi"', 'class="capi lesser"')}${era.capWord}</span>`, era.caps && `<span class="cap">${capIcon.replace('class="capi"', 'class="capi lesser"')}${era.chief === 'all' ? '各国的都城，中间是它的颜色' : '别国的都城，中间是它的颜色'}</span>`, era.caps && era.islets && '<span>只有国名、没有颜色：范围不详</span>', era.units.some(isYi) && '<span><i class="yi"></i>位置有几种说法，点开看</span>', (era.capital || !era.caps && !era.capWord && era.units.some(u => u.cap)) && '<span class="cap"><svg class="capk" viewBox="-9 -9 18 18" width="13" height="13" aria-hidden="true"><path d="M-7-7H7V7H-7Z" fill="#fff"/><path class="capm" d="' + CAP + '"/></svg>都城</span>', typeof MORE !== 'undefined' && MORE.fates.rows.some(f => f.era === era.id) && '<span><i class="k0"></i>淡的：这一年不在</span>', eventsOf(era.id).length && '<span class="cap"><i class="kev"></i>大事</span>'].filter(Boolean).join('')); }
  for (const a of ['aria-label', 'title']) $('fold').setAttribute(a, say(document.body.classList.contains('folded') ? '展开资料栏' : '收起资料栏'));
  $('who').textContent = say($('yearbox').hidden ? '查看详情' : '收起详情');
  $('fullText').textContent = say(wide ? '退出全屏' : '全屏');
  document.title = say(`千秋舆图 · ${era ? era.name : periodOf(year).name}`);
}
/* ---------- 这一年谁在位、用什么年号 ---------- */
// 名单在 data/shared/nianhao.js：每个政权的君主和年号各一行，起止是公历年。同一年里换了人、换了年号的，几个都列出来
const DIGIT = '零一二三四五六七八九';
const nth = n => n === 1 ? '元' : (n > 19 ? DIGIT[Math.floor(n / 10)] : '') + (n > 9 ? '十' : '') + (n % 10 ? DIGIT[n % 10] : '');
let FIRST_ERA_YEAR;   // 最早的年号是哪一年，名单载入以后才知道
// 一行里只写得下三个，主要朝代排在前面
const MAIN = '商 周 秦 西汉 新朝 更始 东汉 曹魏 蜀汉 孙吴 西晋 东晋 宋 齐 梁 陈 北魏 东魏 西魏 北齐 北周 隋朝 唐朝 武周 后梁 后唐 后晋 后汉 后周 北宋 南宋 辽朝 西夏 金朝 元朝 明朝 清朝'.split(' ');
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
function reignLine(y) {
  const all = reigning(y);
  if (!all.length && yearNote(y)) return yearNote(y).short;
  if (!all.length) return periodOf(y).name === '夏' ? '<b>夏</b> 出处只列了君主的先后，没有各人在位的年份' : '出处没有列这一年的君主和年号';
  // 一行里最多写三个政权，其余的点开看
  return all.slice(0, 3).map(r => `<button type="button" title="看这一年的君主、年号和出处"><b>${r.name}</b> ${r.rulers.map(k => k.x[0]).join('、') || (under(r) ? `${under(r)}（年号列在他名下）` : '出处没有列君主')}${r.eras.length ? ' · ' + [...new Set(r.eras.map(e => eraYear(e, y)))].join('、') : ''}</button>`).join('　') + (y < FIRST_ERA_YEAR ? '　这时还没有年号' : '') + (all.length > 3 ? `　另有 ${all.length - 3} 个政权` : '');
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
  <dl class="regs">${all.map(r => `<dt>${named(r.name)}</dt><dd>
    <p>${r.rulers.map(k => `<strong>${named(k.x[0])}</strong> <small>${k.x[4] ? '约 ' : ''}${span(k.x)}在位</small>`).join('；') || (under(r) ? `<strong>${under(r)}</strong> <small>出处把这一年的年号列在他名下，可是写他在位的年份不包括这一年，照原样列出</small>` : '<small>出处没有列这一年的君主</small>')}</p>
    ${r.rulers.map(k => face(k.x[0])).join('')}${emblems(r.name, y)}
    ${y < FIRST_ERA_YEAR ? '' : `<p>${r.eras.map(e => `<strong>${eraYear(e, y, named)}</strong> <small>${e.x[4]}</small>`).join('；') || '<small>出处没有列这一年的年号</small>'}</p>${r.eras.filter(e => benji(r, e)).map(e => `<p class="note">${e.x[0]}：${benjiSay(benji(r, e))}。</p>`).join('')}`}</dd>`).join('')}</dl>
  ${xia ? `<h3>夏</h3><p class="why">出处只列了 17 位君主的先后：${XIA_KINGS.names.join('、')}。没有各人在位的公历年份，不能说这一年是谁。</p>${evidence('', [[XIA_KINGS.src, XIA_KINGS.ev]])}` : ''}
  ${!all.length && !xia ? yearNote(y) ? `<p class="why">${yearNote(y).say}${badge(yearNote(y).grade)}</p>${evidence('', yearNote(y).ev)}` : '<p class="why">两份名单都没有列这一年的君主和年号。</p>' : ''}
  ${y < FIRST_ERA_YEAR ? `<p class="why">这时还没有年号，只数某王某年。${badge('有载')}</p>${evidence('', [[FIRST_ERA.src, FIRST_ERA.ev]])}` : ''}
  ${all.some(r => r.eras.length) ? `<p class="why">年号后面的“几年”是本站照公历年数的：起用的那一年算元年。${badge('推定')}年底年初改元的，和史书会差一年；一年里换年号的，几个都列出，后面是出处写的起讫月份。</p>` : ''}
  ${all.some(r => r.rulers.some(k => faces()[k.x[0]])) ? `<p class="why">${PORTRAITS.say}${badge(PORTRAITS.grade)}${PORTRAITS.copy}其余君主的画像还没有收。</p>${evidence('', PORTRAITS.ev)}` : ''}
  ${all.some(r => emblemsOf(r.name, y).some(e => e[6])) ? `<p class="why">${EMBLEMS.flag.say}${badge(EMBLEMS.flag.grade)}</p>${evidence('', EMBLEMS.flag.ev)}` : ''}
  ${lostAt(y).length && era.id === periodOf(y).era ? `<h3>${lostAt(y).some(x => fate(x[0]).kind) ? '这一年的都城' : '这一年的各国'}</h3>${lostAt(y).map(([n, g]) => `<p class="why"><b>${named(n)}</b> ${g.word}：${g.say}。${g.why || ''}${g.grade ? badge(g.grade) : ''}</p>${evidence('', g.ev)}`).join('')}<p class="note">${MORE.fates.say}</p>` : ''}
  ${all.some(r => r.name === '西楚') ? `<p class="why">${MORE.chuhan.say}${badge(MORE.chuhan.grade)}</p>${evidence('', MORE.chuhan.ev)}` : ''}
  ${all.some(r => r.rulers.some(k => k.x[4])) ? '<p class="why">出处在这些年份前写着“约”，不是确数，这里照出处写。</p>' : ''}
  <p class="note">君主和年号照抄 ${link('wNianhao')}和${link('wJunzhu')}的固定版本，一行对一行。只收了各政权自己的年号表：各朝境内其他势力的年号、起讫写着“？”的年号都没有收。汉武帝以前只有商、周、称王以后的战国七国、秦和西汉。春秋图上的诸侯国照抄 ${link('wZhuhou')}的固定版本，只收在位到前 770 年以后、起止年都写明的君主；一格里写了两种年份的，取前一种，另一种留在引文里。楚武王以前的楚君没有收。两汉、三国、两晋、隋的 153 个年号对过《汉书》《后汉书》《三国志》《晋书》《隋书》的纪传：136 个名字和年数都相符，12 个只对了名字，5 个没有找到；南北朝、唐和以后各朝的年号，以及各朝君主的在位年份，还没有对。名字上的拼音照今天辞书的通行读法，由脚本的词典给出，没有逐个引出处；读法没有把握的 9 个名字和带括号的名字没有注音。</p>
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
  setEra(id); mark(y);   // 换了时期再写一遍说明：哪些国已亡要按新时期算
  if (id) address(home0());
  showPanel(); $('body').scrollTop = 0;
  if (roamed) draw(); else go(target());
}
const jump = i => { setYear(ERAS[PERIODS[i].era]?.at ?? PERIODS[i].from); if (wait) wait = () => jump(i); };
cells.forEach((c, i) => { c.onclick = e => { if (!e.detail) jump(i); }; });   // 键盘按下；鼠标和手指在下面处理
let grip = null;
$('ages').addEventListener('pointerdown', e => {
  if (e.button) return;
  grip = { x: e.clientX, moved: e.target === knob, cell: cells.indexOf(e.target.closest('button')) };
  $('ages').setPointerCapture(e.pointerId);
  e.preventDefault(); knob.focus({ preventScroll: true });
});
$('ages').addEventListener('pointermove', e => {
  if (!grip || (!grip.moved && Math.abs(e.clientX - grip.x) < 4)) return;
  grip.moved = true; grip.to = e.clientX;
  grip.frame ||= requestAnimationFrame(() => { if (grip?.frame) dragTo(); });   // 每帧最多换一次年份
});
function dragTo() {
  grip.frame = 0;
  const y = yearAt(grip.to - $('ages').getBoundingClientRect().left + $('ages').scrollLeft);
  if (y !== year) setYear(y);
}
$('ages').addEventListener('pointerup', () => { if (grip?.frame) dragTo(); if (grip && !grip.moved && grip.cell >= 0) jump(grip.cell); grip = null; });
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
  if (!$('yearbox').hidden) { openYear(false); $('who').focus(); }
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
$('zi').onclick = () => {
  hant = !hant;
  try { localStorage.setItem('zi', hant ? '繁' : '简'); } catch { /* 存不了就算了 */ }
  language(); caption(); mark(year); showPanel(); draw();
};
language();

({ clientWidth: W, clientHeight: H } = $('map'));
home = whole();
mark(year);
pick();
resize();
new ResizeObserver(() => { knob.style.left = placeOf(year) + 'px'; }).observe($('time'));   // 时间轴变宽变窄（收起资料栏、改窗口、换字号）：滑块跟着挪
new ResizeObserver(() => { if ($('map').clientWidth !== W || $('map').clientHeight !== H) resize(); mark(year); }).observe($('map'));
// 手机先按 1280 宽排好再缩小，缩放比例定下来以后照新的像素数重画
let zoomedPage;
window.visualViewport?.addEventListener('resize', () => { clearTimeout(zoomedPage); zoomedPage = setTimeout(draw, 200); });

// 资料多的时期（index.html 里的 HEAVY）：第一次打开才载入，到了接着做 then。其余的资料没到齐就先等（arrived 会接着做）
const fetching = {};
function fetchEra(id, then) {
  if (ERAS[id]) return then();
  wait = () => fetchEra(id, then);
  if (!loaded || !HEAVY[id] || fetching[id]) return;
  fetching[id] = true;
  let left = HEAVY[id].length;
  for (const src of HEAVY[id]) { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = s.onerror = () => { if (!--left && ERAS[id]) { const t = wait; wait = null; t?.(); } }; document.head.append(s); }
}
// 第一幅图的底图到了，再载入其余的资料（index.html 里的 LATER）：一起下载，按次序执行，都到了就补上
function arrived() {
  loaded = true;
  if (typeof REGIMES !== 'undefined') FIRST_ERA_YEAR = Math.min(...REGIMES.flatMap(r => r.eras.map(e => e[1])));
  if (typeof RIVERS_NEAR !== 'undefined') for (const [w, d] of RIVERS_NEAR) trace(riverPaths[w], d);
  if (typeof COAST !== 'undefined') {
    seaNear = new Path2D(); seaFar = new Path2D(); seaNear.rect(...BOX); seaFar.rect(...BOX);
    for (const d of COAST) {
      trace(seaNear, d, true);
      // 远看用的：一格不到 1 公里时，4 公里以下的小岛不画，点也隔 0.8 公里才留一个，画起来快得多
      const p = []; let x = 0, y = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < d.length; i += 2) { x += d[i] / 10; y += d[i + 1] / 10; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (!p.length || Math.hypot(x - p[p.length - 1][0], y - p[p.length - 1][1]) > .8) p.push([x, y]); }
      if (Math.hypot(x1 - x0, y1 - y0) > 4 && p.length > 2) { p.forEach((q, i) => i ? seaFar.lineTo(...q) : seaFar.moveTo(...q)); seaFar.closePath(); }
    }
  }
  showYear();
  const then = wait; wait = null;
  if (then) return then();
  if (!era || picked || zhou || ERAS[era.id].notes) showPanel();   // 打开着的国或州：“更多情况”这时才到
  if (view.k >= .85) drawLand();   // 细河流近看才画
  drawMarks();   // 大名字的介绍到了，才是链接
}
base0().img.decode().catch(() => {}).then(() => {
  let left = LATER.length;
  if (!left) arrived();
  for (const src of LATER) { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = s.onerror = () => { if (!--left) arrived(); }; document.head.append(s); }
});
