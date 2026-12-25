"""重新生成 data/nianhao.js（各政权的年号）。
名单取维基百科的固定版本（版本号写在 data/common.js 的 wNianhao 里）：
  pip install opencc-python-reimplemented
  先把这个版本的源码存成一个文本文件（action=query&revids=版本号&prop=revisions&rvprop=content）
  python tools/nianhao.py 年号列表.txt > data/nianhao.js
只照抄表里的一行：名字、起止年都从那一行里来，那一行就是引文。表里没有的不补，读不出年份的不收。
"""
import json
import re
import sys
from opencc import OpenCC

t2s = OpenCC('t2s')


def simp(s):
    """转成简体；“乾”不是“干”，高昌的“麴”姓、慕容儁的“儁”照原字"""
    r = list(t2s.convert(s))
    if len(r) != len(s):
        return t2s.convert(s)
    return ''.join(a if a in '乾麴儁' else b for a, b in zip(s, r))


def han(s):
    return re.sub(r'[^\u3400-\u4dbf\u4e00-\u9fff\U00020000-\U0003ffff\d]', '', s)


def plain(w):
    """和 check.js 的 plain 一样：去掉脚注，链接只留显示的字，只留汉字和数字"""
    w = re.sub(r'<ref[^>]*/>|<ref[\s\S]*?</ref>|<!--[\s\S]*?-->', '', w)
    w = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', w)
    w = re.sub(r'\{\{(?:YL|annotate|專|\*)\|([^{}|]*)(?:\|[^{}]*)?\}\}', r'\1', w)
    return han(w)


def text(cell):
    """一格里给人看的字"""
    cell = re.sub(r'<ref[^>]*/>|<ref[\s\S]*?</ref>|<!--[\s\S]*?-->', '', cell)
    cell = re.sub(r'\{\{[^{}]*\}\}', '', cell)
    cell = re.sub(r'\{\{[^{}]*\}\}', '', cell)
    cell = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', cell)
    cell = re.sub(r"<[^>]+>|'''?|-\{|\}-", '', cell)
    return cell.strip()


YEAR = re.compile(r'(前?)(\d+)年')


def years(span):
    ys = [(-1 if m[1] else 1) * int(m[2]) for m in YEAR.finditer(span)]
    return (ys[0], ys[-1]) if ys else None


def found(page, quote):
    at = 0
    for part in quote.split('……'):
        i = page.find(han(part), at)
        if i < 0:
            return False
        at = i + len(han(part))
    return True


def quote_of(page, cells):
    """引文：几格连着写；中间夹了脚注对不上，就用省略号隔开"""
    halves = [x for c in cells for x in c.split('－')]   # 起讫时间中间夹了注释的，起、止分开引
    for q in ('，'.join(cells), '……'.join(cells), '……'.join(halves)):
        if found(page, q):
            return q
    return None


regimes, skipped = [], []


def regime(name, src):
    for r in regimes:
        if r['name'] == name and r['src'] == src:
            return r
    regimes.append({'name': name, 'src': src, 'eras': []})
    return regimes[-1]


# ---------- 年号列表：各政权自己的表（“某地其他势力的年号”不收） ----------
nh = open(sys.argv[1], encoding='utf8').read()
nh = nh[:nh.index('==中華民國')]
nh_plain = plain(nh)
for table in re.findall(r'^\{\|[\s\S]*?^\|\}', nh, re.M):
    cap = re.search(r"^\|\+\s*'''(续)?\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", table, re.M)
    if not cap:
        continue
    r = regime(simp(cap[2]), 'wNianhao')
    for row in re.split(r'^\|-.*$', table, flags=re.M)[1:]:
        row = row.strip()
        head = re.match(r'!\s*colspan=\d+\s*\|(.*)', row)
        if head:
            continue   # 这一行是君主的名字和在位年
        if not row.startswith('|') or row.startswith('|}'):
            continue
        cells = row.split('\n')[0][1:].split('||')
        if len(cells) < 3 or 'colspan' in cells[1]:
            skipped.append((r['name'], text(cells[0]), '原定而没有用' if len(cells) > 1 and 'colspan' in cells[1] else '格式'))
            continue
        name, span, dur = text(cells[0]), text(cells[1]), text(cells[2])
        ys, q = years(span), quote_of(nh_plain, [name, span, dur] if dur else [name, span])
        if not ys or not q or not name or '？' in span or ys[0] > ys[1] or len(YEAR.findall(span)) > 2:
            skipped.append((r['name'], name, span))
            continue
        r['eras'].append([simp(name), ys[0], ys[1], q, simp(span)])

regimes = [r for r in regimes if r['eras']]
first = '第一个年号出现在西汉汉武帝时期，年号为建元（前140年－前135年）。此前的帝王只有年数，没有年号。'
assert found(nh_plain, first)
out = ['// 各政权的年号。由 tools/nianhao.py 从维基百科“中国年号列表”的固定版本生成，不要手改。',
       '// 每一行：年号（简体）、起年、止年、出处里的那一行（引文，照原字）、出处写的起讫时间（带月份）。',
       '// 年份是出处写的公历年，前 140 年写成 -140。出处没有列的政权，这里也没有。',
       'const FIRST_ERA = ' + json.dumps({'src': 'wNianhao', 'ev': first}, ensure_ascii=False) + ';',
       'const REGIMES = [']
for r in regimes:
    out.append('  { name: %s, src: %s,' % (json.dumps(r['name'], ensure_ascii=False), json.dumps(r['src'])))
    for key in ('eras',):
        out.append('    %s: [' % key)
        out += ['      ' + json.dumps(x, ensure_ascii=False) + ',' for x in r[key]]
        out.append('    ],')
    out.append('  },')
out.append('];')
sys.stdout.reconfigure(encoding='utf8', newline='\n')
print('\n'.join(out))
print('政权 %d，年号 %d；没有收 %d 行' % (len(regimes), sum(len(r['eras']) for r in regimes), len(skipped)), file=sys.stderr)
for s in skipped:
    print('  没有收：', *s, file=sys.stderr)
