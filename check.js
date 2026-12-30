// node check.js            查数据是否齐全、数字是否和原文一致
// node check.js --online   再联网查：每句引文是否真在那个固定版本里，坐标是否和维基数据一致
const fs = require('fs'), path = require('path');

// 照网页里的次序读：后面的时期会用到前面的
if (!require('./tools/stamp.cjs').ok()) console.log('提醒：改过文件，推送以前要跑 node tools/stamp.cjs，不然访客会新旧混用');
const files = [...fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').matchAll(/"data\/([^"?]+)[^"]*"/g)].map(m => m[1]);
const { SIMPLE, SOURCES, PERIODS, ERAS, PINYIN, PINYIN_EV, PINYIN_UNSURE, REGIMES, XIA_KINGS, FIRST_ERA, PORTRAITS, EMBLEMS, MORE, BENJI, AROUND, EVENTS, MOVES, HOLDS } = new Function(
  files.map(f => fs.readFileSync(path.join(__dirname, 'data', f), 'utf8')).join('\n') + '\nreturn { SIMPLE, SOURCES, PERIODS, ERAS, PINYIN, PINYIN_EV, PINYIN_UNSURE, REGIMES, XIA_KINGS, FIRST_ERA, PORTRAITS, EMBLEMS, MORE, BENJI, AROUND, EVENTS, MOVES, HOLDS };')();

const errors = [];
const need = (ok, msg) => { if (!ok) errors.push(msg); };
const GRADES = ['有载', '推定', '异说', '不详'];

// 页面的脚本写错一个括号，整页就是白的，而上面只读了数据：src、map、data 里每个脚本都编译一遍（不运行）
for (const dir of ['src', 'map', 'data']) for (const f of fs.readdirSync(path.join(__dirname, dir), { recursive: true }).filter(f => f.endsWith('.js'))) {
  try { new (require('vm').Script)(fs.readFileSync(path.join(__dirname, dir, f), 'utf8')); } catch (e) { need(false, `${dir}/${f} 写错了，页面会打不开：${e.message}`); }
}

function toNumber(han) {
  const digit = '零一二三四五六七八九', unit = { 十: 10, 百: 100, 千: 1000 };
  let total = 0, section = 0, last = 0;
  for (const c of han) {
    if (c === '萬') { total += (section + last || 1) * 10000; section = last = 0; }
    else if (unit[c]) { section += (last || 1) * unit[c]; last = 0; }
    else last = digit.indexOf(c);
  }
  return total + section + last;
}
// 点开才载入的时期（HEAVY）：写着 addEra 的那一份要排最后。它先到的话，拖着时间轴载入时会存下一份没有疆域的，一直没有颜色
for (const [, id, list] of fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').match(/const HEAVY = (\{.*?\});/)[1].matchAll(/(\w+): \[([^\]]*)\]/g)) {
  const files = JSON.parse(`[${list}]`), adds = files.filter(f => fs.readFileSync(path.join(__dirname, f), 'utf8').includes(`addEra('${id}'`));
  need(adds.length === 1 && adds[0] === files.at(-1), `${id}：index.html 的 HEAVY 里，写着 addEra 的那一份要排最后`);
}
// 文言文对照（data/text/wenyan/，打开文言才载入）：每个列出的时期有一份；一句对一句，数字、句末的标点、等级的字样两边要一样
const WENYAN = require('./data/text/wenyan/rules.js');
const wenEras = JSON.parse(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').match(/WENYAN_ERAS = (\[[^\]]*\])/)[1]);
for (const id of wenEras) new Function('WENYAN', fs.readFileSync(path.join(__dirname, 'data', 'text', 'wenyan', id + '.js'), 'utf8'))(WENYAN);
{
  const nums = t => (t.match(/\d[\d,.]*/g) || []).join(' '), grades = t => (t.replace(/未详/g, '不详').match(/有载|推定|异说|不详/g) || []).join(' ');
  for (const [where, rows] of [['共用', WENYAN.same], ...wenEras.map(id => [id, WENYAN.eras[id] || []])]) {
    need(rows.length, `文言 ${where}：没有对照`);
    for (const [a, b] of rows) if (a instanceof RegExp) need(['string', 'function'].includes(typeof b) && a.source.startsWith('^') && a.source.endsWith('$'), `文言 ${where}：句式 ${a} 要从头到尾匹配整句`); else need(a && b && nums(a) === nums(b) && grades(a) === grades(b) && (/[。；]$/.test(a) ? a.slice(-1) === b.slice(-1) : !/[。；]$/.test(b)) && !/[。；]./.test(a), `文言 ${where}“${a}”：数字、等级或句末标点和白话不一样，或一行不止一句`);
  }
  need(WENYAN.say('在京城雒阳以北 120 里。汉高帝设置。', 'donghan') === '在京师雒阳北 120 里。汉高帝置。' && WENYAN.say('建武十五年（39 年）改名。', '') === '建武十五年（公元 39 年）更名。' && WENYAN.say('没有对照的话。', '') === '没有对照的话。', '文言：规则换出来的不对');
}
need(files.length + 1 + wenEras.length === fs.readdirSync(path.join(__dirname, 'data'), { recursive: true }).filter(f => f.endsWith('.js')).length, 'data 里的文件和网页引用的对不上');
need(toNumber('百八萬六千四十九') === 1086049 && toNumber('千九百九十') === 1990 && toNumber('萬七千三百五十二') === 17352, '数字换算自检失败');

const hanOnly = s => s.replace(/[^\p{Script=Han}\d]/gu, '');
const NUM = '[一二三四五六七八九十百千萬]+';
const quotes = [];
const addEvidence = (where, ev) => {
  need(ev?.length, `${where}：没有出处`);
  for (const [src, quote] of ev || []) {
    need(SOURCES[src], `${where}：没有登记的出处 ${src}`);
    quotes.push({ where, src, quote });
  }
};

for (const p of PERIODS) {
  quotes.push({ where: `时间轴 ${p.name}`, src: p.src || 'wDynasty', quote: p.ev });
  const years = [...p.ev.matchAll(/(前?)(\d+)年/g)].map(m => (m[1] ? -1 : 1) * m[2]);
  need(p.open ? years[0] === p.from : String(years) === String([p.from, p.to]), `时间轴 ${p.name}：起止年和引文不符`);
  need(!p.era || (ERAS[p.era] && ERAS[p.era].at >= p.from && ERAS[p.era].at <= p.to), `时间轴 ${p.name}：地图的年份不在这个朝代里`);
}
// 君主和年号：每一行的引文就是出处里的那一行，起止年要和引文里写的一致；年号不能早于出处说的第一个年号
const yearsIn = q => [...q.matchAll(/(前?)(\d+)年/g)].map(m => (m[1] ? -1 : 1) * m[2]);
const firstEra = yearsIn(FIRST_ERA.ev)[0];
quotes.push({ where: '第一个年号', src: FIRST_ERA.src, quote: FIRST_ERA.ev }, { where: '夏的世系', src: XIA_KINGS.src, quote: XIA_KINGS.ev });
need(firstEra === -140 && XIA_KINGS.names.length === XIA_KINGS.ev.split('……').length, '第一个年号或夏的世系和引文不符');
for (const r of REGIMES) for (const [kind, list] of [['君主', r.rulers], ['年号', r.eras]]) for (const [name, from, to, quote, more, under, head] of list) {
  if (kind === '年号' && under) { need(head, `${r.name}年号 ${name}：没有写列在谁名下的那一行`); quotes.push({ where: `${r.name}年号 ${name} 列在谁名下`, src: r.src, quote: head }); }
  const where = `${r.name}${kind} ${name}`, ys = yearsIn(kind === '君主' ? quote.replace(/^.*在位：/, '') : more);
  quotes.push({ where, src: r.src, quote });
  need(SOURCES[r.src] && name && from <= to && ys.some((y, i) => y === from && (ys[i + 1] ?? y) === to), `${where}：起止年和引文不符`);
  need(kind === '君主' || (from >= firstEra && hanOnly(quote).includes(hanOnly(more).slice(0, 4))), `${where}：年号早于第一个年号，或起讫时间不在引文里`);
  need(kind === '年号' || !more || /约|約|左右/.test(quote), `${where}：标了“约”，引文里没有`);
}
// 国和州的更多情况：名字要在那几个时期里有，每句话后面要有引文
// 对过本纪的年号：名单里要有这一行；相符的至少一条引文，没有找到的不带引文
for (const [reg, name, from, kind, n, ev] of BENJI) { need(REGIMES.some(r => r.name === reg && r.eras.some(e => e[0] === name && e[1] === from)) && (kind === '没有' ? !ev.length : ev.length && ['相符', '名字'].includes(kind)) && (kind === '相符') === (n > 0), `本纪核对 ${reg}${name}：名单里没有这一行，或结果和引文对不上`); if (ev.length) addEvidence(`本纪核对 ${reg}${name}`, ev); }
// 政权、君主、年号的名字：有拼音，或在待查的名单里；带括号、斜线、缺字的不注音
for (const r of [...REGIMES, ...MORE.reigns]) for (const s of [r.name, ...r.rulers.map(k => k[0]), ...r.eras.map(e => e[0])]) need(PINYIN[s] ? PINYIN[s].split(' ').length === [...s].length : PINYIN_UNSURE.includes(s) || /[（/□]/.test(s), `${s}：没有拼音，也不在待查的名单里`);
for (const r of MORE.reigns) for (const k of r.rulers) { need(k[1] <= k[2] && SOURCES[r.src], `补的君主 ${k[0]}：年份或出处不对`); addEvidence(`补的君主 ${k[0]}`, [[r.src, k[3]]]); }
need(MORE.chuhan.say && MORE.chuhan.grade, '楚汉君主的说明不全'); addEvidence('楚汉君主的说明', MORE.chuhan.ev);
for (const n of MORE.years) { need(n.y >= PERIODS[0].from && n.short && n.say, `年份 ${n.y} 的说明不全`); addEvidence(`年份 ${n.y}`, n.ev); }
// 楚汉各王的大概范围：王要在名单里，秦郡要对得上而且有圆点，每个王都有引文
for (const [id, e] of Object.entries(ERAS)) if (e.extent) {
  need(e.extent.say && e.extent.left && e.extent.unread && e.extent.grade, `${id}：范围的说明不全`); addEvidence(`${id} 范围的说明`, e.extent.ev);
  for (const r of e.extent.rows) {
    need(e.units.find(u => u.name === r.name) && r.of.length && r.of.every(n => ERAS.qin.units.find(u => u.name === n)?.now.spots[0]), `${id} 范围 ${r.name}：名单里没有这个王，或秦郡对不上`);
    addEvidence(`${id} 范围 ${r.name}`, r.ev);
  }
}
// 哪一年谁占着哪里（data/holds）：每一家都有话、有等级、有引文，年份在那个时期里；图上的范围（map/realm/gains.js）和它对得上，改了资料要重新生成
// 各国里面分的州（map/realm/parts.js）：州名都在名单里
{
  const { GAINS, PARTS } = new Function(['gains', 'parts', ...fs.readdirSync(path.join(__dirname, 'map', 'realm', 'gains')).map(f => 'gains/' + f.slice(0, -3))].map(f => fs.readFileSync(path.join(__dirname, 'map', 'realm', f + '.js'), 'utf8')).join('\n') + '\nreturn { GAINS, PARTS }')();   // 点开才载入的时期各有一份（map/realm/gains/）
  for (const [id, list] of Object.entries(HOLDS)) {
    const p = PERIODS.find(p => p.era === id), last = Math.max(p.to, ...(ERAS[id].one?.alt || []).map(x => x[1]));   // 新到 23 年，24 年是更始，也用这张图
    for (const h0 of list) for (const h of h0.maps ? Object.entries(h0.maps).map(([snap, areas]) => ({ ...h0, snap: +snap, areas })) : [h0]) {
      const name = `占地 ${id} ${h.who || h.areas[0][2]}`;
      need(!h.who || h.say && GRADES.includes(h.grade), `${name}：没有说明或等级`);
      need(h.ev?.length, `${name}：没有引文`); addEvidence(name, h.ev);
      for (const [a, b, units] of h.areas) need((a === null || a >= p.from) && b > (a ?? p.from) && (b <= last + 1 || b === 9999) && units.length, `${name} ${a}—${b}：年份不对`);
      need(!h.snap || ERAS[id].snaps?.some(s => s.at === h.snap), `${name}：没有 ${h.snap} 年的图`);
      if (id === 'yuangu') need(h.where && h.y?.[0] < h.y?.[1] && (h.areas[0][0] ?? h.y[0]) === h.y[0] && (h.areas[0][1] === h.y[1] || h.areas[0][1] === 9999 && h.y[1] > p.to), `${name}：起止年或地区不对`);
      need(!h.who || list.filter(x => x.who === h.who).length === 1, `${name}：同一家写了两遍`);
    }
    // 一段可以再分成几段（碎块补给谁会变），但不能超出资料里的年份；资料里每家最后一年，图上也要有
    const spans = (h, g) => h.areas || h.maps[g.snap] || [];
    need(GAINS[id]?.every(g => list.some(h => h.who === g.who && spans(h, g).some(([a, b]) => (a ?? -9999) <= (g.from ?? -9999) && g.y <= b || a === g.y || b === g.y) && GAINS[id].some(x => x.who === g.who && x.snap === g.snap && x.y === Math.max(...spans(h, g).map(s => s[1]))))), `占地 ${id}：map/realm/gains.js 和资料对不上，请重跑 tools/map/gains.py`);
  }
  for (const [key, { parts }] of Object.entries(PARTS)) { const e = ERAS[key.replace(/\d+$/, '')], known = new Set(e.units.flatMap(u => [u.name, u.sub])); for (const p of parts) need(known.has(p.name) && p.rings.length, `分州 ${key} ${p.name}：名单里没有这个州`); }
}
// 各国的存亡：国名要在那个时期里，年份要落在那个时期里，每一条都有引文
need(MORE.fates.say, '存亡的说明不全');
for (const f of MORE.fates.rows) {
  const e = ERAS[f.era], p = PERIODS.find(p => p.era === f.era), inside = y => p && y >= p.from && y <= p.to + 60;
  need(e && [...e.units, ...e.groups, ...(e.notes || []).flatMap(n => n.names.map(name => ({ name })))].some(x => x.name === f.name), `存亡 ${f.era} ${f.name}：那个时期里没有这个国`);
  need(f.from || f.to || f.gaps || f.note, `存亡 ${f.name}：一条也没有`);
  for (const [k, on] of [['won', f.to], ['was', f.from], ['held', f.gaps]]) if (f[k]) need(on && [...e.units, ...e.groups, ...(e.notes || []).flatMap(n => n.names.map(name => ({ name }))), ...Object.values(ERAS).flatMap(e => e.one || []), ...(HOLDS[f.era] || []).map(h => ({ name: h.who }))].some(x => x.name === f[k]), `存亡 ${f.name}：${k} 写的“${f[k]}”不在那个时期里，或没有对应的年份`);
  for (const [y, text, ev, grade] of [f.from, f.to].filter(Boolean)) { need(inside(y) && text && ev.length && (!grade || ['推定', '异说'].includes(grade)), `存亡 ${f.name} ${y}：年份不在这个时期，或没有写明`); addEvidence(`存亡 ${f.name} ${y}`, ev); }
  for (const [a, b, text, ev] of f.gaps || []) { need(a <= b && inside(a) && text && ev.length, `存亡 ${f.name} ${a}：年份不对`); addEvidence(`存亡 ${f.name} ${a}`, ev); }
  if (f.note) { need(f.note[0] && f.note[1].length, `存亡 ${f.name}：附注不全`); addEvidence(`存亡 ${f.name} 附注`, f.note[1]); }
}
for (const [kind, list] of [['国', MORE.states], ['州', MORE.zhou]]) for (const g of list) {
  const eras = g.only || [...(kind === '国' ? ['chunqiu', 'zhanguo'] : ['donghan', 'xihan']), ...(g.eras || [])];
  const found = eras.filter(e => [...ERAS[e].units, ...ERAS[e].groups].some(x => g.names.includes(x.name)));
  need(SOURCES[g.src]?.rev && g.facts[0][0] && found.length && (g.only || g.eras || []).every(e => found.includes(e)), `更多情况 ${g.names[0]}：没有出处，或那几个时期里没有这个${kind}`);
  for (const [, quote] of g.facts) quotes.push({ where: `更多情况 ${g.names[0]}`, src: g.src, quote });
}
// 画像：君主要在名单里，图要在 media/portraits/ 里，表里那一行要在出处里
addEvidence('画像', PORTRAITS.ev);
for (const [name, [file, rev, quote]] of Object.entries(PORTRAITS.of)) {
  need(REGIMES.some(r => r.rulers.some(k => k[0] === name)) && rev > 0 && fs.existsSync(path.join(__dirname, 'media', 'portraits', file)), `画像 ${name}：名单里没有这位君主，或没有图`);
  quotes.push({ where: `画像 ${name}`, src: PORTRAITS.src, quote });
}
need(fs.readdirSync(path.join(__dirname, 'media', 'portraits')).length === Object.keys(PORTRAITS.of).length, 'portraits 里的图和 data/shared/portraits.js 对不上');
// 旗帜和本国文字的国号：政权要在名单里，图要在 media/emblems/ 里，引文要在出处里
addEvidence('旗帜', EMBLEMS.flag.ev);
for (const [name, file, rev, , src, quote, from, to] of EMBLEMS.rows) {
  need(REGIMES.some(r => r.name === name) && fs.existsSync(path.join(__dirname, 'media', 'emblems', file)) && (rev > 0 || EMBLEMS.text[file]) && (from === undefined || from <= to), `旗帜和国号 ${name}：名单里没有这个政权，或没有图`);
  addEvidence(`旗帜和国号 ${name}`, [[src, quote]]);
}
need(fs.readdirSync(path.join(__dirname, 'media', 'emblems')).length === EMBLEMS.rows.length, 'emblems 里的图和 data/shared/emblems.js 对不上');
// 一个时期有几张图的：每张的年份都在这个朝代里，平时用的那一张（at）要在其中
for (const [id, e] of Object.entries(ERAS)) if (e.snaps) { const p = PERIODS.find(p => p.era === id); need(e.snaps.every(s => s.at >= p.from && s.at <= p.to && s.when && s.say && (!s.from || s.from > p.from && s.from <= s.at)) && e.snaps.some(s => s.at === e.at && s.when === e.when), `${id}：几张图的年份不对`); }
// 图上的大名字（data/shared/notes.js）：朝代的介绍、十道、西域等，引文都要有出处；名字不能和这一时期的国、州重名
for (const [id, e] of Object.entries(ERAS)) for (const n of e.notes || []) {
  need(n.names?.length && n.rows?.length, `${e.name} 的介绍：缺名字或内容`);
  need(!n.names.some(x => e.groups.some(g => g.name === x) || e.units.some(u => u.name === x)), `${e.name} 的介绍 ${n.names}：和国、州重名`);
  need(!n.dyn || (n.title && n.kings?.every(k => k === '夏' || REGIMES.some(r => r.name === k))), `${e.name} 的介绍：朝代要有标题，君主名单要对得上`);
  for (const [, text, grade, ev] of n.rows) { need(text && (ev ? GRADES.includes(grade) : !grade), `${e.name} 的介绍 ${n.names[0]}：有引文才标等级`); if (ev) addEvidence(`${e.name} 的介绍 ${n.names[0]}`, ev); }
}
// 大事（data/shared/events.js）：年份在那个时期里，地点是那个时期的州府或带维基数据坐标的今地，每句话有出处
addEvidence('大事收哪些', EVENTS.basis.ev);
const eventSpots = [];
for (const e of EVENTS.rows) {
  const era = ERAS[e.era], p = PERIODS.find(p => p.era === e.era), where = `大事 ${e.name}`;
  const place = a => { if (!a) return; if (typeof a === 'string') return need(era?.units.some(u => u.id === a), `${where}：没有 ${a} 这个州府`); need(a.place && a.wd && a.lon !== undefined, `${where}：今地要有名字、坐标和维基数据编号`); eventSpots.push(a); };
  need(era && p && /^[a-z]+-e-[a-z0-9]+$/.test(e.id) && e.id.startsWith(e.era + '-e-'), `${where}：编号或时期不对`);
  need(!Object.values(ERAS).some(x => x.units.some(u => u.id === e.id) || x.groups.some(g => g.id === e.id)) && EVENTS.rows.filter(x => x.id === e.id).length === 1, `${where}：编号和别的重了`);
  need(e.name && e.what && e.then && e.y?.length === 2 && e.y[0] <= e.y[1] && p && e.y[0] >= p.from && e.y[1] <= p.to, `${where}：要有名字、经过、后来和这个时期以内的起止年`);
  addEvidence(where, e.ev); place(e.at);
  for (const [y, a, say, src, quote] of e.steps || []) { need(y >= e.y[0] && y <= e.y[1] && say, `${where} ${y}：年份要在这件事的起止年里`); addEvidence(`${where} ${y}`, [[src, quote]]); place(a); }
  for (const [who, stops, y] of e.routes || []) { need(who && stops.length > 1 && y >= e.y[0] && y <= e.y[1], `${where}：路线要有名字、两个以上的地点和年份`); stops.forEach(place); }
}
for (const [id, e] of Object.entries(ERAS)) for (const c of [e.capital || []].flat()) need(c.name && isFinite(c.lon) && isFinite(c.lat), `${id}：时期的都城要有名字和经纬度`);
// 做完了的时期（solid）：要有都城、里面的分区、大事，缺一样就不算通过；别的时期缺什么，在最后列出来
const lacks = Object.entries(ERAS).filter(([, e]) => !e.relics).map(([id, e]) => [e, [!(e.capital || e.caps || e.capZhou || e.units.some(u => u.cap)) && '都城', !(e.groups.length > 1 && e.units.length > 20 || e.extent?.rows.length > 1 || e.nopart) && '分区', !EVENTS.rows.some(x => x.era === id) && '大事'].filter(Boolean)]).filter(([, l]) => l.length);
for (const [e, l] of lacks) need(!e.solid, `${e.name} 标了做完，可是还缺：${l.join('、')}`);
// 迁过都的国：国要在名单里，各段年份先后不重叠，每段有出处；每段的都城都要有位置
for (const [id, l] of Object.entries(MOVES)) { const u = Object.values(ERAS).flatMap(e => e.units).find(u => u.id === id); need(u, `先后的都城 ${id}：没有这个国`);
  l.forEach((m, i) => { need(m.y[0] <= m.y[1] && (!i || m.y[0] > l[i - 1].y[1]) && !!m.seat === !!m.now, `先后的都城 ${u?.name} ${m.y}：年份不对，或都城和今地没有写全`); addEvidence(`先后的都城 ${u?.name} ${m.y}`, m.ev);
    for (const s of m.now?.spots || []) { addEvidence(`先后的都城 ${u?.name} ${s.place}`, s.ev); if (s.wd) eventSpots.push(s); } }); }
// 唐的都护府：年份在朝代里，有今地坐标和出处
for (const [id, e] of Object.entries(ERAS)) for (const p of e.posts || []) { need(p.y[0] <= p.y[1] && p.say && p.place && p.wd && (!p.id || e.units.some(u => u.id === p.id)), `${id} ${p.name}：都护府写得不全`); addEvidence(`${id} ${p.name}`, p.ev); eventSpots.push(p); }
// 四周的族名：有一句今人词条的才是链接；名字要在某个时期的图上
for (const [name, [src, quote]] of Object.entries(AROUND)) { need(Object.values(ERAS).some(e => e.around?.some(a => a[0] === name)), `四周的族名 ${name}：哪个时期的图上都没有`); addEvidence(`四周的族名 ${name}`, [[src, quote]]); }
// 疆域图上每一块的名字都要点得开：是国、是州，或者有介绍
{
  const text = fs.readdirSync(path.join(__dirname, 'map', 'realm')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(__dirname, 'map', 'realm', f), 'utf8')).join('\n');
  const R = new Function(`${text}\nreturn { ${[...text.matchAll(/^const (REALM\w*) =/gm)].map(m => m[1]).join(', ')} };`)();
  const maps = { donghan: R.REALM, ...R.REALM_EARLY, xin: { states: [{ name: '新' }, { name: '西域' }] } };
  for (const [k, v] of Object.entries(R)) if (k !== 'REALM' && k !== 'REALM_EARLY') maps[k.slice(6).toLowerCase()] = v;
  for (const [id, v] of Object.entries(maps)) for (const name of new Set((v.states ? [v] : Object.values(v)).flatMap(r => r.states.map(s => s.name)))) {
    const e = ERAS[id];
    need(e && ([...e.groups, ...(e.snaps || []).flatMap(s => s.groups || [])].some(g => g.name === name) || e.units.some(u => u.name === name) || e.notes?.some(n => n.names.includes(name))), `${id} 图上的“${name}”点不开：不是国、不是州，也没有介绍`);
  }
}
const every = Object.values(ERAS).flatMap(e => e.units);
// 时期、州、郡国的编号都用在网址里，不能重复
const ids = [...Object.keys(ERAS), ...Object.values(ERAS).flatMap(e => e.groups).map(g => g.id), ...every.map(u => u.id)];
need(new Set(ids).size === ids.length, `编号重复：${ids.filter((id, i) => ids.indexOf(id) !== i)}`);
for (const era of Object.values(ERAS)) {
  for (const [key, s] of Object.entries(era.shared)) {
    need(GRADES.includes(s.grade), `${era.name} ${key}：等级不对`);
    addEvidence(`${era.name} ${key}`, s.ev);
  }
  for (const u of era.units) {
    const { now } = u, name = `${era.name} ${u.name}`;
    need(era.groups.some(p => p.name === u.zhou), `${name}：没有这个上一级 ${u.zhou}`);
    need(now.why && now.atlas && now.say, `${name}：没有写怎么推的`);
    need(now.spots.length || now.grade === '不详', `${name}：没有位置，等级应该是不详`);
    need((now.grade === '异说') === now.spots.length > 1 || now.grade === '不详', `${name}：等级和候选位置的数目不符`);
    quotes.push({ where: `${name} 原文`, src: u.src, quote: u.text });
    if (now.ev) addEvidence(`${name} 今地`, now.ev);
    if (u.facts) addEvidence(`${name} 的介绍`, u.facts);
    addEvidence(`${name} 治所`, u.seat.ev);
    if (u.founded) addEvidence(`${name} 设置经过`, u.founded.ev);
    if (u.subSeat) quotes.push({ where: `${name} 所属的州治`, src: u.src, quote: u.subSeat });
    // 新朝的郡名要真在所引的那句里
    if (u.tag?.startsWith('原')) need(u.text.includes('莽曰' + u.trad), `${name}：原文里没有这个新名`);
    for (const s of now.spots) {
      addEvidence(`${name} ${s.place}`, s.ev);
      need(s.lon === undefined || (s.wd && s.lon > 73 && s.lon < 135 && s.lat > 15 && s.lat < 54), `${name} ${s.place}：坐标不对`);
    }
    if (u.n.every(v => v === null)) continue;   // 秦和楚汉没有留下数字
    const numbered = u.nText ?? u.text, read = re => { const m = numbered.match(re); return m ? toNumber(m[1]) : null; };   // nText：原文里有两套数字时，写明页面用的是哪一句
    const inText = [read(new RegExp(`雒陽(?:東北|東南|西北|西南|東|南|西|北)(${NUM})里`)), read(new RegExp(`(${NUM})城`)) ?? read(new RegExp(`縣(${NUM})(?:：|……|$)`)) ?? read(new RegExp(`統縣(${NUM})`)) ?? read(new RegExp(`統(${NUM})縣`)) ?? read(new RegExp(`領縣(${NUM})`)), read(new RegExp(`[户戶戸](${NUM})`)), read(new RegExp(`口(${NUM})`))];
    if (inText[1] === null && u.textNote) inText[1] = u.n[1];   // 居延属国原文写“一郡”，页面上已注明
    if (u.nText) { need(u.text.includes(u.nText), `${name}：nText 不在原文里`); inText.splice(0, 4, null, read(new RegExp(`縣(${NUM})`)), read(new RegExp(`戶(${NUM})`)), read(new RegExp(`口(${NUM})`))); }
    need(String(inText) === String(u.n), `${name}：数字和原文不符 ${inText} / ${u.n}`);
  }
  // 每一级的郡国数；东汉的城数要等于原书在那一州末尾写的总数
  for (const p of era.groups) {
    const units = era.units.filter(u => u.zhou === p.name && !u.of), cheng = units.reduce((a, u) => a + u.n[1], 0);
    for (const [, text, grade, ev] of p.rows || []) { need(text && GRADES.includes(grade), `${era.name} ${p.name} 的介绍：没有写全`); addEvidence(`${era.name} ${p.name} 的介绍`, ev); }
    if (p.text) quotes.push({ where: `${era.name} ${p.name}`, src: p.src, quote: p.text });
    need(units.length === p.count, `${era.name} ${p.name}：收了 ${units.length} 个，应该有 ${p.count} 个`);
    need(!p.cheng || cheng === p.cheng, `${era.name} ${p.name}：城数加起来是 ${cheng}，原书说是 ${p.cheng}`);
  }
}
for (const [id, n] of [['minguo', 42], ['qing', 363], ['ming', 259], ['yuan', 321], ['hanchu', 53], ['nansong', 458], ['beisong', 542], ['wudai', 301], ['tang', 324], ['sui', 192], ['nanbeichao', 1175], ['dongjin', 17], ['xijin', 172], ['sanguo', 157], ['donghan', 105], ['xin', 103], ['xihan', 103], ['qin', 53], ['chuhan', 19], ['zhanguo', 16], ['chunqiu', 21], ['xizhou', 40], ['shangchao', 20], ['xia', 8], ['yuangu', 50]]) need(ERAS[id].units.length === n, `${id}：应该有 ${n} 条`);
// 拼音：时期、郡国、治所、诸侯王的名字，要么有拼音（一个字一个音节），要么列在没有查实的名单里；有古注的读法要有引文
for (const s of new Set([...PERIODS.map(p => p.name), ...every.flatMap(u => [...(u.names || []).map(n => n[1]), u.name, u.seat.name, u.king || u.name]), ...Object.values(MOVES).flat().flatMap(m => m.seat ? [m.seat.name] : [])])) {
  need(PINYIN[s] ? PINYIN[s].split(' ').length === [...s].length : PINYIN_UNSURE.includes(s), `${s}：没有拼音，也不在待查的名单里`);
}
for (const [word, [src, quote]] of Object.entries(PINYIN_EV)) { need(SOURCES[src], `读音 ${word}：没有登记的出处 ${src}`); quotes.push({ where: `读音 ${word}`, src, quote }); }
need([...SIMPLE].length % 2 === 0 && [...SIMPLE].every((c, i, a) => i % 2 || (c !== a[i + 1] && a.indexOf(c) === i)), '繁简对照表没有成对，或有重复');

function plain(wikitext) {
  let t = wikitext.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
    .replace(/\{\{\+\|([^{}|]*)\}\}/g, '$1')
    .replace(/\{\{!\|([^{}|]*)\|[^{}]*\}\}/g, '$1')   // 僻字写成 {{!|字|拆开的写法}}   // 《旧唐书》点校本的州县名写成 {{專|{{+|名字}}}}
    .replace(/\{\{(?:YL|annotate|專|\*)\|([^{}|]*)(?:\|[^{}]*)?\}\}/g, '$1');
  return hanOnly(t);
}

async function api(host, params) {
  const url = `https://${host}/w/api.php?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`;
  let r;
  // 请求太密会被限流（429），等一等再试
  for (let i = 0; i < 4; i++) {
    r = await fetch(url, { headers: { 'User-Agent': 'atlas-check/0.1' }, signal: AbortSignal.timeout(30000) });
    if (r.status !== 429) break;
    await new Promise(done => setTimeout(done, 1000 * Math.min(20, Number(r.headers.get('retry-after')) || 5 * (i + 1))));
  }
  if (!r.ok) throw new Error(`${host} 返回 ${r.status}`);
  return r.json();
}

async function online() {
  const text = {};
  const scans = Object.entries(SOURCES).filter(([k]) => /^(siku|jijie|sanjia|han28|hanshu$)/.test(k)).map(([, s]) => s);
  const load = async (host, prefix) => {
    const revs = Object.values(SOURCES).filter(s => s.site.includes(host) && !scans.includes(s)).map(s => s.rev);
    for (let i = 0; i < revs.length; i += 50) {
      const j = await api(host, { action: 'query', prop: 'revisions', rvprop: 'ids|content', rvslots: 'main', revids: revs.slice(i, i + 50).join('|') });
      for (const p of j.query.pages) for (const r of p.revisions) text[r.revid] = plain(r.slots.main.content);
    }
  };
  // 四库本和《集解》由扫描单页拼成，三家注和颜师古注夹着模板，都要取排好的正文
  const loadScans = () => Promise.all([0, 1, 2].map(async lane => {   // 分三路同时取，再多容易被限流
    for (let i = lane; i < scans.length; i += 3) {
      const j = await api('zh.wikisource.org', { action: 'parse', prop: 'text', oldid: scans[i].rev });
      text[scans[i].rev] = hanOnly(j.parse.text.replace(/<style[\s\S]*?<\/style>|<[^>]+>|&#\d+;/g, ''));
    }
  }));
  const spots = [...every.flatMap(u => u.now.spots).filter(s => s.wd), ...eventSpots];
  const coords = async () => {
    const entities = {}, ids = [...new Set(spots.map(s => s.wd))];
    for (let i = 0; i < ids.length; i += 45) Object.assign(entities, (await api('www.wikidata.org', { action: 'wbgetentities', props: 'claims', ids: ids.slice(i, i + 45).join('|') })).entities);
    for (const s of spots) {
      const all = entities[s.wd].claims.P625 || [], c = (all.find(x => x.rank === 'preferred') || all[0])?.mainsnak.datavalue.value;
      need(c && Math.abs(c.latitude - s.lat) < 0.001 && Math.abs(c.longitude - s.lon) < 0.001, `${s.place}：坐标和维基数据不符`);
    }
  };
  await Promise.all([load('zh.wikisource.org'), load('zh.wikipedia.org'), load('commons.wikimedia.org'), loadScans(), coords()]);
  // 几个时期共用的引文只查一遍
  for (const { where, src, quote } of new Map(quotes.map(q => [q.src + q.quote, q])).values()) {
    const page = text[SOURCES[src].rev];
    if (!page) { need(false, `${where}：取不到 ${SOURCES[src].title}`); continue; }
    let at = 0;
    for (const part of quote.split('……').map(hanOnly)) {
      const i = page.indexOf(part, at);
      need(i >= 0, `${where}：${SOURCES[src].title} 里找不到“${quote}”`);
      if (i < 0) break;
      at = i + part.length;
    }
  }
}

(async () => {
  const isOnline = process.argv.includes('--online');
  if (isOnline && !errors.length) await online();
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log(`通过：${Object.values(ERAS).map(e => `${e.name} ${e.units.length}`).join('，')}；${new Set(quotes.map(q => q.src + q.quote)).size} 句引文${isOnline ? '都在所注的固定版本里，坐标一致' : '都有出处（没有联网核对）'}`);
  console.log(`${EVENTS.rows.length} 件大事。还没做完的时期：${lacks.map(([e, l]) => `${e.name}（缺${l.join('、')}）`).join('，') || '没有'}。没有分区可列的：${Object.values(ERAS).filter(e => e.nopart).map(e => `${e.name}（${e.nopart}）`).join('，')}`);
})();
