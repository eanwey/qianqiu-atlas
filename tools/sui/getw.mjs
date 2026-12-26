// 取一页的最新版本号和正文：node getw.mjs 站 题目 ...   存到 wiki/<站首字母>-<题目>.json；请求之间隔 7 秒
import fs from 'fs';
const [host, ...ts] = process.argv.slice(2);
for (const t of ts) {
  const f = `wiki/${host[3] === 'w' && host.includes('wikisource') ? 's' : 'p'}-${t.replace(/\//g, '_')}.json`;
  if (fs.existsSync(f)) continue;
  const u = `https://${host}/w/api.php?` + new URLSearchParams({ action: 'query', prop: 'revisions', rvprop: 'ids|content', rvslots: 'main', titles: t, format: 'json', formatversion: 2, redirects: 1 });
  const j = await (await fetch(u, { headers: { 'User-Agent': 'atlas-check/0.1' } })).json(), p = j.query.pages[0], r = p.revisions?.[0];
  console.log(t, '→', p.title, r?.revid, r?.slots.main.content.length);
  fs.writeFileSync(f, JSON.stringify({ ask: t, title: p.title, rev: r?.revid || 0, text: r?.slots.main.content || '' }));
  await new Promise(f => setTimeout(f, 7000));
}
