"""重新生成 data/text/fanti.js（简体转繁体的对照）。加了新时期或改了文字以后运行，再到页面上看一遍：
  pip install opencc-python-reimplemented
  node tools/text/fanti.cjs > 临时文件.json
  python tools/text/fanti.py 临时文件.json data/text/fanti.js
"""
import collections
import json
import re
import sys
from opencc import OpenCC

# OpenCC 转错的，照这里改
FIX = {'平干国': '平干國', '括地志': '括地志', '范镇': '范鎮', '范鎮': '范鎮', '采用': '採用', '周济': '周濟', '并州': '并州', '打冲河': '打沖河',
       '高后': '高后', '太后': '太后', '皇后': '皇后', '咸': '咸', '坐': '坐', '拐': '拐', '槐里': '槐里', '的里数': '的里數', ' 里。': ' 里。',
       '国都里村': '國都里村',
       # 年号和君主：照出处的繁体写法
       '征和': '征和', '升平': '升平', '龙升': '龍昇', '升明': '昇明', '升元': '昇元', '天复': '天復', '圣历': '聖曆', '正历': '正曆', '初历': '初曆', '凤历': '鳳曆', '应历': '應曆',
       '冲帝': '沖帝', '冲公': '沖公', '慕容冲': '慕容沖', '高继冲': '高繼沖', '司马岳': '司馬岳', '杨干贞': '楊干貞', '元后主': '元後主', '高升泰': '高昇泰', '谷熟': '穀熟', '巨野县': '巨野縣', '巨野縣': '巨野縣', '并在大国': '併在大國', '郁秩': '郁秩', '岳阳': '岳陽', '岳州': '岳州'}
KEEP = {'里': '里', '征': '征'}   # 默认不变，要变的写成词
cc = OpenCC('s2tw')


def convert(s):
    r = list(cc.convert(s))
    assert len(r) == len(s), s
    for a, b in FIX.items():
        for m in re.finditer(re.escape(a), s):
            r[m.start():m.end()] = b
    return ''.join(r)


pairs = [(s, convert(s)) for s in json.load(open(sys.argv[1], encoding='utf8'))]
seen = collections.defaultdict(collections.Counter)
for s, r in pairs:
    for a, b in zip(s, r):
        seen[a][b] += 1
base = {a: KEEP.get(a) or o.most_common(1)[0][0] for a, o in seen.items()}


def forms(w):
    return {r[m.start():m.end()] for s, r in pairs for m in re.finditer(re.escape(w), s)}


# 和默认写法不同的地方，找最短的、写法唯一的词
words = {}
for s, r in pairs:
    for i, b in enumerate(r):
        if b == base[s[i]] or any(w in s[max(0, i - len(w) + 1):i + len(w)] for w in words):
            continue
        for n in range(2, 7):
            w = next((s[j:j + n] for j in range(max(0, i - n + 1), min(i, len(s) - n) + 1) if ' ' not in s[j:j + n] and len(forms(s[j:j + n])) == 1), None)
            if w:
                words[w] = forms(w).pop()
                break
        else:
            print('分不清：', s[max(0, i - 4):i + 5], b)
chars = ''.join(a + b for a, b in sorted(base.items()) if a != b)

rx = re.compile('|'.join(sorted(map(re.escape, words), key=len, reverse=True)))


def mine(s):
    out, at = '', 0
    for m in rx.finditer(s):
        out += ''.join(base.get(c, c) for c in s[at:m.start()]) + words[m.group()]
        at = m.end()
    return out + ''.join(base.get(c, c) for c in s[at:])


wrong = [(r, mine(s)) for s, r in pairs if mine(s) != r]
print('单字', len(chars) // 2, '词', len(words), '还原不对', len(wrong), wrong[:3])
open(sys.argv[2], 'w', encoding='utf8', newline='\n').write(f"""// 简体转繁体的对照，切换到繁体时用。只包含本站文字里出现的字，由 tools/text/fanti.py 用 OpenCC（Apache-2.0）生成，再逐个核对过。
// 古书引文不经过这里：繁体下直接显示原字。
const FANTI = {{
  // 先换这些词（同一个简体字在别处有另一种写法），前一半是简体，后一半是繁体
  words: '{' '.join(a + b for a, b in sorted(words.items()))}',
  // 再逐字换，简繁成对排列
  chars: '{chars}',
}};
""")
