// 一次取四十个词条的最新版本和正文（繁体题目会转成词条名，重定向跟过去）：node getb.mjs 站 题目文件   存到 wiki/p-<所问的题目>.json；请求之间隔 7 秒
import fs from 'fs';
const [host, list] = process.argv.slice(2), ts = fs.readFileSync(list, 'utf8').split('\n').map(s => s.trim()).filter(Boolean).filter(t => { const f = `wiki/p-${t.replace(/\//g, '_')}.json`; return !fs.existsSync(f) || !JSON.parse(fs.readFileSync(f, 'utf8')).rev; });
for (let i = 0; i < ts.length; i += 40) { const b = ts.slice(i, i + 40);
  const j = await (await fetch(`https://${host}/w/api.php?` + new URLSearchParams({ action: 'query', prop: 'revisions', rvprop: 'ids|content', rvslots: 'main', titles: b.join('|'), format: 'json', formatversion: 2, redirects: 1, converttitles: 1 }), { headers: { 'User-Agent': 'atlas-check/0.1' } })).json();
  const to = {}; for (const r of [...(j.query.normalized || []), ...(j.query.converted || []), ...(j.query.redirects || [])]) to[r.from] = r.to;
  for (const t of b) { let k = t; for (let n = 0; n < 6 && to[k]; n++) k = to[k]; const p = j.query.pages.find(p => p.title === k), r = p?.revisions?.[0];
    fs.writeFileSync(`wiki/p-${t.replace(/\//g, '_')}.json`, JSON.stringify({ ask: t, title: p?.title || k, rev: r?.revid || 0, text: r?.slots.main.content || '' })); }
  console.log(i, b.length, '取到', b.filter(t => JSON.parse(fs.readFileSync(`wiki/p-${t.replace(/\//g, '_')}.json`, 'utf8')).rev).length, j.continue ? '还有没取完的' : '');
  await new Promise(f => setTimeout(f, 7000)); }
