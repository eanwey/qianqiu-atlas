"""重新生成 data/shared/benji.js：两汉、三国、两晋、隋的年号拿《汉书》《后汉书》《三国志》《晋书》《隋书》的纪传对一遍。
  pip install opencc-python-reimplemented
  先把三十七卷纪传的固定版本存成一个文件（版本号见下面 CHAPTERS）：
    action=query&prop=revisions&rvprop=ids|content&rvslots=main&formatversion=2&revids=版本号用|隔开
  python tools/years/benji.py 本纪.json > data/shared/benji.js
怎么对：本纪里以“某年”开头的一段是一年的开始。从“年号元年”那一段数到最后一年，是这个年号在本纪里用了几年；
名单的止年减起年加一，或再少一（年中改元，那一年算在后一个年号头上），就算相符。
没有单独起一段的年号，只找“改元”“年号元年”的字样，算名字见于本纪。找不到的照实写。
"""
import json
import re
import sys
from opencc import OpenCC

t2s = OpenCC('t2s')
# 版本号 → 出处的键、卷名
CHAPTERS = {
    14153958: ('han6', '《漢書》（维基文库点校本）卷6·武帝紀', '汉·班固'), 14153960: ('han7', '《漢書》（维基文库点校本）卷7·昭帝紀', '汉·班固'),
    14153962: ('han8', '《漢書》（维基文库点校本）卷8·宣帝紀', '汉·班固'), 14153964: ('han9', '《漢書》（维基文库点校本）卷9·元帝紀', '汉·班固'),
    14153966: ('han10', '《漢書》（维基文库点校本）卷10·成帝紀', '汉·班固'), 14153968: ('han11', '《漢書》（维基文库点校本）卷11·哀帝紀', '汉·班固'),
    14153971: ('han12', '', ''),   # 已经登记在 data/periods/xin.js
    14158070: ('hhs1a', '《後漢書》（维基文库点校本）卷1上·光武帝紀上', '南朝宋·范晔，唐·李贤注'), 14158074: ('hhs1b', '《後漢書》（维基文库点校本）卷1下·光武帝紀下', '南朝宋·范晔，唐·李贤注'),
    14158079: ('hhs2', '《後漢書》（维基文库点校本）卷2·明帝紀', '南朝宋·范晔，唐·李贤注'), 14158130: ('hhs3', '《後漢書》（维基文库点校本）卷3·章帝紀', '南朝宋·范晔，唐·李贤注'),
    14158161: ('hhs4', '《後漢書》（维基文库点校本）卷4·和帝殤帝紀', '南朝宋·范晔，唐·李贤注'), 14158186: ('hhs5', '《後漢書》（维基文库点校本）卷5·安帝紀', '南朝宋·范晔，唐·李贤注'),
    14158209: ('hhs6', '《後漢書》（维基文库点校本）卷6·順帝沖帝質帝紀', '南朝宋·范晔，唐·李贤注'), 14158236: ('hhs7', '《後漢書》（维基文库点校本）卷7·桓帝紀', '南朝宋·范晔，唐·李贤注'),
    14158268: ('hhs8', '《後漢書》（维基文库点校本）卷8·靈帝紀', '南朝宋·范晔，唐·李贤注'), 14158299: ('hhs9', '《後漢書》（维基文库点校本）卷9·獻帝紀', '南朝宋·范晔，唐·李贤注'),
    14160154: ('sgz2', '《三國志》（维基文库点校本）卷2·魏書·文帝紀', '晋·陈寿，南朝宋·裴松之注'),
    14160156: ('sgz3', '《三國志》（维基文库点校本）卷3·魏書·明帝紀', '晋·陈寿，南朝宋·裴松之注'),
    14160158: ('sgz4', '《三國志》（维基文库点校本）卷4·魏書·三少帝紀', '晋·陈寿，南朝宋·裴松之注'),
    14160219: ('sgz32', '《三國志》（维基文库点校本）卷32·蜀書·先主傳', '晋·陈寿，南朝宋·裴松之注'),
    14160221: ('sgz33', '《三國志》（维基文库点校本）卷33·蜀書·後主傳', '晋·陈寿，南朝宋·裴松之注'),
    14160256: ('sgz47', '《三國志》（维基文库点校本）卷47·吳書·吳主傳', '晋·陈寿，南朝宋·裴松之注'),
    14160258: ('sgz48', '《三國志》（维基文库点校本）卷48·吳書·三嗣主傳', '晋·陈寿，南朝宋·裴松之注'),
    14158564: ('js3', '《晉書》（维基文库点校本）卷3·武帝紀', '唐·房玄龄等'),
    14158566: ('js4', '《晉書》（维基文库点校本）卷4·惠帝紀', '唐·房玄龄等'),
    14158568: ('js5', '《晉書》（维基文库点校本）卷5·懷帝愍帝紀', '唐·房玄龄等'),
    14158570: ('js6', '《晉書》（维基文库点校本）卷6·元帝明帝紀', '唐·房玄龄等'),
    14158573: ('js7', '《晉書》（维基文库点校本）卷7·成帝康帝紀', '唐·房玄龄等'),
    14158576: ('js8', '《晉書》（维基文库点校本）卷8·穆帝哀帝海西公紀', '唐·房玄龄等'),
    14158578: ('js9', '《晉書》（维基文库点校本）卷9·簡文帝孝武帝紀', '唐·房玄龄等'),
    14158580: ('js10', '《晉書》（维基文库点校本）卷10·安帝恭帝紀', '唐·房玄龄等'),
    14167882: ('ss1', '《隋書》（维基文库点校本）卷1·高祖紀上', '唐·魏徵等'),
    14167884: ('ss2', '《隋書》（维基文库点校本）卷2·高祖紀下', '唐·魏徵等'),
    14167886: ('ss3', '《隋書》（维基文库点校本）卷3·煬帝紀上', '唐·魏徵等'),
    14167888: ('ss4', '《隋書》（维基文库点校本）卷4·煬帝紀下', '唐·魏徵等'),
    14167890: ('ss5', '《隋書》（维基文库点校本）卷5·恭帝紀', '唐·魏徵等'),
}
# 哪几个政权的年号在哪几卷里找：不同朝代有同名的年号，分开数
GROUPS = [(('西汉', '东汉'), ('han', 'hhs')), (('曹魏',), ('sgz2', 'sgz3', 'sgz4')), (('蜀汉',), ('sgz32', 'sgz33')), (('孙吴',), ('sgz47', 'sgz48')),
          (('西晋',), ('js3', 'js4', 'js5')), (('东晋',), ('js6', 'js7', 'js8', 'js9', 'js10')), (('隋朝',), ('ss',))]
CONTINUES = ('hhs1b', 'ss2', 'ss4')   # 一位皇帝分上下两卷的：年号接着数
ALIAS = {'建武中元': '中元', '凤凰': '凤皇'}   # 名单写作建武中元、凤凰，史书只写中元、鳳皇
# 没有单独起一段、也不是“改元某某”写法的：手工指定引文
EXTRA = {'太初元将': ['han11', '太初元將元年'], '光熹': ['hhs9', '詔除光熹昭寧永漢三號還復中平六年'], '昭宁': ['hhs9', '詔除光熹昭寧永漢三號還復中平六年'], '永汉': ['hhs9', '詔除光熹昭寧永漢三號還復中平六年'], '中平189': ['hhs9', '詔除光熹昭寧永漢三號還復中平六年']}


def han(s):
    return re.sub(r'[^\u3400-\u4dbf\u4e00-\u9fff\U00020000-\U0003ffff\d]', '', s)


def plain(w):
    """和 check.js 的 plain 一样"""
    w = re.sub(r'<ref[^>]*/>|<ref[\s\S]*?</ref>|<!--[\s\S]*?-->', '', w)
    w = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', w)
    w = re.sub(r'\{\{(?:YL|annotate|專|\*)\|([^{}|]*)(?:\|[^{}]*)?\}\}', r'\1', w)
    return han(w)


D = '一二三四五六七八九'


def val(s):
    if s == '元':
        return 1
    if '十' in s:
        a, b = s.split('十')
        return (D.index(a) + 1 if a else 1) * 10 + (D.index(b) + 1 if b else 0)
    return D.index(s) + 1 if s in D else None


src = open(__file__.replace('benji.py', '../../data/shared/nianhao.js'), encoding='utf8').read()
def rows_of(regs):
    return [(reg, json.loads(l.strip().rstrip(','))) for reg in regs
        for l in re.search(r'name: "%s", src: "wNianhao",\s*rulers: \[.*?\],\s*eras: \[(.*?)\n    \],' % reg, src, re.S)[1].strip().split('\n')]
pages = {p['revisions'][0]['revid']: p['revisions'][0]['slots']['main']['content'] for p in json.load(open(sys.argv[1], encoding='utf8'))['query']['pages']}
assert set(pages) == set(CHAPTERS), sorted(set(pages) ^ set(CHAPTERS))
full = {CHAPTERS[r][0]: plain(pages[r]) for r in CHAPTERS}
simp = {k: t2s.convert(t) for k, t in full.items()}   # 名单的年号有写简体的：转成简体找，引文仍取原字
simp = {k: t if len(t) == len(full[k]) else full[k] for k, t in simp.items()}


def quote(key, raw):
    """引文取段首的几个字，要在全文里连着找得到"""
    for n in (10, 8, 6, 5, 4):
        q = han(raw)[:n]
        if len(q) >= 4 and q in full[key]:
            return q
    return None


def scan(names, keys):
    seen, cur = {}, None   # 年号 → [(出处, 第几年, 引文)]
    for rev, (key, _, _) in CHAPTERS.items():
        if not key.startswith(keys):
            continue
        w = pages[rev]
        for _ in range(3):
            w = re.sub(r'\{\{\*\|[^{}]*\}\}', '', w)   # 段首的字不从注里取
        w = re.sub(r'\{\{YL\|([^{}|]*)(?:\|[^{}]*)?\}\}', r'\1', w).replace('{{gap}}', '')   # 《三国志》段首有空格模板
        if key not in CONTINUES:
            cur = None
        for line in w.split('\n'):
            raw = re.sub(r"^[\s:：*#='　]+", '', line)
            m = re.match(r'(%s)?([元一二三四五六七八九十]{1,3})年' % '|'.join(names), t2s.convert(raw[:14]))
            if not m or val(m[2]) is None:
                continue
            if m[1]:
                cur = m[1]
            elif val(m[2]) == 1:
                cur = None
            q = cur and quote(key, raw[:16])
            if q:
                seen.setdefault(cur, []).append((key, val(m[2]), q))
    return seen


out, tally = [], {'相符': 0, '名字': 0, '没有': 0}
for regs, keys in GROUPS:
    rows = rows_of(regs)
    seen = scan(sorted({ALIAS.get(e[0], e[0]) for _, e in rows}, key=len, reverse=True), keys)
    mine = {k: t for k, t in full.items() if k.startswith(keys)}
    for reg, (name, a, b, e3, *_) in rows:
        want, real = b - a + 1, ALIAS.get(name, name)
        ys = seen.get(real, [])
        first = next((y for y in ys if y[1] == 1), None)
        last = max(ys, key=lambda y: y[1]) if ys else None
        if first and last[1] in (want, want - 1):
            kind, ev = '相符', [[first[0], first[2]]] + ([[last[0], last[2]]] if last[1] > 1 else [])
            n = last[1]
        else:
            # 没有单独起一段：找“改元某某”或“某某元年”
            trad = han(e3)[:len(name)][-len(real):]          # 名单那一行开头就是年号的原字
            hit = next(([key, pat] for key, text in mine.items() for pat in ('改元爲' + trad, '改元為' + trad, '改元' + trad, trad + '元年') if pat in text), None)
            if not hit:
                hit = next(([key, full[key][simp[key].index(pat):][:len(pat)]] for key in mine for pat in ('改元为' + real, '改元' + real, real + '元年') if pat in simp[key]), None)
            hit = EXTRA.get('%s%d' % (name, a), EXTRA.get(name, hit))
            assert not hit or hit[1] in full[hit[0]], hit
            kind, ev, n = ('名字', [hit], 0) if hit else ('没有', [], 0)
        tally[kind] += 1
        out.append([reg, name, a, kind, n, ev] + ([real] if real != name else []))
print('// 两汉、三国、两晋、隋的年号对《汉书》《后汉书》《三国志》《晋书》《隋书》纪传的结果。由 tools/years/benji.py 生成，不要手改。')
print('// 每一行：政权、年号、起年、结果（相符：名字和用了几年都对得上；名字：本纪里有这个年号，没有单独数年数；没有：本纪里没有找到）、本纪里数到第几年、引文、本纪里的写法（和名单不同时）')
print('Object.assign(SOURCES, {')
for rev, (key, title, by) in CHAPTERS.items():
    if title:
        print('  %s: { by: %s, title: %s, site: WS, rev: %d },' % (key, json.dumps(by, ensure_ascii=False), json.dumps(title, ensure_ascii=False), rev))
print('});')
print('const BENJI = [')
for o in out:
    print('  ' + json.dumps(o, ensure_ascii=False) + ',')
print('];')
print(tally, file=sys.stderr)
