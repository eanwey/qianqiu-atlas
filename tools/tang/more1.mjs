// 第二遍找今地：没有圆点的州，逐个在维基百科搜“州名 县名 治所”，把搜到的词条和县的词条取回来（固定版本），存 wiki2/；间隔 7 秒
import fs from 'fs';
const s = fs.readFileSync('D:/Workspace/Qianqiu-Atlas/s1/data/tangzhou.js', 'utf8'), c = {}; (await import('vm')).runInNewContext(s.replace(/^const (\w+) =/m, 'this.T ='), c);
const rows = c.T.rows.filter(r => !r[14]), wait = () => new Promise(d => setTimeout(d, 7000));
const get = async p => { for (let i = 0; i < 4; i++) { try { const r = await fetch('https://zh.wikipedia.org/w/api.php?' + new URLSearchParams({ format: 'json', formatversion: '2', ...p }), { headers: { 'User-Agent': 'atlas-check/0.1' } }); if (r.ok) return await r.json(); } catch {} await new Promise(d => setTimeout(d, 30000)); } return null; };
const found = fs.existsSync('found.json') ? JSON.parse(fs.readFileSync('found.json', 'utf8')) : {};
for (const r of rows) { if (found[r[2]]) continue;
  const j = await get({ action: 'query', list: 'search', srsearch: `${r[2]} ${r[5]}县 治所 唐`, srlimit: '5', srnamespace: '0' }); await wait();
  found[r[2]] = [...new Set([r[5] + '县', r[2], ...(j?.query?.search || []).map(x => x.title)])]; fs.writeFileSync('found.json', JSON.stringify(found)); }
const pages = fs.existsSync('pages.json') ? JSON.parse(fs.readFileSync('pages.json', 'utf8')) : {};
const todo = [...new Set(Object.values(found).flat())].filter(t => !(t in pages));
for (let i = 0; i < todo.length; i += 15) { const b = todo.slice(i, i + 15);
  const j = await get({ action: 'query', prop: 'revisions|pageprops', rvprop: 'ids|content', rvslots: 'main', titles: b.join('|'), redirects: '1', converttitles: '1' }); await wait(); if (!j) continue;
  const to = {}; for (const x of [...(j.query.converted || []), ...(j.query.normalized || []), ...(j.query.redirects || [])]) to[x.from] = x.to;
  const res = t => { let k = t; for (let n = 0; n < 5 && to[k]; n++) k = to[k]; return k; };
  for (const t of b) { const p = j.query.pages.find(p => p.title === res(t)); pages[t] = !p || p.missing || !p.revisions ? null : { title: p.title, rev: p.revisions[0].revid, dis: 'disambiguation' in (p.pageprops || {}), text: p.revisions[0].slots.main.content }; }
  fs.writeFileSync('pages.json', JSON.stringify(pages)); }
console.log('州', Object.keys(found).length, '词条', Object.keys(pages).length, '没有的', Object.values(pages).filter(p => !p).length);
