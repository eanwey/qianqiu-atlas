// 批量取词条，存成一个文件：node getall.mjs 站 输出.json < 每行一个题目。已有的不再取；每批 40 个，隔 7 秒
import fs from 'fs';
const [host, file] = process.argv.slice(2), titles = [...new Set(fs.readFileSync(0, 'utf8').split('\n').map(s => s.trim()).filter(Boolean))];
const out = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
for (let i = 0; i < titles.length; i += 40) { const batch = titles.slice(i, i + 40).filter(t => !(t in out)); if (!batch.length) continue;
  const u = `https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', action: 'query', prop: 'revisions|pageprops', rvprop: 'ids|content', rvslots: 'main', titles: batch.join('|'), redirects: '1', converttitles: '1' });
  let j; for (let n = 0; n < 4; n++) { try { j = await (await fetch(u, { headers: { 'User-Agent': 'atlas-check/0.1' } })).json(); if (j.query) break; } catch (e) { } await new Promise(d => setTimeout(d, 20000)); }
  const to = {}; for (const r of [...(j.query.converted || []), ...(j.query.normalized || []), ...(j.query.redirects || [])]) to[r.from] = r.to;
  const res = t => { let k = t; for (let n = 0; n < 5 && to[k]; n++) k = to[k]; return k; };
  for (const t of batch) { const p = j.query.pages.find(p => p.title === res(t)); out[t] = !p || p.missing || !p.revisions ? null : { title: p.title, rev: p.revisions[0].revid, wd: p.pageprops?.wikibase_item, dis: 'disambiguation' in (p.pageprops || {}), text: p.revisions[0].slots.main.content }; }
  fs.writeFileSync(file, JSON.stringify(out)); await new Promise(d => setTimeout(d, 7000)); }
const v = Object.values(out); console.log('共', v.length, '没有', v.filter(x => !x).length, '消歧义', v.filter(x => x?.dis).length);
