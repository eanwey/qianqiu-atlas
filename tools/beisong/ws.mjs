// 取维基文库、维基百科的整页：node ws.mjs 站 题目…  存 wiki/<题目>.json
import fs from 'fs'; const [host, ...ts] = process.argv.slice(2);
for (let i = 0; i < ts.length; i += 8) { const b = ts.slice(i, i + 8);
  const j = await (await fetch(`https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', action: 'query', prop: 'revisions', rvprop: 'ids|content', rvslots: 'main', titles: b.join('|'), redirects: '1' }), { headers: { 'User-Agent': 'atlas-check/0.1' } })).json();
  const to = {}; for (const r of [...(j.query.converted||[]), ...(j.query.normalized||[]), ...(j.query.redirects||[])]) to[r.from] = r.to;
  for (const t of b) { let k = t; for (let n=0;n<5&&to[k];n++) k = to[k]; const p = j.query.pages.find(p => p.title === k); if (!p?.revisions) { console.log('没有', t); continue; } const x = { title: p.title, rev: p.revisions[0].revid, text: p.revisions[0].slots.main.content }; fs.writeFileSync('wiki/' + t.replace(/[\/ ]/g, '_') + '.json', JSON.stringify(x)); console.log(t, '→', x.title, x.rev, x.text.length); }
  await new Promise(d => setTimeout(d, 4000)); }
