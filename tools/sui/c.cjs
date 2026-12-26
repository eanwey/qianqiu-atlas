// 每个郡的治所县：在维基百科这个县的词条开头找写明今地的一句，抽出今天的县市名。输出 sui/c.json
const fs = require('fs'), R = JSON.parse(fs.readFileSync('sui/b.json', 'utf8')), T = JSON.parse(fs.readFileSync('sui/t2s.json', 'utf8')), simp = s => T[s] || s;
const clean = t => { t = t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, ''); for (let i = 0; i < 6; i++) t = t.replace(/\{\{[^{}]*\}\}/g, ''); return t.replace(/\[\[(?:File|Image|文件|檔案)[^\]]*\]\]/gi, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/-\{([^{}]*)\}-/g, '$1').replace(/'''?/g, ''); };
const sents = t => clean(t).split(/[。；\n]/).map(s => s.trim()).filter(Boolean);
// 和 tools/tang/m2.cjs 一样的规则：今……后面第一串省、市、县名里最细的一级
const place = s => { let m = s.match(/今(?:属|屬)?([^，,、；。）)]{2,40})/); if (!m) return null; let r = m[1].replace(/^(?:中华人民共和国|中國|中国)/, '').replace(/^.{2,7}?(?:省|自治区|自治區)(?!辖)/, '').replace(/^(?:陕西|山西|河南|河北|山东|甘肃|四川|湖北|湖南|江西|安徽|江苏|浙江|福建|广东|广西|云南|贵州|辽宁|重庆|北京市?|天津市?|重庆市|宁夏|青海|内蒙古|新疆|越南)(?=.{2,})/, '').replace(/^市/, ''), last = null;
  for (let n = 0; n < 4; n++) { const k = r.match(/^(.{1,7}?(?:自治县|自治縣|自治州|地区|市|县|縣|区|區|旗|盟))/); if (!k) break; if (!/^(?:市|城|郊|县|縣|地|社|老城|市辖|市轄)[区區]?$/.test(k[1]) && k[1].length > 1 && !/[的和与及旧屬属]|部分|市辖/.test(k[1])) last = k[1]; r = r.slice(k[1].length); }
  return last; };
const page = t => { const f = 'wiki/p-' + t.replace(/\//g, '_') + '.json'; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const res = R.map(r => { const seat = simp(r.seat), pg = r.xlink && page(r.xlink); let c = null;
  if (pg && pg.rev && !/\{\{\s*(?:disambig|消歧义|消歧義)/i.test(pg.text) && simp(pg.title).replace(/\s*\(.*$/, '').replace(/[县縣]$/, '') === seat)
    for (const s of sents(pg.text).slice(0, 8)) if (/(?:治所?在?|位于|位於|在|即)今/.test(s) && !/[臺台]南|台湾|臺灣/.test(s) && !/[郡州府国國]（[^）]*今/.test(s) && !/[郡州府]治/.test(s.split('今')[0]) && place(s)) { c = { title: pg.title, rev: pg.rev, sent: s, now: place(s) }; break; }
  // 第二条路：县名转到了今天的市县词条。今地就是这个词条；从里面找一句提到这个县名（或郡名）的话
  if (!c && pg && pg.rev && /[市县縣区區旗]$/.test(pg.title.replace(/\s*\(.*$/, '')) && /(?:中华人民共和国|中華人民共和國|中国|中國)[^。]{0,40}(?:下辖|下轄|所辖|所轄|代管|辖区|的一个县|的一個縣|县级市|縣級市|地级市|地級市|市辖区|市轄區|下属)/.test(clean(pg.text).slice(0, 400))) {
    const jn = simp(r.name), names = [seat.length > 1 ? seat : seat + '县', seat.length > 1 ? r.seat : r.seat + '縣', jn, r.name], all = sents(pg.text).filter(s => s.length < 200 && !/^[|!{]/.test(s));
    const s = all.find(s => /隋|开皇|開皇|大业|大業|仁寿|仁壽/.test(s) && names.some(n => s.includes(n))) || all.find(s => /古称|古稱|旧称|舊稱|历称|歷稱|故称/.test(s) && names.some(n => s.includes(n))) || all.find(s => names.slice(0, 2).some(n => s.includes(n + (n.length > 1 && !/[县縣]$/.test(n) ? '县' : ''))));
    if (s) c = { title: pg.title, rev: pg.rev, sent: s, now: pg.title.replace(/\s*\(.*$/, ''), from: 'n' }; }
  // 第三条路：郡的词条写“治所在某县（今……）”
  const jp = !c && r.jlink && page(r.jlink);
  if (jp && jp.rev) { const ss = sents(jp.text).filter(s => /治(?:所在?)?[^，。（）]{0,6}（?[^）]{0,6}今/.test(s) && s.length < 200), s = ss.find(s => /隋|开皇|開皇|大业|大業/.test(s) && place(s.slice(s.search(/治/)))) || ss.find(s => (simp(s).includes('治' + seat) || simp(s).includes('治所在' + seat)) && place(s.slice(s.search(/治/))));
    if (s) c = { title: jp.title, rev: jp.rev, sent: s, now: place(s.slice(s.search(/治/))), from: 'z' }; }
  return { ...r, lead: undefined, why: !r.xlink ? '表里没有这个县的词条' : !pg ? '没取到' : !pg.rev ? '没有这个词条' : c ? '' : '词条开头没有写明今地的一句', ...c }; });
fs.writeFileSync('sui/c.json', JSON.stringify(res));
console.log('郡', res.length, '有今地句子', res.filter(r => r.now).length); const why = {}; for (const r of res) if (!r.now) (why[r.why] ||= []).push(r.name + ':' + r.seat); for (const [k, v] of Object.entries(why)) console.log(k, v.length, v.join(' ').slice(0, 600));
if (process.argv[2]) for (const r of res.filter(r => r.now).slice(+process.argv[2], +process.argv[2] + 40)) console.log(r.name, r.seat, r.from || 'x', '→', r.now, '|', r.title, '|', r.sent.slice(0, 110));
