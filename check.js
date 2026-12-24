// node check.js            查数据是否齐全、数字是否和原文一致
// node check.js --online   再联网查：每句引文是否真在那个固定版本里，坐标是否和维基数据一致
const { SIMPLE, SOURCES, SHARED, UNITS } = require('./data.js');

const errors = [];
const need = (ok, msg) => { if (!ok) errors.push(msg); };
const GRADES = ['有载', '推定', '异说', '不详'];

function toNumber(han) {
  const digit = '零一二三四五六七八九', unit = { 十: 10, 百: 100, 千: 1000 };
  let total = 0, section = 0, last = 0;
  for (const c of han) {
    if (c === '萬') { total += (section + last) * 10000; section = last = 0; }
    else if (unit[c]) { section += (last || 1) * unit[c]; last = 0; }
    else last = digit.indexOf(c);
  }
  return total + section + last;
}
need(toNumber('百八萬六千四十九') === 1086049 && toNumber('千九百九十') === 1990, '数字换算自检失败');

const NUM = '[一二三四五六七八九十百千萬]+';
const quotes = [];
const addEvidence = (where, ev) => {
  need(ev?.length, `${where}：没有出处`);
  for (const [src, quote] of ev || []) {
    need(SOURCES[src], `${where}：没有登记的出处 ${src}`);
    quotes.push({ where, src, quote });
  }
};

for (const [key, s] of Object.entries(SHARED)) {
  need(GRADES.includes(s.grade), `${key}：等级不对`);
  addEvidence(key, s.ev);
}
for (const u of UNITS) {
  const { now } = u;
  need(UNITS.filter(x => x.id === u.id).length === 1, `${u.id}：编号重复`);
  need(now.why && now.atlas, `${u.name}：没有写怎么推的`);
  need(['推定', '异说'].includes(now.grade), `${u.name}：今地等级不对`);
  need((now.grade === '异说') === now.spots.length > 1, `${u.name}：等级和候选位置的数目不符`);
  quotes.push({ where: `${u.name} 原文`, src: 'siku33', quote: u.text });
  addEvidence(`${u.name} 治所`, u.seat.ev);
  if (u.founded) addEvidence(`${u.name} 设置年份`, u.founded.ev);
  for (const s of now.spots) {
    addEvidence(`${u.name} ${s.place}`, s.ev);
    need(s.lon === undefined || (s.wd && s.lon > 97 && s.lon < 110 && s.lat > 21 && s.lat < 35), `${u.name} ${s.place}：坐标不对`);
  }
  const read = re => { const m = u.text.match(re); return m ? toNumber(m[1]) : null; };
  const inText = [read(new RegExp(`雒陽西(${NUM})里`)), read(new RegExp(`(${NUM})城`)), read(new RegExp(`户(${NUM})`)), read(new RegExp(`口(${NUM})`))];
  need(String(inText) === String(u.n), `${u.name}：数字和原文不符 ${inText} / ${u.n}`);
}
need(UNITS.length === 12, '不是十二个郡国');
need([...SIMPLE].length % 2 === 0 && [...SIMPLE].every((c, i, a) => i % 2 || (c !== a[i + 1] && a.indexOf(c) === i)), '繁简对照表没有成对，或有重复');
need(UNITS.reduce((a, u) => a + u.n[1], 0) === 118, '各郡国的城加起来不是原书说的一百一十八');

const hanOnly = s => s.replace(/[^\p{Script=Han}\d]/gu, '');
function plain(wikitext) {
  let t = wikitext.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
    .replace(/\{\{(?:YL|annotate|\*)\|([^{}|]*)(?:\|[^{}]*)?\}\}/g, '$1');
  return hanOnly(t);
}

async function api(host, params) {
  const url = `https://${host}/w/api.php?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`;
  const r = await fetch(url, { headers: { 'User-Agent': 'atlas-check/0.1' }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`${host} 返回 ${r.status}`);
  return r.json();
}

async function online() {
  const text = {};
  const load = async (host, prefix) => {
    const revs = Object.values(SOURCES).filter(s => s.site.includes(host) && s.rev !== SOURCES.siku33.rev).map(s => s.rev);
    for (let i = 0; i < revs.length; i += 8) {
      const j = await api(host, { action: 'query', prop: 'revisions', rvprop: 'ids|content', rvslots: 'main', revids: revs.slice(i, i + 8).join('|') });
      for (const p of j.query.pages) for (const r of p.revisions) text[r.revid] = plain(r.slots.main.content);
    }
  };
  // 四库本由扫描单页拼成，要取拼好的正文
  const siku = async () => {
    const j = await api('zh.wikisource.org', { action: 'parse', prop: 'text', oldid: SOURCES.siku33.rev });
    const t = j.parse.text.replace(/<style[\s\S]*?<\/style>|<[^>]+>|&#\d+;/g, '');
    text[SOURCES.siku33.rev] = hanOnly(t);
  };
  const spots = [SHARED.capital.spot, ...UNITS.flatMap(u => u.now.spots)].filter(s => s.wd);
  const coords = async () => {
    const j = await api('www.wikidata.org', { action: 'wbgetentities', props: 'claims', ids: spots.map(s => s.wd).join('|') });
    for (const s of spots) {
      const c = j.entities[s.wd].claims.P625?.[0].mainsnak.datavalue.value;
      need(c && Math.abs(c.latitude - s.lat) < 0.001 && Math.abs(c.longitude - s.lon) < 0.001, `${s.place}：坐标和维基数据不符`);
    }
  };
  await Promise.all([load('zh.wikisource.org'), load('zh.wikipedia.org'), siku(), coords()]);
  for (const { where, src, quote } of quotes) {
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
  console.log(`通过：${UNITS.length} 个郡国，${quotes.length} 句引文${isOnline ? '都在所注的固定版本里，坐标一致' : '都有出处（没有联网核对）'}`);
})();
