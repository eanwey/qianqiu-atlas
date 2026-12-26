// node grep.cjs 正则 [正则…]：在取回的全部词条里找句子（按简体匹配）
const fs = require('fs'), J = f => JSON.parse(fs.readFileSync(__dirname + '/' + f, 'utf8')), T = J('tmap.json'), simp = s => [...s].map(c => T[c] ?? c).join('');
const clean = t => { t = t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, ''); for (let i = 0; i < 6; i++) t = t.replace(/\{\{[^{}]*\}\}/g, ''); return t.replace(/\[\[(?:File|Image|文件|檔案)[^\]]*\]\]/gi, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/-\{([^{}]*)\}-/g, '$1').replace(/'''?/g, ''); };
const all = Object.values({ ...J('pages.json'), ...J('now.json') }).filter(p => p && !p.dis), seen = new Set();
const S = all.flatMap(p => seen.has(p.title) ? [] : (seen.add(p.title), clean(p.text).split(/[。；\n]/).map(s => s.trim()).filter(s => s.length > 7 && s.length < 170 && !/^[|!{=*]/.test(s)).map(s => [p, s, simp(s)])));
module.exports = { S, simp };
if (require.main === module) for (const re of process.argv.slice(2)) { const r = new RegExp(re), hit = S.filter(x => r.test(x[2])).slice(0, 4); console.log('■', re, hit.length ? '' : '——'); for (const [p, s, t] of hit) console.log('  ', p.title, '｜', t.slice(0, 130)); }
