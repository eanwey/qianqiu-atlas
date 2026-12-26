// 自动规则没收的大州：人给出该在的今地名，程序在它的州、县词条里找写明这一点的一句。找到才算；写进 m2.json
const fs = require('fs'); const { out, W, clean, simp: simp0 } = require('./m1.cjs');
const X2 = JSON.parse(fs.readFileSync('tx2.json', 'utf8')), TT = JSON.parse(fs.readFileSync('t2s-b.json', 'utf8')), simp = s => [...s].map(c => TT[c] ?? c).join('') ;
const S2 = s => simp0(s) === s ? simp(s) : simp0(s);
const M = JSON.parse(fs.readFileSync('m2.json', 'utf8'));
const WANT = `徐州:徐州市 齐州:济南市 青州:青州市 兖州:兖州区 泗州:盱眙县 颍州:阜阳市 汝州:汝州市 河中府:永济市|蒲州镇 泽州:晋城市 汾州:汾阳市 代州:代县 忻州:忻州市 云州:大同市 蔚州:灵丘县 沁州:沁源县 赵州:赵县 定州:定州市 易州:易县 瀛州:河间市 沧州:沧县 景州:东光县|阜城县 檀州:密云区 平州:卢龙县 营州:朝阳市 卫州:卫辉市 梁州:汉中市 襄州:襄阳市 荆州:荆州市 唐州:泌阳县 均州:丹江口市 房州:房县 郢州:京山市|钟祥市 硖州:宜昌市 巴州:巴中市 渝州:重庆市|渝中区 楚州:淮安市|淮安区 滁州:滁州市 和州:和县 光州:潢川县 黄州:黄冈市|黄州区 安州:安陆市 舒州:潜山市 寿州:寿县 常州:常州市 苏州:苏州市 杭州:杭州市 睦州:建德市|淳安县 衢州:衢州市 处州:丽水市 台州:临海市 福州:福州市 建州:建瓯市 汀州:长汀县 饶州:鄱阳县 抚州:抚州市 吉州:吉安市 袁州:宜春市 鄂州:武汉市|武昌区 潭州:长沙市 永州:永州市 连州:连州市 辰州:沅陵县 播州:遵义市 秦州:天水市 成州:成县|礼县 兰州:兰州市 河州:临夏市 瓜州:瓜州县 北庭都护府:吉木萨尔县 会州:靖远县 成都府:成都市 彭州:彭州市 眉州:眉山市 普州:安岳县 陵州:仁寿县 荣州:荣县 简州:简阳市 松州:松潘县 文州:文县 龙州:江油市|平武县 利州:广元市 雅州:雅安市 邛州:邛崃市 扶州:九寨沟县 广州:广州市 梧州:梧州市 新州:新兴县 封州:封开县 象州:象州县 宾州:宾阳县 贵州:贵港市 藤州:藤县 澄州:上林县 宁州:宁县 原州:固原市 银州:横山区|米脂县 丰州:五原县 隋州:随州市 蕲州:蕲春县 施州:恩施市 鄯州:乐都区 泾州:泾川县 庆州:庆阳市 夏州:靖边县 灵州:利通区|吴忠市 淄州:淄川区 朔州:朔城区|朔州市 相州:安阳市 贝州:清河县 洺州:永年区 冀州:冀州区 幽州:西城区`.split(/\s+/).map(x => x.split(':'));
const sents = t => clean(t).split(/[。；\n]/).map(s => s.trim()).filter(s => s && s.length < 190);
let ok = 0; const miss = [];
for (const [name, want] of WANT) { const i = out.findIndex((o, i) => o.name === name && !M[i].now); if (i < 0) { miss.push(name + '?'); continue; }
  const o = out[i], r = o.row || {}, seat = M[i].seat, wants = want.split('|'), best = [];
  for (const [k, sp] of [['x', r.slink && W[r.slink]], ['x', X2[seat + '县']], ['z', r.zlink && W[r.zlink]]]) { if (!sp || sp.dis) continue;
    for (const s of sents(sp.text)) { const t = S2(s), w = wants.find(w => new RegExp('今[^，。；]{0,14}' + w.replace(/[市县区镇]$/, '')).test(t)); if (!w) continue;
      const sc = (/治/.test(t) ? 2 : 0) + (t.includes(seat) ? 2 : 0) + (/唐|隋/.test(t) ? 1 : 0) + (t.includes(name.replace(/[州府]$/, '')) ? 1 : 0) - (/[汉漢]|三国|三國/.test(t.split('今')[0]) && !t.includes(seat) ? 3 : 0);
      best.push({ sc, k, sp, s, w }); } }
  best.sort((a, b) => b.sc - a.sc); const b = best[0];
  if (!b || b.sc < 2) { miss.push(name); continue; }
  ok++; Object.assign(M[i], { from: b.k, title: b.sp.title, rev: b.sp.rev, sent: b.s, now: b.w, hand: 1 });
  console.log(name, seat, b.k + b.sc, '→', b.w, '|', b.s.slice(0, 84)); }
fs.writeFileSync('m2.json', JSON.stringify(M));
console.log('找到', ok, '没找到', miss.length, miss.join(' '));
