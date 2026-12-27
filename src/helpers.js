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
let wen = false;   // 文言：只换资料栏里本站自己写的话，对照表在 data/text/wenyan/，用到才载入（search.js 的 wenLoad）
try { wen = localStorage.getItem('wen') === '文言'; } catch { /* 同下 */ }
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
  const classic = wen && root.id === 'view' && era && typeof WENYAN !== 'undefined';
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const n = walk.currentNode; n.data = n.parentElement.closest('.old') ? hant ? n.data : simple(n.data) : say(classic && !n.parentElement.closest('button, summary, a, .plain') ? WENYAN.say(simple(n.data), era.id) : n.data); }   // 对照表左边都是简体：本站的话里夹着古书原字（“帶郡”）的，先转成简体再查
}
const write = (id, html) => { $(id).innerHTML = html; speak($(id)); };
const isYi = u => u.now.grade === '异说';
const state = u => isYi(u) ? 'yi' : '';
// 圆点分三等：1 最要紧（王都、正在用的都城），3 是小国；依据写在各时期资料的 rank 里。这一年不在的降到 3
const capsNow = () => (era?.capital || []).filter(c => !c.on || c.on.some(([a, b]) => a <= year && year <= b));   // 记在时期上的都城，这一年的
// 这一年是不是都城。几国并立的时期（era.caps）：各国的都城都算
const capNow = u => !!(u.cap?.some(([a, b]) => a <= year && year <= b) || (era?.caps || era?.capZhou === u.zhou) && !u.of && u.main && !gone(stateOf(u), year));
const rankOf = u => { if (capNow(u)) return 1; if (u.of) return 3; if (u.rk) return u.rk[snapNow?.at] || 3; if (gone(stateOf(u), year)) return 3; const r = era.rank; if (r) for (const k of [u.name, u.zhou]) for (const n of [1, 2, 3]) if (r[n]?.includes(k)) return n; return 2; };
// 现在看的时期：era 是 ERAS 里的一项（没有资料的朝代是 null），其余是它的郡国、州和疆域，由 setEra 换
let era = null, units = [], groups = [], realm = null, snapNow = null, shownIn = true;   // snapNow：有几张图的时期，这一年用的那一张
const zhouOf = name => groups.find(p => p.name === name);
const unitsOf = p => units.filter(u => u.zhou === p.name);
let noted = '';   // 点开的大名字
let evented = '';   // 点开的大事（data/shared/events.js）
let citied = '';   // 点开的今城市
const holdOf = name => name && typeof HOLDS !== 'undefined' && HOLDS[era?.id]?.find(h => h.who === name);   // 这一时期占过一块地方的一家
const noteOf = name => era && ERAS[era.id].notes?.find(n => n.names.includes(name)) || (h => h && { names: [name], rows: h.y ? [['', `${spanOf(h)}，${h.where}。`, '', null], ['', h.say, h.grade, h.ev], ['', '图上的颜色是照出处写的分布地方圈的大概范围，不是国界。', '', null]] : [['', h.say, h.grade, h.ev], ['', '图上它的范围照那几个郡的位置推，不是当时真正的界线。', '', null]] })(holdOf(name)) || (typeof AROUND !== 'undefined' && AROUND[name] && era?.around.some(a => a[0] === name) ? { names: [name], near: AROUND[name] } : null);
const noteId = name => `${era.id}~${name}`;
const ROAD = { 东: '以东', 西: '以西', 南: '以南', 北: '以北' };

