// 每个州：定治所县名，找写明今地的一句，抽出今天的县市名。输出 m2.json
const fs = require('fs'); const { out, W, clean, simp: simp0 } = require('./m1.cjs');
const X2 = fs.existsSync('tx2.json') ? JSON.parse(fs.readFileSync('tx2.json', 'utf8')) : {}, TT = fs.existsSync('t2s-b.json') ? JSON.parse(fs.readFileSync('t2s-b.json', 'utf8')) : {}, simp = s => TT[s] ?? simp0(s);
const sents = t => clean(t).split(/[。；\n]/).map(s => s.trim()).filter(Boolean);
const place = s => { let m = s.match(/今(?:属|屬)?([^，,、；。）)]{2,40})/); if (!m) return null; let r = m[1].replace(/^(?:中华人民共和国|中國|中国)/, '').replace(/^.{2,7}?(?:省|自治区|自治區)(?!辖)/, '').replace(/^(?:陕西|山西|河南|河北|山东|甘肃|四川|湖北|湖南|江西|安徽|江苏|浙江|福建|广东|广西|云南|贵州|辽宁|重庆|北京市?|天津市?|重庆市|宁夏|青海|内蒙古|新疆|越南)(?=.{2,})/, '').replace(/^市/, ''), last = null;
  for (let n = 0; n < 4; n++) { const k = r.match(/^(.{1,7}?(?:自治县|自治縣|自治州|地区|市|县|縣|区|區|旗|盟))/); if (!k) break; if (!/^(?:市|城|郊|县|縣|地|社|老城|市辖|市轄)[区區]?$/.test(k[1]) && k[1].length > 1 && !/[的和与及旧屬属]|部分|市辖/.test(k[1])) last = k[1]; r = r.slice(k[1].length); }
  return last; };
let n = 0; const res = [];
for (const o of out) { const r = o.row, ts = r ? simp(r.seat).replace(/县$/, '') : ''; let seat = o.seat;
  if (ts && seat !== ts && seat.startsWith(ts) && seat.length === ts.length + 1) seat = ts;   // 维基文库的标记把后面一个字连进了县名
  const cands = [];
  { const rr = r || {}, zp = rr.zlink && W[rr.zlink];
    const zname = o.name.replace(/[州府]$/, '');
    for (const sp of [rr.slink && W[rr.slink], X2[seat + '县']]) if (sp && !sp.dis && [seat, ts].includes(simp(sp.title).replace(/\s*\(.*$/, '').replace(/[县縣]$/, ''))) for (const s of sents(sp.text).slice(0, 8)) if (/(?:治所?在?|位于|位於|在|即)今/.test(s) && !/[县縣]（/.test(s.split('今')[0].slice(-12)) && !/[臺台]南|台湾|臺灣/.test(s) && !/[郡州府国國]（[^）]*今/.test(s) && !/[郡州府]治/.test(s.split('今')[0])) { cands.push({ from: 'x', pg: sp, s }); break; }
    { const xp = X2[seat + '县']; if (xp && xp.dis) { const ls = xp.text.split('\n').filter(l => /^\*/.test(l) && /隋|唐/.test(l) && /今/.test(l)).map(l => clean(l).replace(/^\*+\s*/, '')); if (ls.length === 1) cands.push({ from: 'd', pg: xp, s: ls[0] }); } }
    if (zp && zp.dis) { const ls = zp.text.split('\n').filter(l => /^\*/.test(l) && /唐/.test(l) && /今/.test(l)).map(l => clean(l).replace(/^\*+\s*/, '')); if (ls.length === 1) cands.push({ from: 'd', pg: zp, s: ls[0] }); }
    if (zp && !zp.dis) { const ss = sents(zp.text).filter(s => /治(?:所在?)?[^，。（）]{1,6}（[^）]*今[^）]*）?/.test(s));
      const s = ss.find(s => new RegExp('治(?:所在?)?(?:' + seat + '|' + (ts || seat) + ')[县縣]?（[^）]*今').test(simp(s))) || ss.find(s => /唐|隋|武德|貞觀|贞观|開元|开元|天寶|天宝|乾元/.test(s.split('治')[0]) && !/[汉漢晋晉魏梁陈陳齐齊]|北周|南朝|三国|三國/.test(s.split('今')[0])) || sents(zp.text).slice(0, 4).find(s => /治所?在?今/.test(s) && !/[郡国國]/.test(s.split('今')[0].slice(-10))); if (s) { const i = simp(s).search(new RegExp('治(?:所在?)?(?:' + seat + '|' + (ts || seat) + ')?[县縣]?（?[^）]{0,4}今')); cands.push({ from: 'z', pg: zp, s: s, cut: i < 0 ? 0 : i }); } } }
  const c = cands.find(c => place(c.s.slice(c.cut || 0))); if (c) n++;
  res.push({ ...o, row: undefined, seat, tseat: ts, zlink: r?.zlink, slink: r?.slink, from: c?.from, title: c?.pg.title, rev: c?.pg.rev, sent: c?.s, now: c && place(c.s.slice(c.cut || 0)) }); }
fs.writeFileSync('m2.json', JSON.stringify(res));
console.log('州', res.length, '有今地句子', n);
if (process.argv[2]) for (const r of res.filter(r => r.now).slice(+process.argv[2], +process.argv[2] + 25)) console.log(r.name, r.seat, r.from, '→', r.now, '|', r.sent.slice(0, 90));
