# 郡名、县名：繁 → 简，郡名再配一个拼音编号。python names.py d.json names2.json
import sys, json
from opencc import OpenCC
from pypinyin import lazy_pinyin
cc = OpenCC('t2s'); R = json.load(open(sys.argv[1], encoding='utf8')); out = {}; used = set()
fix = lambda s: cc.convert(s).replace('甯', '宁').replace('曆', '历')
for r in R:
    for k in (r['name'], r['seat'], r['zhou']):
        out[k] = [fix(k)]
    slug = 'sui-' + ''.join(lazy_pinyin(fix(r['name'])[:-1].replace('彤', '丹')))
    while slug in used: slug += '2'
    used.add(slug); out[r['name']].append(slug)
json.dump(out, open(sys.argv[2], 'w', encoding='utf8'), ensure_ascii=False)
