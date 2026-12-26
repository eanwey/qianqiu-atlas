// 《元和郡县图志》：每个镇的理所和所管的州（“今為某節度使理所。管州N：……”）。输出 yh-zhen.json
const fs = require('fs'); const Y = JSON.parse(fs.readFileSync('yh.json', 'utf8')), out = [];
for (const [k, p] of Object.entries(Y)) { if (!p) continue; const t = p.text.replace(/\{\{\*\|([^{}]*)\}\}/g, (_, n) => '（' + n.replace(/。/g, '') + '）').replace(/\{\{YL\|([^{}]*)\}\}/g, '$1');
  const secs = t.split(/^==\s*([^=\n]+?)\s*==\s*$/m);
  for (let i = 1; i < secs.length; i += 2) { const m = secs[i + 1].match(/今[為爲]([^。，]+?)理所。\s*管州[^：:]*[：:]([^。]+)。/); if (!m) continue;
    out.push({ v: +k.slice(-2), rev: p.rev, seat: secs[i], zhen: m[1], quote: m[0].replace(/\s+/g, ''), zhou: m[2].replace(/（[^）]*）/g, '').split(/[，、,]/).map(s => s.trim()).filter(Boolean) }); } }
fs.writeFileSync('yh-zhen.json', JSON.stringify(out));
for (const o of out) console.log(o.v, o.zhen, '理', o.seat, o.zhou.length, o.zhou.join(''));
