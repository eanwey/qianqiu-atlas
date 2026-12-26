// 人看过以后的取舍：DROP 是自动找到、但那一句说的不是隋朝这个治所的；HAND 是人说出今地、在词条里找到写明这一点的一句。输出 sui/d.json
const fs = require('fs'), R = JSON.parse(fs.readFileSync('sui/c.json', 'utf8'));
const clean = t => { t = t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, ''); for (let i = 0; i < 6; i++) t = t.replace(/\{\{[^{}]*\}\}/g, ''); return t.replace(/\[\[(?:File|Image|文件|檔案)[^\]]*\]\]/gi, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/-\{([^{}]*)\}-/g, '$1').replace(/'''?/g, ''); };
const DROP = '弘化郡 鹽川郡 榆林郡 澆河郡 西城郡 巴郡 越巂郡 汝南郡 渤海郡 魏郡 漁陽郡 北海郡 下邳郡 同安郡 吳郡 南康郡 南海郡 永平郡 合浦郡 舂陵郡'.split(' ');
// 郡、词条（取的时候问的题目）、句子里的一段、今地
const HAND = [
  ['弘化郡', 'j', '治所在合水县（今甘肃省庆城县）', '庆城县'], ['鹽川郡', 'j', '治所在五原县（今陕西省定边县）', '定边县'], ['榆林郡', 'j', '治所在榆林县（今内蒙古自治区准格尔旗', '准格尔旗'],
  ['澆河郡', 'j', '治所在河津县（今贵德县境）', '贵德县'], ['西城郡', 'j', '治金川县（今陕西省安康市）', '安康市'], ['巴東郡', 'j', '即今重庆市奉节县白帝城', '奉节县'],
  ['渤海郡', 'j', '治所在阳信县（今山东省阳信县', '阳信县'], ['魏郡', 'j', '郡治南迁到了安阳县（今安阳市市区）', '安阳市'], ['同安郡', 'j', '治所在怀宁县（今安徽省潜山市）', '潜山市'],
  ['舂陵郡', 'j', '治所在枣阳县（即今湖北省枣阳市）', '枣阳市'], ['鐘離郡', 'x', '治所在今安徽省凤阳县东北', '凤阳县'], ['廬江郡', 'x', '县城在今庐阳区', '庐阳区'],
  ['宣城郡', 'x', '隋朝时设置的县，在今安徽省宣城市境', '宣城市'], ['吳郡', 'j', '治所在吴县（在今江苏省苏州市市区）', '苏州市'], ['交趾郡', 'x', '古县名，在今越南河内', '河内市'],
  ['定襄郡', 'j', '大利縣（治所在今和林格爾縣境內）', '和林格尔县'], ['珠崖郡', 'j', '領義倫縣（治今海南儋州市西北）', '儋州市'], ['竟陵郡', 'j', '今湖北省钟祥市', '钟祥市'],
  ['巴陵郡', 'x', '治所在今湖南岳阳', '岳阳市'], ['平武郡', 'x', '于今平武南坝置江油县', '平武县'], ['龍川郡', 'x', '境域大部在今廣東省惠州市内', '惠州市'], ['襄陽郡', 'j', '治所在襄阳县（', '襄城区'],
  ['涿郡', '蓟城', '是位于今北京城区西南的古代城市', '北京市'],
];
const page = t => { const f = 'wiki/p-' + t.replace(/\//g, '_') + '.json'; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const res = R.map(r => { const h = HAND.find(h => h[0] === r.name); let o = { ...r };
  if (DROP.includes(r.name)) for (const k of ['title', 'rev', 'sent', 'now', 'from']) delete o[k];
  if (h) { const pg = page(h[1] === 'j' ? r.jlink : h[1] === 'x' ? r.xlink : h[1]), s = clean(pg.text).split(/[。；\n]/).map(s => s.trim()).find(s => s.includes(h[2])); if (!s) throw new Error('找不到句子 ' + h.join(' '));
    o = { ...o, title: pg.title, rev: pg.rev, sent: s.replace(/^\*+\s*/, ''), now: h[3], from: 'o' }; }
  return o; });
fs.writeFileSync('sui/d.json', JSON.stringify(res)); fs.writeFileSync('sui/now.txt', [...new Set(res.map(r => r.now).filter(Boolean))].join('\n'));
console.log('郡', res.length, '有今地', res.filter(r => r.now).length, '今地名', new Set(res.map(r => r.now).filter(Boolean)).size, '最长的句子', Math.max(...res.filter(r => r.sent).map(r => r.sent.length)));
