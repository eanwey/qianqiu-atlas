// 今地名 → 维基百科词条 → 维基数据编号和坐标，存 sui/wd.json（和 tools/tang/wd2.mjs 一样的做法）
import fs from 'fs';
const names = fs.readFileSync('sui/now.txt', 'utf8').split('\n').filter(Boolean), out = fs.existsSync('sui/wd.json') ? JSON.parse(fs.readFileSync('sui/wd.json', 'utf8')) : {};
const get = async (host, p) => (await fetch(`https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', ...p }), { headers: { 'User-Agent': 'atlas-check/0.1' } })).json(), wait = () => new Promise(d => setTimeout(d, 7000));
const todo = names.filter(n => !(n in out));
for (let i = 0; i < todo.length; i += 45) { const b = todo.slice(i, i + 45);
  const j = await get('zh.wikipedia.org', { action: 'query', prop: 'pageprops', ppprop: 'wikibase_item|disambiguation', titles: b.join('|'), redirects: '1', converttitles: '1' });
  const to = {}; for (const r of [...(j.query.converted || []), ...(j.query.normalized || []), ...(j.query.redirects || [])]) to[r.from] = r.to;
  const res = t => { let k = t; for (let n = 0; n < 5 && to[k]; n++) k = to[k]; return k; };
  for (const t of b) { const p = j.query.pages.find(p => p.title === res(t)); out[t] = { title: p?.missing ? null : p?.title, wd: p?.pageprops?.wikibase_item, dis: !!p?.pageprops && 'disambiguation' in p.pageprops }; }
  await wait();
  const ids = b.map(t => out[t].wd).filter(Boolean); if (ids.length) { const e = (await get('www.wikidata.org', { action: 'wbgetentities', ids: ids.join('|'), props: 'claims|descriptions', languages: 'zh|zh-cn|zh-hans' })).entities;
    for (const t of b) { const v = e[out[t].wd]; if (!v) continue; const c = v.claims.P625?.[0]?.mainsnak.datavalue?.value; out[t].desc = (v.descriptions['zh-cn'] || v.descriptions.zh || v.descriptions['zh-hans'])?.value; if (c) { out[t].lon = c.longitude; out[t].lat = c.latitude; } } }
  fs.writeFileSync('sui/wd.json', JSON.stringify(out, null, 1)); await wait(); }
const v = Object.entries(out); console.log('今地', v.length, '有坐标', v.filter(x => x[1].lon !== undefined).length, '；没有的：', v.filter(x => x[1].lon === undefined).map(x => x[0] + (x[1].dis ? '(消歧义)' : '')).join(' '));
for (const [k, x] of v) if (x.title && x.title.replace(/\s*\(.*$/, '') !== k) console.log('转到', k, '→', x.title, x.desc);
