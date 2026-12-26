// 取词条存到 wiki/<站>-<题目>.json：node get.mjs zh.wikipedia.org 题目1 题目2 …（一次最多 50 个，间隔由调用的人掌握）
import fs from 'fs';
const [host, ...titles] = process.argv.slice(2);
const u = `https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', action: 'query', prop: 'revisions|pageprops', rvprop: 'ids|content', rvslots: 'main', titles: titles.join('|'), redirects: '1', converttitles: '1' });
const j = await (await fetch(u, { headers: { 'User-Agent': 'atlas-check/0.1' } })).json();
const to = {}; for (const r of [...(j.query.converted || []), ...(j.query.normalized || []), ...(j.query.redirects || [])]) to[r.from] = r.to;
const res = t => { let k = t; for (let n = 0; n < 5 && to[k]; n++) k = to[k]; return k; };
for (const t of titles) { const p = j.query.pages.find(p => p.title === res(t)); const o = !p || p.missing ? null : { title: p.title, rev: p.revisions[0].revid, wd: p.pageprops?.wikibase_item, dis: 'disambiguation' in (p.pageprops || {}), text: p.revisions[0].slots.main.content };
  fs.writeFileSync(`wiki/${host.split('.')[1]}-${t.replace(/[\/:*?"<>|]/g, '_')}.json`, JSON.stringify(o)); console.log(t, '→', o ? `${o.title} ${o.rev} ${o.text.length}字${o.dis ? ' 消歧义' : ''}` : '没有'); }
