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

const about = () => era.relics ? `<details class="plain"><summary>资料说明</summary>
  <p class="why"><strong>试做版，由 AI 整理，还没有人工核对。</strong>考古的话都照今人的词条，引文和词条的固定版本比对过；没有对过考古报告。五帝的话照《史记》和三家注。</p>
  ${Object.values(era.shared).map(s => `<p class="why">${s.say}${badge(s.grade)}</p>${evidence('', s.ev)}`).join('')}
  <p class="note">图上的今天海岸线和河流不是当时的样子：几千年里海平面和黄河、长江的河道都变过很多。遗址的坐标来自维基数据。</p>
</details>` : `<details class="plain"><summary>资料说明</summary>
  <p class="why"><strong>试做版，由 AI 整理，还没有人工核对。</strong>每个治所的今地都对过古书，绝大多数也对过今人的词条。引文已和维基文库、维基百科的固定版本比对过，没有对过古籍扫描本。${hant ? '古文照原书的繁体字，标点' : '古文已转成简体，标点'}为本站所加。</p>
  <p class="why">${badge('有载')} 单看所引的那句古书就能得出。${badge('推定')} 要多走一步或几步。${badge('异说')} 有两种以上带出处的说法，都列出来。</p>
  ${Object.entries(era.shared).filter(([key]) => key !== 'river' || realm).map(([, s]) => `<p class="why">${s.say}${badge(s.grade)}</p>${evidence('', s.ev)}`).join('')}
  ${era.extent ? `<p class="why">${era.extent.say}${badge(era.extent.grade)}</p>${evidence('', era.extent.ev)}<p class="why">${era.extent.left}</p><p class="why">${era.extent.unread}</p><p class="why">每个王领哪几个郡、出处怎么写，点开那个王看。</p>` : realm?.rough ? `<p class="why">史书没有画过疆界。图上那片颜色${badge('推定')}是照下面那本对照图集描的大概势力范围。图集上只有渐淡的颜色，没有边线；本站取颜色明显的地方，只画一片边缘模糊的颜色，不画界线，位置误差有几十公里。${era.around?.length ? '四周的族名照图集标的大致位置。' : ''}</p>` : realm ? `<p class="why">史书没有画过疆界。图上的疆域${realm.states.length > 1 ? era.flat ? '和国界' : realm.kinds['州'] ? '和州界' : '' : ''}${badge('推定')}是照下面那本对照图集描的大致范围，误差有十几公里${era.flat ? '' : '；郡界没有画'}。江苏和渤海西岸的线是图集画的当时的海岸，比今天靠内。${realm.states.some(s => s.name === '西域') ? '西域只画到图集的边框为止，不是到此为界。' : ''}四周的族名照图集标的大致位置。</p>` : ''}
  <p class="note">对照图集：${era.atlas}${era.extent ? '' : realm?.rough ? '那片颜色照它描绘，只作示意，图集的版权属于原作者。' : realm ? '疆域照它描绘，只作示意，图集的版权属于原作者。' : ''}治所的位置没有从图上读，只用它说明支持哪一说。圆点优先放在遗址上；查不到遗址坐标的，放在今天的市县，和古城会差几公里到几十公里。有几种说法的，平时只画${era.whole ? '列在最前的一说' : '对照图集支持的一说，图集没有表示的画列在最前的一说'}；点开后都画出来。</p>
  <p class="note">时间轴上的起止年：<a href="${SOURCES.wDynasty.site}${SOURCES.wDynasty.rev}" target="_blank" rel="noopener">${SOURCES.wDynasty.title}</a>${['wChunqiu', 'wZhanguo', 'wXichu', 'w95490509'].map(k => `、<a href="${SOURCES[k].site}${SOURCES[k].rev}" target="_blank" rel="noopener">${SOURCES[k].title}</a>`).join('')}。夏、商、西周的年份是夏商周断代工程推算的，学界还有争论。</p>
  <p class="note">地形：<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen / AWS Terrain Tiles</a>（SRTM、GMTED2010 由美国地质调查局提供，ETOPO1 由 NOAA 提供）。卫星图：<a href="https://s2maps.eu">Sentinel-2 cloudless</a>，EOX IT Services GmbH 制作（含修改过的哥白尼哨兵数据，2016 年），按 <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> 使用；本站改了投影，调亮并压缩过，大范围的颜色照 NASA Blue Marble 调过。河流：<a href="https://www.hydrosheds.org/products/hydrorivers">HydroRIVERS v1.0</a>（Lehner 和 Grill，2013），含 HydroSHEDS 数据 © World Wildlife Fund, Inc.。湖泊、山名、城市：Natural Earth（公有领域）；云南和四川的湖 © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap 贡献者</a>（ODbL）。坐标和部分山名：维基数据（CC0）。维基文库的整理和维基百科的引文：<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans">CC BY-SA 4.0</a>。完整声明见 <a href="NOTICE.txt">NOTICE.txt</a>。</p>
</details>`;

// 今地在今天的地图上：画了圆点的每一说各一组链接，位置和圆点相同。点了才打开别的网站
const MAPS = [
  ['Google 地图', (lat, lon) => `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`],
  ['高德地图', (lat, lon, name) => `https://uri.amap.com/marker?position=${lon},${lat}&coordsys=gps&name=${encodeURIComponent(name)}`],
  ['OpenStreetMap', (lat, lon) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=11/${lat}/${lon}`],
];
const mapLinks = u => { const spots = plotted(u); return spots.length ? `<div class="maps"><b>在今天的地图上看</b>${spots.map(s => `<p>${spots.length > 1 ? `一说${s.place}：` : ''}${MAPS.map(([name, url]) => `<a href="${url(s.lat, s.lon, s.place)}" target="_blank" rel="noopener noreferrer">${name}</a>`).join(' · ')}</p>`).join('')}<p class="note">打开的位置和图上的圆点相同，是遗址或今天市县的坐标，不是古城的确切位置。</p></div>` : ''; };
const seatWord = u => u?.tale ? '都城' : u?.of ? '治所' : era.seat || '治所';   // 国下面的州郡说“治所”
const title = u => u.king ? `${u.name === '西楚' ? `${named('西楚')}霸王` : named(u.name) + '王'} ${named(u.king)}` : named(u.name);
const capIcon = '<svg class="capi" viewBox="-9 -9 18 18" width="14" height="14" aria-hidden="true"><path d="M-7-7H7V7H-7Z" fill="#fff"/><path class="capm" d="M-7-7H7V7H-7Z M-4.2-4.2V4.2H4.2V-4.2Z M-2-2H2V2H-2Z"/></svg>';   // 名单里都城的记号，和地图上的一样
const kindOf = (e, u) => u.cap ? `都城（${u.cap.map(([a, b]) => a === b ? yr(a) : `${yr(a)}—${yr(b)}`).join('、')} 年）` : e.unit === '州府' ? (u.name.endsWith('府') ? '府' : '州') : e.unit;   // 这一处是什么：都城、府、州，不一律叫这个时期的单位名
// 加深一国的颜色，画它的都城方框。shortcut: 用 color-mix，2023 年以前的浏览器不认，方框会是黑的；要顾老浏览器时改成自己算
const shade = c => `color-mix(in srgb, ${c} 70%, #000)`;
const capIconOf = (tint, cls = '') => tint ? capIcon.replace('class="capm"', `class="capm" style="fill:${shade(tint)}"`) : cls ? capIcon.replace('class="capi"', `class="capi ${cls}"`) : capIcon;
const rows = units => `<ul class="rows">${units.map(u => `<li><a href="#${u.id}">${u.cap ? capIconOf(tintOf(u), chief(u) ? '' : 'lesser') : `<i class="${state(u)}"${era.flat && ownState(u) ? ` style="background:${colorOf(u)}"` : ''}></i>`}<b>${title(u)}</b><span>${u.tag ? u.tag + '，' : ''}${u.seat.name === u.name ? '' : `${seatWord(u)}${u.seat.name}，`}${u.now.say}</span></a></li>`).join('')}</ul>`;
const holdNow = name => notYet().find(g => g.who === name && g.color)?.color;   // 这一年占着别国图上一块地方的（前赵、前燕）
const ownState = u => holdNow(u.name) || realm?.states.some(s => s.name === u.name);   // 战国、春秋的大国：疆域图上有自己的一块
const colorOf = p => holdNow(p.name) || (realm && realm.states.find(s => s.name === p.name)?.color) || 'var(--main)';
function listView() {
  if (!era) return `<p class="why">这一段还没有资料，地图上只有今天的山川。</p><p class="why">已经做好的时期：</p><ul class="rows zhou">${PERIODS.filter(p => p.era).map(p => `<li><a href="#${p.era}"><i></i><b>${named(p.name)}</b><span>${ERAS[p.era]?.intro || ''}</span></a></li>`).join('')}</ul>`;
  if (matches) return rows(units.filter(u => matches.has(u.id))) + (found.length ? `<h3>大事</h3>${eventRows(found)}` : '');
  const happened = eventsOf(era.id).length ? `<p><button type="button" class="evall" data-events="${era.id}">大事 ${eventsOf(era.id).length} 件，排成一页看</button></p>` : '';
  const dyn = ERAS[era.id].notes?.find(n => n.dyn), intro = dyn ? `<p class="lead"><a href="#${noteId(dyn.names[0])}">${dyn.title}简介：起止、都城、制度、君主</a></p>` : '';
  if (era.relics) return relicList();
  if (era.flat) return intro + groups.filter(p => !p.du || unitsOf(p).some(u => !u.shut)).map(p => `<h3>${p.du ? named(p.name) : `<a href="#${p.id}">${named(p.name)}</a>`}</h3>${rows(unitsOf(p).filter(u => !u.of && !(p.du && u.shut)))}`).join('') + happened + about();
  // 一统的朝代远看是一片：资料栏也先说这一片（都城、大事），进去以后才列分区
  if (era.one && !inside()) return `${intro}<p class="lead">${[...units.filter(u => u.cap && (!u.whose || capNow(u))).map(u => [u.id, era.capital ? u.seat.name : u.name, u.cap, u.whose]), ...(era.capital || []).map(c => [capHref(c), c.name.replace(/^[京都]城/, ''), c.on])].sort((a, b) => (a[2]?.[0][0] || 0) - (b[2]?.[0][0] || 0)).map(([id, name, on, whose]) => `${whose || ''}都城${id ? `<a href="#${id}">${name}</a>` : name}${on ? `（${on.map(([a, b]) => a === b ? yr(a) : `${yr(a)}—${yr(b)}`).join('、')} 年）` : ''}`).join('；')}。</p><p><button id="goin" class="goin">进去看${era.one.part ? `${groups.filter(g => !g.du).length} 个${era.one.part}、` : snapNow && groups[1] && !era.plain ? groups.length - 1 + ' 个' + (snapNow.part || '分区') + '、' : ''}${era.plain ? units.filter(u => !u.cap && !u.shut).length : units.filter(u => !groups.some(g => g.du && g.name === u.zhou)).length} 个${era.unit} →</button></p>${happened}${about()}`;
  return `${intro}${era.lead ? `<p class="note">${era.lead}</p>` : ''}<ul class="rows zhou">${groups.map(p => `<li><a href="#${p.id}"><i style="background:${colorOf(p)}"></i><b>${named(p.name)}</b><span>${p.du ? `${p.count} 座` : `${unitsOf(p).filter(u => !u.shut).length} 个${era.unit}`}${p.cheng ? `，${p.cheng} ${era.city}` : ''}</span></a></li>`).join('')}</ul>${happened}${about()}`;
}
// 国和州的更多情况（data/shared/more.js）：照今人词条写的几句话，引文列在后面
// 各国的存亡（MORE.fates）。一个郡国算在哪个国名下：三国是它所在的国，春秋战国就是它自己
const stateOf = u => u.of ? stateOf(units.find(x => x.id === u.of)) : fate(u.zhou) ? u.zhou : u.name;   // 州、郡跟着它所属的国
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
  const list = unitsOf(p).filter(u => !u.of), sum = i => list.reduce((a, u) => a + (u.n[i] || 0), 0), blank = list.filter(u => u.n[2] === null).map(u => u.name), some = sum(3) > 0;
  return `<button class="back" id="back">← ${era.top}</button>
  <h2>${named(p.name)}</h2>
  ${some ? `<dl class="nums">${box(era.unit, list.filter(u => !u.shut).length)}${box(era.city, sum(1))}${box('人口', sum(3))}</dl>
  <p class="note">${era.city}数和人口是各${era.unit}相加${blank.length ? `，${blank.join('、')}原书没有记户口` : ''}。</p>` : ''}
  ${p.say ? `<p class="why">${p.say}</p>` : ''}${noteRows(p.rows)}${p.kings ? kingsOf(p) : ''}
  ${moreView(moreOf('zhou', p.name) || moreOf('states', p.name))}
  ${p.rows ? `<h3>${era.unit}</h3>` : ''}${rows(list.filter(u => !u.shut))}${list.some(u => u.shut) ? `<details><summary>${yr(year)} 年没有的 ${list.filter(u => u.shut).length} 个</summary>${rows(list.filter(u => u.shut))}</details>` : ''}
  ${p.text ? `<p class="text old">${esc(p.text)}</p>
  <p class="note"><a href="${SOURCES[p.src].site}${SOURCES[p.src].rev}" target="_blank" rel="noopener">${SOURCES[p.src].title}</a>。${p.note ?? (p.cheng ? '原书在每州末尾自己写的总数，和各郡国相加一致。' : '原书在这一州开头写的总数。')}</p>` : ''}`;
}
// 先后的都城：哪几年在哪里，点年份，图就到那一年
const movesView = u => !u.moves ? '' : `${u.move ? '' : '<p class="why">这一年它的都城在哪里，出处没有写清楚，图上没有画方框；下面写的是它后来的一座。</p>'}<h3>先后的都城</h3><ul class="steps moves">${u.moves.map(m => `<li${m === u.move ? ' class="on"' : ''}><button type="button" data-y="${m.y[0]}">${yr(m.y[0])}—${yr(m.y[1])} 年</button> ${m.seat.name}，${m.now.say}${m.say ? `。${m.say}` : ''}</li>`).join('')}</ul><details><summary>先后都城的出处</summary>${u.moves.map(m => evidence(`${m.seat.name}（${yr(m.y[0])}—${yr(m.y[1])} 年）`, m.ev)).join('')}</details>`;
// 远古：考古和传说分开列
const cultureId = name => noteId(name);
const spanOf = h => `约${yr(h.y[0])}—${yr(h.y[1])} 年`;
function relicList() {
  const H = typeof HOLDS === 'undefined' ? [] : HOLDS.yuangu, now = H.filter(h => cultureOn(h.who)), row = h => `<li><a href="#${cultureId(h.who)}"><i style="background:${h.color}"></i><b>${named(h.who)}</b><span>${spanOf(h)}，${h.where}</span></a></li>`;
  const tabs = `<div class="tabs" role="group" aria-label="看考古还是看传说"><button type="button" data-tale="" aria-pressed="${!tale}">考古挖到的</button><button type="button" data-tale="1" aria-pressed="${tale}">五帝的传说</button></div>`;
  return tabs + (tale ? `<p class="why">这些是古书里的故事，写下来的时候离故事里的年代已经有两千多年，到今天也没有挖出能证明的文字。图上的点只是古人认为在那里。</p>${rows(units)}`
    : `<h3>${said(year)}有过的文化</h3>${now.length ? `<ul class="rows zhou">${now.map(row).join('')}</ul>` : '<p class="why">这一年本站还没有收。</p>'}<details><summary>别的年代，另外 ${H.length - now.length} 个</summary><ul class="rows zhou">${H.filter(h => !now.includes(h)).map(row).join('')}</ul></details>`) + about();
}
$('view').addEventListener('click', e => { const b = e.target.closest('[data-tale]'); if (b && !!b.dataset.tale !== tale) { setTale(!tale); showPanel(); roamed = false; go(target()); } });
// 一处遗址，或一位传说里的帝王
const relicView = u => `<button class="back" id="back">← 远古</button>
  <h2>${named(u.name)}</h2>
  ${u.tale ? `<p class="why"><strong>这是传说，不是考古证实的事。</strong></p>` : `<p class="lead">${u.culture.map(c => `<a href="#${cultureId(c)}">${c}</a>`).join('、')}</p>`}
  <p class="gloss">${u.origin}</p>
  ${u.tale ? `<h3>古书说他的都城</h3><p class="fact"><strong>${named(u.seat.name)}</strong></p>` : ''}
  <h3>今天在哪</h3><p class="fact"><strong>${u.now.say}</strong>${badge(u.now.grade)}</p>${u.tale ? `<p class="why">${u.now.why}</p>` : ''}
  ${mapLinks(u)}
  ${evidence('出处', u.facts)}`;
function unitView(u) {
  if (era.relics) return relicView(u);
  const [li, cheng, hu, kou] = u.n, { seat, now, founded } = u, kin = units.filter(x => x.hold ? Object.values(x.hold).includes(u.id) : x.of === u.id), mine = kin.filter(x => !x.shut), shut = kin.filter(x => x.shut);   // 这个州的郡
  return `<button class="back" id="back">← ${u.of ? units.find(x => x.id === u.of).name : era.flat ? era.top : u.zhou}</button>
  <h2>${title(u)}</h2>
  ${u.shut ? `<p class="why"><strong>${yr(year)} 年没有它。</strong></p>` : ''}<p class="gloss">${u.origin}${li ? `在京城雒阳${ROAD[u.dir] || u.dir} ${num(li)} 里。` : ''}</p>
  ${mine.length ? `<h3>本站收了 ${mine.length} 个${era.sub || '郡'}</h3>${mine[0].sub ? [...new Set(mine.map(x => x.sub))].map(s => { const l = mine.filter(x => x.sub === s), at = l[0].subSeat; return `<h3>${s}</h3>${at ? `<p class="note">志里写的州治：<span class="old">“${at}”</span></p>` : ''}${rows(l)}`; }).join('') : rows(mine)}${shut.length ? `<p class="why">${yr(year)} 年没有的：${shut.map(x => `<a href="#${x.id}">${x.name}</a>`).join('、')}。</p>` : ''}<p class="note">${era.ofNote || ''}</p>` : ''}
  ${extentView(u)}${era.flat && !u.of ? fateView(stateOf(u)) + moreView(moreOf('states', u.name) || moreOf('zhou', u.name)) : ''}
  ${u.n.some(v => v !== null) ? `<dl class="nums">${box(era.city || '县', cheng)}${box('户', hu)}${box('人口', kou)}</dl>` : ''}
  <h3>${u.cap ? '都城' : seatWord(u)}</h3><p class="fact"><strong>${named(seat.name)}</strong>${badge(seat.sure ? '有载' : '推定')}</p>
  ${movesView(u)}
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
    ${evidence(`${u.cap ? '都城' : seatWord(u)}：${seat.name}`, seat.ev)}
    ${sound(u.name)}${seat.name === u.name ? '' : sound(seat.name)}
    ${founded ? `<p class="why">${founded.say}${badge(founded.grade)}</p>${evidence('', founded.ev)}` : ''}
  </details>`;
}
// 朝代的君主：照名单，只列在这一时期起止年里的
const kingsOf = n => {
  if (typeof REGIMES === 'undefined') return '';
  const p = PERIODS.find(p => p.era === era.id), list = n.kings[0] === '夏' ? null : REGIMES.filter(r => n.kings.includes(r.name)).flatMap(r => r.rulers.filter(x => x[2] >= p.from && x[1] <= p.to).map(x => ({ x, src: r.src, of: r.name })));
  const link = `<a href="${SOURCES.wJunzhu.site}${SOURCES.wJunzhu.rev}" target="_blank" rel="noopener">${SOURCES.wJunzhu.title}</a>`;
  if (!list) return `<h3>君主</h3><p class="why">${XIA_KINGS.names.join('、')}。</p><p class="note">照抄 ${link}，只有先后，没有各人在位的年份。</p>${evidence('', [[XIA_KINGS.src, XIA_KINGS.ev]])}`;
  return list.length ? `<h3>君主</h3><ul class="kings">${list.map(k => `<li><b>${named(titled(k.of, k.x[0]))}</b> <small>${k.x[4] ? '约 ' : ''}${span(k.x)}</small></li>`).join('')}</ul><p class="note">照抄 ${link}和年号表的固定版本，没有对过史书；名单里没有的不列。想看某一年是谁，把时间轴拖到那一年。</p><details><summary>名单原文</summary>${evidence('', list.map(k => [k.src, k.x[3]]))}</details>` : '';
};
const noteRows = l => (l || []).map(([h, text, grade, ev]) => `${h ? `<h3>${h}</h3>` : ''}<p class="why">${text}${grade ? badge(grade) : ''}</p>${ev ? evidence('', ev) : ''}`).join('');
function noteView(name) {
  const n = noteOf(name), s = n.near && SOURCES[n.near[0]];
  return `<button class="back" id="back">← ${era.top}</button>
  <h2>${named(n.title || name)}</h2>
  ${noteRows(n.rows)}
  ${n.kings ? kingsOf(n) : ''}
  ${era.relics && holdOf(name) ? (l => l.length ? `<h3>本站标了位置的遗址</h3>${rows(l)}` : '')(era.units.filter(u => u.culture?.includes(name))) : ''}
  ${n.dyn ? `<h3>图上画的是什么</h3><p class="why">${$('keyRealm').textContent}。${era.whole ? `地图画的是${era.when}` : `图上是${(snapOf(era, year) || era).when}的样子`}。</p><p class="note">对照图集：${era.atlas}</p><p class="note">${era.unit}都在名单里：点左上角的“← ${era.top}”回去看。</p>` : ''}
  ${s ? `<p class="text">${esc(n.near[1])}</p><p class="note">今人的说法，照抄<a href="${s.site}${s.rev}" target="_blank" rel="noopener">${esc(s.title)}</a>开头的一句。说的是它前后的整个历史，不专指${era.name}这一段。</p>
  <p class="note">图上只照对照图集写了它的大概方位，没有画它的范围，也没有查它的都城。</p>` : ''}`;
}
