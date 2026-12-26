"""重新生成 data/text/pinyin.js（名字的汉语拼音）。加了新时期或改了名字以后运行，再跑 node check.js：
  pip install pypinyin
  node tools/text/pinyin.cjs > 临时文件.json
  python tools/text/pinyin.py 临时文件.json data/text/pinyin.js data/text/pinyin-names.js
第二个文件是政权、君主和年号的名字，页面晚一步才载入。
一般的字照 pypinyin 的词典；古地名的特殊读法写在下面三张表里。
"""
import json
import re
import sys
from pypinyin import pinyin, Style

# 有古注可引的读法：词 → 读音、出处、引文、说明。引文由 check.js --online 核对
EV = {
    '允吾': ('qiān yá', 'han28b', '應劭曰允吾音鈆牙', '鈆就是铅。'),
    '觻得': ('lù dé', 'han28b', '孟康曰觻音鹿', ''),
    '番禺': ('pān yú', 'han28b', '如淳曰番音潘禺音愚', ''),
    '酂': ('zàn', 'han28a', '孟康曰音讚', '说的是南阳郡的酂县。'),
    '羸𨻻': ('lián lǒu', 'han28b', '羸音蓮𨻻音受土簍', ''),
    '沮阳': ('zǔ yáng', 'han28b', '沮陽莽曰沮陰孟康曰音俎', '今人也有读 jū 的。'),
    '且兰': ('jū lán', 'han28a', '且音苴', ''),
    '朱提': ('shū shí', 'han28a', '朱音銖提音時', '今天的辞书注作 shū shí。'),
    '栎阳': ('yuè yáng', 'han28a', '如淳曰櫟音藥', '今天的辞书注作 yuè。'),
    '睢阳': ('suī yáng', 'han28a', '睢音雖', ''),
    '盱眙': ('xū yí', 'han28a', '應劭曰音吁怡', ''),
    '上邽': ('shàng guī', 'han28a', '邽音圭', ''),
    '土垠': ('tǔ yín', 'han28b', '垠音銀', ''),
    '酃': ('líng', 'han28a', '酃音靈', ''),
    '不其': ('bù jī', 'han28a', '如淳曰其音基', ''),
    '乐浪': ('luò láng', 'han28b', '師古曰樂音洛浪音狼', '今天一般读 lè làng。'),
    '西卷': ('xī quán', 'han28b', '孟康曰音卷師古曰音權', '原文写作西捲。'),
    '桑乾': ('sāng gān', 'han28b', '桑乾莽曰安徳孟康曰乾音干', ''),
    '阆中': ('làng zhōng', 'han28a', '師古曰閬音浪', ''),
}
# 通行的读法，pypinyin 给错了的：照今天辞书的读法改，没有逐条引出处
FIX = {
    '信都': 'xìn dū', '邛都': 'qióng dū', '武都': 'wǔ dū', '就都': 'jiù dū', '西都': 'xī dū', '新都': 'xīn dū', '宜都': 'yí dū', '平都': 'píng dū', '东都': 'dōng dū',
    '田都': 'tián dū', '朝鲜': 'cháo xiǎn', '琅邪': 'láng yá', '临菑': 'lín zī', '甾川': 'zī chuān', '会稽': 'kuài jī', '句骊': 'gōu lí', '句丽': 'gōu lí',
    '六县': 'lù xiàn', '掖': 'yè', '获降': 'huò xiáng', '得降': 'dé xiáng', '共敖': 'gōng áo', '燕': 'yān', '朝歌': 'zhāo gē',
    '房子': 'fáng zǐ', '日勒': 'rì lè', '越巂': 'yuè xī', '曲江': 'qū jiāng', '高兴': 'gāo xīng',
    '济北': 'jǐ běi', '济阴': 'jǐ yīn', '临济': 'lín jǐ', '任城': 'rén chéng', '千乘': 'qiān shèng', '长广': 'cháng guǎng', '长山': 'cháng shān',
    '番阳': 'pó yáng', '都护': 'dū hù', '獂道': 'huán dào', '冯翊': 'píng yì',
}
ONLY = {'塞': 'sài', '郇': 'xún', '祭': 'zhài'}   # 整个名字就是这一个字时才改
# 读法没有查实的：不注音。前一张是名字里含这个词的，后一张是整个名字
UNSURE = ['填夷', '填蛮', '填戎', '填狄', '厌戎', '厌狄', '乐陵', '乐鲜', '汶山', '会无', '朔调', '设屏', '阳翟', '田市', '相县']
UNSURE_ONLY = ['沾', '味', '相']
# 不是名字的小标题，不用注音
PHRASE = ['的', '周和十三诸侯', '功臣和其他', '后来增设', '今人补出', '十八王', '七雄', '小国', '王都', '三十六郡']

# 君主和年号名字里的读法，pypinyin 给错了的：照今天辞书的通行读法改，没有逐条引出处。只用在这些名字上
PEOPLE = {
    '子': 'zǐ', '共公': 'gōng gōng', '共王': 'gōng wáng', '共侯': 'gōng hóu', '厘公': 'xī gōng', '厘侯': 'xī hóu', '厘王': 'xī wáng',
    '重': 'chóng', '长庆': 'cháng qìng', '大长和': 'dà cháng hé', '晟': 'shèng', '杨干贞': 'yáng gān zhēn', '奲都': 'duǒ dū', '调露': 'tiáo lù',
    '剌': 'là', '少帝': 'shào dì', '少康': 'shào kāng', '刘禅': 'liú shàn', '句卑': 'gōu bēi', '应': 'yìng', '宝卷': 'bǎo juàn', '杨侗': 'yáng tóng',
    '李适': 'lǐ kuò', '李柷': 'lǐ zhù', '拓跋焘': 'tuò bá tāo', '李暠': 'lǐ hào', '石勒': 'shí lè', '什翼犍': 'shí yì jiān', '耶律': 'yē lǜ', '阚': 'kàn',
    '无彊': 'wú qiáng', '齐君舍': 'qí jūn shè', '齐侯剡': 'qí hóu yǎn', '夫差': 'fū chāi', '颇高': 'pō gāo',
}
# 读法没有查实的君主和年号：不注音
UNSURE_PEOPLE = ['余祭', '吴禽处', '见龙', '赵幽缪王', '不降', '明熹宗朱由校', '明孝宗朱祐樘', '汉殇帝刘玢', '卫君角']

names = json.load(open(sys.argv[1], encoding='utf8'))
people = names['people']
names = names['names']
words = {**{k: v[0] for k, v in EV.items()}, **FIX}
out, unsure = {}, []
for n in names:
    if any(p in n for p in PHRASE):
        continue
    if n in UNSURE_ONLY or any(w in n for w in UNSURE):
        unsure.append(n)
        continue
    syl = [x[0] for x in pinyin(n, style=Style.TONE)]
    assert len(syl) == len(n), n
    for w in sorted(words, key=len, reverse=True):
        i = n.find(w)
        if i >= 0:
            syl[i:i + len(w)] = words[w].split(' ')
    if n in ONLY:
        syl = [ONLY[n]]
    assert len(syl) == len(n), n
    out[n] = ' '.join(syl)
used = [w for w in list(EV) + list(FIX) + UNSURE if not any(w in n for n in names)]
assert not used, f'表里有用不到的词：{used}'
ev = {k: [v[1], v[2], v[3], v[0]] for k, v in EV.items()}   # 出处、引文、说明、读音
js = ('// 名字的汉语拼音，用 tools/text/pinyin.py 生成，不要手改。PINYIN_EV 是有古注可引的读法，PINYIN_UNSURE 是读法没有查实、所以不注音的名字\n'
      f'const PINYIN = {json.dumps(out, ensure_ascii=False)};\n'
      f'const PINYIN_EV = {json.dumps(ev, ensure_ascii=False)};\n'
      f'const PINYIN_UNSURE = {json.dumps(unsure, ensure_ascii=False)};\n')
open(sys.argv[2], 'w', encoding='utf8', newline='\n').write(js)
print('注音', len(out), '没有注音', len(unsure), unsure)

# 政权、君主、年号：带括号、斜线的名字和词典不认识的字不注音，也不算待查
words = {**words, **PEOPLE}
out2, unsure2, skip = {}, [], []
for n in people:
    if n in UNSURE_ONLY or n in UNSURE_PEOPLE or any(w in n for w in UNSURE):
        unsure2.append(n)
        continue
    syl = [x[0] for x in pinyin(n, style=Style.TONE)]
    if len(syl) != len(n) or not all(re.fullmatch(r'[a-zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ]+', s) for s in syl):
        skip.append(n)
        continue
    for w in sorted(words, key=len, reverse=True):
        for m in re.finditer(re.escape(w), n):
            syl[m.start():m.start() + len(w)] = words[w].split(' ')
    assert len(syl) == len(n), n
    out2[n] = ' '.join(syl)
used = [w for w in list(PEOPLE) + UNSURE_PEOPLE if not any(w in n for n in people)]
assert not used, f'表里有用不到的词：{used}'
js = ('// 政权、君主和年号名字的汉语拼音，用 tools/text/pinyin.py 生成，不要手改。照今天辞书的通行读法，没有逐条引出处\n'
      f'Object.assign(PINYIN, {json.dumps(out2, ensure_ascii=False)});\n'
      f'PINYIN_UNSURE.push(...{json.dumps(unsure2, ensure_ascii=False)});\n')
open(sys.argv[3], 'w', encoding='utf8', newline='\n').write(js)
print('君主和年号：注音', len(out2), '没有注音', len(unsure2), unsure2, '不注音', len(skip), skip)
