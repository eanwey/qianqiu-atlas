"""重新生成 data/pinyin.js（名字的汉语拼音）。加了新时期或改了名字以后运行，再跑 node check.js：
  pip install pypinyin
  node tools/pinyin.cjs > 临时文件.json
  python tools/pinyin.py 临时文件.json data/pinyin.js
一般的字照 pypinyin 的词典；古地名的特殊读法写在下面三张表里。
"""
import json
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
}
# 通行的读法，pypinyin 给错了的：照今天辞书的读法改，没有逐条引出处
FIX = {
    '信都': 'xìn dū', '邛都': 'qióng dū', '武都': 'wǔ dū', '就都': 'jiù dū', '西都': 'xī dū', '新都': 'xīn dū', '宜都': 'yí dū', '平都': 'píng dū',
    '田都': 'tián dū', '朝鲜': 'cháo xiǎn', '琅邪': 'láng yá', '临菑': 'lín zī', '甾川': 'zī chuān', '会稽': 'kuài jī', '句骊': 'gōu lí', '句丽': 'gōu lí',
    '六县': 'lù xiàn', '掖': 'yè', '桑乾': 'sāng gān', '获降': 'huò xiáng', '得降': 'dé xiáng', '共敖': 'gōng áo', '燕': 'yān', '朝歌': 'zhāo gē',
    '房子': 'fáng zǐ', '日勒': 'rì lè', '阆中': 'làng zhōng', '越巂': 'yuè xī', '曲江': 'qū jiāng', '高兴': 'gāo xīng',
    '济北': 'jǐ běi', '济阴': 'jǐ yīn', '临济': 'lín jǐ', '任城': 'rén chéng', '千乘': 'qiān shèng', '长广': 'cháng guǎng', '长山': 'cháng shān',
    '番阳': 'pó yáng', '獂道': 'huán dào', '冯翊': 'píng yì',
}
ONLY = {'塞': 'sài', '郇': 'xún', '祭': 'zhài'}   # 整个名字就是这一个字时才改
# 读法没有查实的：不注音。前一张是名字里含这个词的，后一张是整个名字
UNSURE = ['不其', '填夷', '填蛮', '填戎', '填狄', '厌戎', '厌狄', '乐浪', '乐陵', '乐鲜', '西卷', '汶山', '会无', '朔调', '设屏', '阳翟', '田市', '相县']
UNSURE_ONLY = ['沾', '味', '相']
# 不是名字的小标题，不用注音
PHRASE = ['的', '周和十三诸侯', '功臣和其他', '后来增设', '今人补出', '十八王', '七雄', '小国', '王都', '三十六郡']

names = json.load(open(sys.argv[1], encoding='utf8'))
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
js = ('// 名字的汉语拼音，用 tools/pinyin.py 生成，不要手改。PINYIN_EV 是有古注可引的读法，PINYIN_UNSURE 是读法没有查实、所以不注音的名字\n'
      f'const PINYIN = {json.dumps(out, ensure_ascii=False)};\n'
      f'const PINYIN_EV = {json.dumps(ev, ensure_ascii=False)};\n'
      f'const PINYIN_UNSURE = {json.dumps(unsure, ensure_ascii=False)};\n')
open(sys.argv[2], 'w', encoding='utf8', newline='\n').write(js)
print('注音', len(out), '没有注音', len(unsure), unsure)
