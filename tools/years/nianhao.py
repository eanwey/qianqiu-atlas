"""重新生成 data/shared/nianhao.js（各政权的君主和年号）。
两份名单都取维基百科的固定版本（版本号写在 data/shared/common.js 的 wNianhao、wJunzhu 里）：
  pip install opencc-python-reimplemented
  先把两个版本的源码各存成一个文本文件（action=query&revids=版本号&prop=revisions&rvprop=content）
  python tools/years/nianhao.py 年号列表.txt 君主列表.txt 诸侯国君主列表.txt > data/shared/nianhao.js
（第三份是“周朝诸侯国君主列表”，版本号在 wZhuhou 里；不给就不收春秋的诸侯国）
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


regimes, skipped, unders = [], [], {}


def regime(name, src):
    for r in regimes:
        if r['name'] == name and r['src'] == src:
            return r
    regimes.append({'name': name, 'src': src, 'rulers': [], 'eras': []})
    return regimes[-1]


# ---------- 君主列表：商、周、战国七雄、秦、西汉武帝以前 ----------
jz = open(sys.argv[2], encoding='utf8').read()
jz_plain = plain(jz)


def section(w, head, level='=='):
    m = re.search(r'^%s\s*%s\s*%s\s*$' % (level, re.escape(head), level), w, re.M)
    rest = w[m.end():]
    end = re.search(r'^==[^=]', rest, re.M)
    return rest[:end.start()] if end else rest


def rows(table):
    for row in re.split(r'^\|-.*$', table, flags=re.M):
        lines = [l for l in row.strip().split('\n') if l.strip()]
        if not lines:
            continue
        if lines[0].startswith('!'):
            yield 'head', [text(c) for c in re.split(r'\|\||!!', re.sub(r'^!\s*(?:[^|\[]*\|)?', '', lines[0]))]
            continue
        cells = []
        for l in lines:
            if l.startswith('|}') or l.startswith('{|') or l.startswith('|+'):
                continue
            if l.startswith('|'):
                cells += [text(re.sub(r'^\s*(?:(?:style|width|rowspan|colspan|align)=[^|]*\|)', '', c)) for c in l[1:].split('||')]
        if cells:
            yield 'row', cells


def add_ruler(r, page, name, cells, span, note=''):
    ys = years(span)
    q = quote_of(page, cells)
    if not ys or not q or not name:
        skipped.append((r['name'], name, span))
        return
    r['rulers'].append([simp(name), ys[0], ys[1], q] + ([note] if note else []))


# 夏：出处只有世系，没有公元年份
xia = section(jz, '[[夏朝|夏]]')
xia_names = []
for row in re.split(r'^\|-.*$', xia, flags=re.M)[1:]:
    if not re.match(r'\s*!\d+', row):
        continue
    m = re.search(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', re.sub(r'<ref[\s\S]*?</ref>|<ref[^>]*/>', '', row))
    xia_names.append(m[1])
xia_quote = '……'.join(xia_names)
assert found(jz_plain, xia_quote) and len(xia_names) == 17, xia_names

r = regime('商', 'wJunzhu')
for kind, c in rows(section(jz, '[[商朝|商]]')):
    if kind == 'row' and len(c) >= 4 and years(c[3]):
        # 庙号、日名、名、在位时间；名字写“日名（名）”
        add_ruler(r, jz_plain, '%s（%s）' % (c[1], c[2]) if c[1] else c[2], [x for x in c[1:4] if x], c[3], '约' if '约' in c[3] or '約' in c[3] else '')

now = None
for kind, c in rows(section(jz, '[[周朝|周]]')):
    if kind == 'head' and c[0] in ('西周', '东周'):
        now = regime('周', 'wJunzhu')
    elif kind == 'row' and now and len(c) >= 3:
        add_ruler(now, jz_plain, '周' + c[0] if c[0].endswith('王') or '王（' in c[0] or '/' in c[0] else c[0] or c[1], [x for x in c[:3] if x], c[2], '约' if '约' in c[2] or '約' in c[2] else '')

now = None
for kind, c in rows(section(jz, '[[战国七雄]]（王）')):
    if kind == 'head' and len(c) == 1 and len(c[0]) == 1:
        state = simp(c[0])
        now = regime(state + '国' if state == '秦' else state, 'wJunzhu')
    elif kind == 'row' and now and len(c) >= 3:
        add_ruler(now, jz_plain, (now['name'][0] + c[0]) if c[0] else c[1], [x for x in c[:3] if x], c[2])

r = regime('秦', 'wJunzhu')
for kind, c in rows(section(jz, '[[秦朝|秦]]')):
    if kind == 'row' and len(c) >= 3:
        add_ruler(r, jz_plain, (c[0] + c[1]) if c[0] else c[1], [x for x in c[:3] if x], c[2])

now = None
for kind, c in rows(section(jz, '[[漢朝|漢]]')):
    if kind == 'head' and len(c) == 1:
        now = regime('西汉', 'wJunzhu') if c[0] == '西汉' else None
    elif kind == 'row' and now and len(c) >= 5 and years(c[4]) and years(c[4])[0] < -141:
        # 庙号、谥号、姓名、年号、统治时间；武帝起年号列表里有，这里只收到景帝
        add_ruler(now, jz_plain, c[1] + c[2], [x for x in (c[1], c[2], c[4]) if x], c[4])

# ---------- 年号列表：各政权自己的表（“某地其他势力的年号”不收） ----------
nh = open(sys.argv[1], encoding='utf8').read()
nh = nh[:nh.index('==中華民國')]
nh_plain = plain(nh)
for table in re.findall(r'^\{\|[\s\S]*?^\|\}', nh, re.M):
    cap = re.search(r"^\|\+\s*'''(续)?\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", table, re.M)
    if not cap:
        continue
    r = regime(simp(cap[2]), 'wNianhao')
    ruler = under = None   # under：这一段年号列在谁的名下（标题那一行）
    for row in re.split(r'^\|-.*$', table, flags=re.M)[1:]:
        row = row.strip()
        head = re.match(r'!\s*colspan=\d+\s*\|(.*)', row)
        if head:
            t = text(head[1])
            m = re.match(r'(.*?)（在位：(.*)）$', t)
            ruler = None
            under = [simp(m[1] if m else t), t] if found(nh_plain, t) and '？' not in t else None
            if m and years(m[2]):
                q = t if found(nh_plain, t) else None
                if q:
                    # 退位又复位的写着两段，用分号隔开，各成一行；分号后面不是年份的只是说明
                    if '？' not in m[1]:
                        for part in m[2].split('；'):
                            if re.fullmatch(r'[\d年－─？前約约 ]+', part):
                                r['rulers'].append([simp(m[1]), *years(part), q])
                    ruler = simp(m[1])
                    continue
            skipped.append((r['name'], t, '君主'))
            continue
        if not row.startswith('|') or row.startswith('|}'):
            continue
        cells = row.split('\n')[0][1:].split('||')
        if len(cells) < 3 or 'colspan' in cells[1]:
            skipped.append((r['name'], text(cells[0]), '原定而没有用' if len(cells) > 1 and 'colspan' in cells[1] else '格式'))
            continue
        name, span, dur = text(cells[0]), text(cells[1]), text(cells[2])
        ys, q = years(span), quote_of(nh_plain, [name, span, dur] if dur else [name, span])
        if not ys or not q or not name or '？' in name + span or ys[0] > ys[1] or len(YEAR.findall(span)) > 2:
            skipped.append((r['name'], name, span))
            continue
        r['eras'].append([simp(name), ys[0], ys[1], q, simp(span)])
        if under:
            unders[id(r['eras'][-1])] = under

# 年号列表里没有单独一行的君主，从君主列表补；武周只从改国号的 690 年算起，神龙元年唐朝已经恢复
MORE = {
    '唐朝': [('唐哀帝李柷', '昭宣光烈孝皇帝，李柷，天祐，904年－907年')],
    '武周': [('武曌', '则天顺圣皇后……690年－705年')],
    '后汉': [('汉隐帝刘承祐', '隱皇帝，劉承祐，乾祐，948年－950年')],
    '后周': [('周世宗郭荣', '世宗，睿武孝文皇帝，郭榮，顯德，954年－959年'), ('周恭帝柴宗训', '恭皇帝，柴宗訓，顯德，959年－960年')],
}
regime('武周', 'wNianhao')['rulers'] = []
moved = [e for e in regime('武周', 'wNianhao')['eras'] if e[0] == '神龙']
assert len(moved) == 1
regime('武周', 'wNianhao')['eras'].remove(moved[0])
regime('唐朝', 'wNianhao')['eras'].append(moved[0])
for name, kings in MORE.items():
    assert all(found(jz_plain, q) for _, q in kings), name
    at = next(i for i, r in enumerate(regimes) if r['name'] == name)
    regimes.insert(at + 1, {'name': name, 'src': 'wJunzhu', 'rulers': [[k, *years(q), q] for k, q in kings], 'eras': []})
# ---------- 周朝诸侯国君主列表：春秋图上的二十个诸侯国 ----------
# 只收在位到前 770 年以后、起止年都写明的；七雄称王以后的君主上面那份名单已经有了，不重复收
STATES = '魯國 鲁|齐国 齐|晋国 晋|秦国 秦国|楚国 楚|宋國 宋|衛國 卫|陳國 陈|蔡國 蔡|曹國 曹|鄭國 郑|燕国 燕|吴国 吴|許國 许|莒国 莒|越国 越|邾国 邾|滕国 滕|薛国 薛|杞国 杞'
DASH = '－─—–-'
if len(sys.argv) > 3:
    zh = open(sys.argv[3], encoding='utf8').read()
    zh_plain = plain(zh)
    after = next(i for i, r in enumerate(regimes) if r['name'] == '周') + 1
    for pair in STATES.split('|'):
        head, name = pair.split(' ')
        m = re.search(r'^===\s*\[\[(?:[^\]|]*\|)?%s\]\].*$' % head, zh, re.M)
        body = zh[m.end():]
        body = body[:re.search(r'^==', body, re.M).start()]
        old = [i for i, r in enumerate(regimes) if r['name'] == name and r['rulers'] and r['rulers'][0][1] < 0]   # 后世同名的（刘宋、南齐）不算
        before = min(k[1] for i in old for k in regimes[i]['rulers']) if old else 9999
        r = {'name': name, 'src': 'wZhuhou', 'rulers': [], 'eras': []}
        for kind, cells in rows(body):
            if kind != 'row':
                continue
            span = next((c for c in cells if re.search(r'前\d+年', c)), '')
            # 一格里写了两种年份的（“舊誤作”“《年表》作”），年份取前一种，整格都引，读的人看得到另一种
            first = re.split(r'舊|《|前\d+年改元', span)[0]
            n = len(YEAR.findall(first))
            whole = n == 2 and '？' not in first and '?' not in first and '前年' not in first or n == 1 and re.fullmatch(r'約?前\d+年(\d+月[%s]\d+月)?' % DASH, span)
            title = next((c for c in cells if c and not c.isdigit()), '')
            if not span or title == span:
                continue
            king = re.split(r'[（(《，,、 ]|或|一作|舊', title)[0]
            ys = years(first)
            if not whole or not king:
                skipped.append((name, king, span))
                continue
            if ys[1] < -770 or ys[0] >= before:
                continue
            q = quote_of(zh_plain, [title, span])
            assert q, (name, title, span)
            r['rulers'].append([simp(king), ys[0], ys[1], q] + (['约'] if re.search('約|约|左右', first) else []))
        # 楚国那一节只有一个模板，没有表；楚武王以后上面那份名单有
        assert r['rulers'] or name == '楚', name
        if r['rulers']:
            regimes.insert(old[0] if old else after, r)
            after += not old
regimes = [r for r in regimes if r['rulers'] or r['eras']]
# 有的年号比它名下那位君主的在位年份长（出处自己对不上）：这样的年号后面记下它列在谁的名下、那一行标题
for r in regimes:
    kings = [k for o in regimes if o['name'] == r['name'] for k in o['rulers']]
    for e in r['eras']:
        if id(e) in unders and any(not any(k[1] <= y <= k[2] for k in kings) for y in range(e[1], e[2] + 1)):
            e += unders[id(e)]
first = '第一个年号出现在西汉汉武帝时期，年号为建元（前140年－前135年）。此前的帝王只有年数，没有年号。'
assert found(nh_plain, first)
out = ['// 各政权的君主和年号。由 tools/years/nianhao.py 从维基百科两份名单的固定版本生成，不要手改。',
       '// 每一行：名字（简体）、起年、止年、出处里的那一行（引文，照原字）。君主的第五项“约”表示出处写着“约”；年号的第五项是出处写的起讫时间（带月份）；有的年份出处没有列君主，这样的年号后面多两项：它列在谁的名下、那一行标题。',
       '// 年份是出处写的公历年，前 141 年写成 -141。出处没有列的政权和君主，这里也没有。',
       'const XIA_KINGS = ' + json.dumps({'names': [simp(n) for n in xia_names], 'src': 'wJunzhu', 'ev': xia_quote}, ensure_ascii=False) + ';',
       'const FIRST_ERA = ' + json.dumps({'src': 'wNianhao', 'ev': first}, ensure_ascii=False) + ';',
       'const REGIMES = [']
for r in regimes:
    out.append('  { name: %s, src: %s,' % (json.dumps(r['name'], ensure_ascii=False), json.dumps(r['src'])))
    for key in ('rulers', 'eras'):
        out.append('    %s: [' % key)
        out += ['      ' + json.dumps(x, ensure_ascii=False) + ',' for x in r[key]]
        out.append('    ],')
    out.append('  },')
out.append('];')
sys.stdout.reconfigure(encoding='utf8', newline='\n')
print('\n'.join(out))
print('政权 %d，君主 %d，年号 %d；没有收 %d 行' % (len(regimes), sum(len(r['rulers']) for r in regimes), sum(len(r['eras']) for r in regimes), len(skipped)), file=sys.stderr)
for s in skipped:
    print('  没有收：', *s, file=sys.stderr)
