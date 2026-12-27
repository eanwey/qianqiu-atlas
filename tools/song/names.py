# 州名、郡名、县名：繁 → 简；郡再配一个拼音编号。python song-names.py song-a.json song-names.json
import sys, json
from opencc import OpenCC
from pypinyin import lazy_pinyin
cc = OpenCC('t2s'); R = json.load(open(sys.argv[1], encoding='utf8')); names = {}; ids = []; used = set()
for r in R:
    for k in [r['name'], r['zhou']] + [x[0] for x in r['xians']]:
        names[k] = cc.convert(k)
    n = names[r['name']]; b = n[:-1] if n.endswith('郡') and len(n) > 1 else n
    s = 'so-' + ''.join(c for c in ''.join(lazy_pinyin(b)) if c.isascii() and c.isalnum())
    while s in used: s += '2'
    used.add(s); ids.append(s)
json.dump({'names': names, 'ids': ids}, open(sys.argv[2], 'w', encoding='utf8'), ensure_ascii=False)
