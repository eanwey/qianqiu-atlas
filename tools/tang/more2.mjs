// 第二遍：取今地的词条（固定版本）和维基数据坐标，存 now.json；间隔 7 秒
import fs from 'fs';
const names = [...new Set(fs.readFileSync('want.txt', 'utf8').trim().split(/\s+/).flatMap(x => x.split(':')[1].split('|')))];
const out = fs.existsSync('now.json') ? JSON.parse(fs.readFileSync('now.json', 'utf8')) : {};
const get = async (host, p) => { for (let n = 0; n < 4; n++) { try { const r = await fetch(`https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', ...p }), { headers: { 'User-Agent': 'atlas-check/0.1' } }); if (r.ok) return await r.json(); } catch {} await wait(); await wait(); } return null; };
const wait = () => new Promise(d => setTimeout(d, 7000));
const todo = names.filter(n => !(n in out));
for (let i = 0; i < todo.length; i += 12) { const b = todo.slice(i, i + 12);
  const j = await get('zh.wikipedia.org', { action: 'query', prop: 'revisions|pageprops', rvprop: 'ids|content', rvslots: 'main', titles: b.join('|'), redirects: '1', converttitles: '1' }); await wait(); if (!j) continue;
  const to = {}; for (const r of [...(j.query.converted || []), ...(j.query.normalized || []), ...(j.query.redirects || [])]) to[r.from] = r.to;
  const res = t => { let k = t; for (let n = 0; n < 5 && to[k]; n++) k = to[k]; return k; };
  for (const t of b) { const p = j.query.pages.find(p => p.title === res(t)); out[t] = !p || p.missing || !p.revisions ? null : { title: p.title, rev: p.revisions[0].revid, wd: p.pageprops?.wikibase_item, dis: 'disambiguation' in (p.pageprops || {}), text: p.revisions[0].slots.main.content }; }
  fs.writeFileSync('now.json', JSON.stringify(out)); }
const ids = [...new Set(Object.values(out).filter(o => o && o.wd && o.lon === undefined).map(o => o.wd))];
for (let i = 0; i < ids.length; i += 45) { const e = (await get('www.wikidata.org', { action: 'wbgetentities', ids: ids.slice(i, i + 45).join('|'), props: 'claims' }))?.entities || {}; await wait();
  for (const o of Object.values(out)) { const c = o && e[o.wd]?.claims.P625?.[0]?.mainsnak.datavalue?.value; if (c) { o.lon = c.longitude; o.lat = c.latitude; } }
  fs.writeFileSync('now.json', JSON.stringify(out)); }
const v = Object.entries(out); console.log('今地', v.length, '没词条', v.filter(x => !x[1]).map(x => x[0]).join(' '), '没坐标', v.filter(x => x[1] && x[1].lon === undefined).map(x => x[0]).join(' '));
