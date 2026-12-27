// 合成 data/periods/songjun.js。在临时文件夹里运行：node gen.cjs a.json names.json <仓库根>
const fs = require('fs'), [aF, nF, root] = process.argv.slice(2);
const R = JSON.parse(fs.readFileSync(aF, 'utf8')), { names, ids } = JSON.parse(fs.readFileSync(nF, 'utf8'));
const clean = s => s.replace(/[□〔]/g, ''), simp = s => clean(s.codePointAt(0) > 0xffff ? s[0] + s[1] + (names[s] || s).slice(2) : names[s] || s);   // 僻字不转
const id = s => s.replace(/dou(\d*)$/, 'du$1').replace(/22$/, '3');
const revs = {}; for (const r of R) revs[r.vol] = r.rev;
const rows = R.map((r, i) => {
  const x = r.xians[0], text = r.first + (r.nums && !r.first.includes(r.nums) ? '……' + r.nums : '');
  return [id(ids[i]), simp(r.zhou), simp(r.name), r.name, r.title, r.vol, x ? simp(x[0]) : '', x ? clean(x[0]) : '', r.xian, r.hu, r.kou, text, x ? x[2] : ''];
});
const js = v => JSON.stringify(v);
fs.writeFileSync(root + '/data/periods/songjun.js', `// 刘宋的郡：照《宋书·州郡志》（卷 35—38）逐郡拆出来的，由 tools/song 生成，不要手改。志里说它“大较以大明八年为正”，就是 464 年前后。
// 每行：编号，州，郡名，原字，长官的叫法，卷，排在第一的县（简、原字），县数，户，口，原文，写到第一个县的原话
// 这个文件在别的时期之后才载入（index.html 的 LATER）：今地不另查，借本站西晋同名、第一个县也相同的郡。
const SONG_JUN = { revs: ${js(revs)}, rows: [
${rows.map(r => '  ' + js(r) + ',').join('\n')}
] };
`);
console.log(rows.length, '行', fs.statSync(root + '/data/periods/songjun.js').size, '字节');
