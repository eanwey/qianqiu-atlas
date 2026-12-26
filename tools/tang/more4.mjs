// 还没找到的几个州：换个说法再搜一次，取回词条加进 pages.json
import fs from 'fs';
const Q = { 梧州: '梧州 古代 州 治所 苍梧县 今广西梧州市', 黎州: '黎州 唐朝 治所 汉源县 今四川汉源', 丰州: '丰州 唐朝 治所 九原县 今内蒙古五原', 银州: '银州 唐朝 治所 儒林县 今陕西横山', 夷州: '夷州 唐朝 治所 绥阳县 今贵州凤冈' };
const get = async p => { for (let n = 0; n < 4; n++) { try { const r = await fetch('https://zh.wikipedia.org/w/api.php?' + new URLSearchParams({ format: 'json', formatversion: '2', ...p }), { headers: { 'User-Agent': 'atlas-check/0.1' } }); if (r.ok) return await r.json(); } catch {} await wait(); } return null; };
const wait = () => new Promise(d => setTimeout(d, 7000)), pages = JSON.parse(fs.readFileSync('pages.json', 'utf8')), F = JSON.parse(fs.readFileSync('found.json', 'utf8')), todo = [];
for (const [k, q] of Object.entries(Q)) { const j = await get({ action: 'query', list: 'search', srsearch: q, srlimit: '6', srnamespace: '0' }); await wait(); const t = (j?.query?.search || []).map(x => x.title); console.log(k, t.join(' | ')); F[k] = [...new Set([...F[k], ...t])]; todo.push(...t.filter(x => !(x in pages))); }
fs.writeFileSync('found.json', JSON.stringify(F));
const u = [...new Set(todo)]; for (let i = 0; i < u.length; i += 12) { const b = u.slice(i, i + 12), j = await get({ action: 'query', prop: 'revisions|pageprops', rvprop: 'ids|content', rvslots: 'main', titles: b.join('|'), redirects: '1', converttitles: '1' }); await wait(); if (!j) continue;
  const to = {}; for (const x of [...(j.query.converted || []), ...(j.query.normalized || []), ...(j.query.redirects || [])]) to[x.from] = x.to; const res = t => { let k = t; for (let n = 0; n < 5 && to[k]; n++) k = to[k]; return k; };
  for (const t of b) { const p = j.query.pages.find(p => p.title === res(t)); pages[t] = !p || p.missing || !p.revisions ? null : { title: p.title, rev: p.revisions[0].revid, dis: 'disambiguation' in (p.pageprops || {}), text: p.revisions[0].slots.main.content }; } }
fs.writeFileSync('pages.json', JSON.stringify(pages)); console.log('新取', u.length);
