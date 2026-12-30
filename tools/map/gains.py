"""这一年还不归它管的地方：读 data/holds/*.js（谁、哪些年、占哪几个郡，都有出处），写成 map/realm/gains.js 里的一块块范围。
疆域图多半只有一个年份，别的年份网页照这里把一块地方从图上去掉、或涂成当时占着它的那一家的颜色。
每一块是那几个郡的范围，郡界是推的（split.py）。同一家在同一段时间里占的几块并成一片。西域整片照图集。
改了 data/holds、郡的今地或疆域以后再跑：python tools/map/gains.py S [只做哪几个时期]     S 和要装的东西同 split.py，另要 node
"""
import json
import os
import re
import subprocess
import sys
import numpy as np
from shapely import make_valid
from shapely.geometry import Point, Polygon
from shapely.ops import linemerge, unary_union
from proj import fwd
from split import HERE, pts, split

DUMP = """const fs=require('fs');const files=[...fs.readFileSync('index.html','utf8').matchAll(/"data\\/([^"?]+)[^"]*"/g)].map(m=>m[1]);
const {ERAS,HOLDS}=new Function(files.map(f=>fs.readFileSync('data/'+f,'utf8')).join('\\n')+'\\nreturn {ERAS,HOLDS}')();
const units={};for(const id in ERAS)units[id]=ERAS[id].units.filter(u=>u.now.spots?.[0]?.lon!==undefined).map(u=>{const s=u.now.spots.find(s=>s.atlas)||u.now.spots[0];return {id:u.id,name:u.name,lon:s.lon,lat:s.lat,zhou:u.zhou,at:u.at,of:u.of,sub:u.sub}});
console.log(JSON.stringify({units,holds:HOLDS,ones:Object.keys(ERAS).filter(id=>ERAS[id].one),names:Object.fromEntries(Object.keys(ERAS).map(id=>[id,ERAS[id].units.map(u=>[u.name,u.zhou,u.id])]))}))"""
data = json.loads(subprocess.run(['node', '-e', DUMP], cwd=HERE, capture_output=True, text=True, encoding='utf8', check=True).stdout)
units, HOLDS = data['units'], data['holds']
at = lambda u: Point(*map(float, fwd(u['lon'], u['lat'])))


def realm(name, snap=None):
    f = {'xin': 'xihan', 'xizhou': 'early'}.get(name, name)
    text = open(os.path.join(HERE, 'map/realm', f + '.js'), encoding='utf8').read(); R = json.JSONDecoder().raw_decode(text, re.search(r'^const \w+ = ', text, re.M).end())[0]
    R = R['xizhou'] if name == 'xizhou' else R
    if name == 'wudai' and int(snap) == 948:   # 和 946 是同一张，后晋换成后汉
        return {**R['946'], 'states': [{**s, 'name': '后汉'} if s['name'] == '后晋' else s for s in R['946']['states']]}
    return R[str(snap)] if snap else R['609'] if name == 'sui' else R


def shape(R, s):
    g = Polygon()
    for ring in s['rings']:
        g = g.symmetric_difference(make_valid(Polygon(np.vstack([pts(R['edges'][~i if i < 0 else i][1])[::-1 if i < 0 else 1] for i in ring]))))
    return unary_union([g, *[make_valid(Polygon(pts(d))) for d in s.get('more', [])]])


state = lambda name, st, snap=None: (lambda R: shape(R, next(s for s in R['states'] if s['name'] == st)))(realm(name, snap))
# 有的图上没有郡的名单，借别的时期的郡来分：东晋和南北朝的北方借西晋的
BORROW = {'dongjin': ['xijin'], 'nanbeichao': ['xijin'], 'sanguo': ['xijin'], 'chunqiu': ['qin'], 'zhanguo': ['qin']}
# 没有查到今地的几个郡，分范围时要有个大概的位置：只用来分，网页上不标。鄯善、且末照今若羌、且末县，西海、河源照青海湖西和它的南面
ROUGH = {'sui': {'鄯善郡': (88.2, 39.0), '且末郡': (85.5, 38.1), '西海郡': (99.4, 37.0), '河源郡': (99.9, 35.6)},
         'dongjin': {'朔方': (108.87, 38.0), '云中': (111.8, 40.35)},
         'tang': {'姚州': (101.24, 25.5), '南宁州': (103.79, 25.5)},   # 羁縻州，今姚安、曲靖一带
         'nanbeichao': {'朔方': (108.87, 38.0), '云中': (111.8, 40.35), '鄯善': (88.2, 39.0)}}   # 朔方、云中：统万城、盛乐，西晋没有设郡
# 西晋这些郡的治所今地没有逐一核对，只取今沁阳、泾阳、耀州、许昌、襄阳、张掖、敦煌、天水、射洪、茂县、东平、陇西、成县一带
XIJIN = {'河内郡': (112.94, 35.09), '扶风郡': (108.84, 34.53), '北地郡': (108.98, 34.91), '颍川郡': (113.85, 34.03), '襄阳郡': (112.15, 31.9), '张掖郡': (100.45, 38.93), '敦煌郡': (94.66, 40.14),
         '天水郡': (105.72, 34.58), '广汉郡': (105.4, 30.9), '汶山郡': (103.85, 31.68), '东平国': (116.3, 35.95), '南安郡': (104.8, 34.9), '武都郡': (105.65, 33.75)}
grids = {}
ALONE = ('beisong', 'nansong')
BYID = ('tang', 'wudai', 'beisong', 'nansong', 'yuan', 'ming', 'qing', 'minguo')   # 有同名的州，用编号区分


def grid(era, snap):
    """这张图分成一格一格：{郡名: 范围}，和每个郡属哪个州"""
    if (era, snap) in grids:
        return grids[era, snap]
    R = realm(era, snap); states = [s for s in R['states'] if era == 'qin' and s.get('near') or era != 'qin' and s['name'] != '西域']
    if era == 'hanchu':   # 郡界是描出来的（parts.js），后来得到的地方也在那里（extra）
        P = json.loads(re.search(r'const PARTS = (\{.*\});', open(os.path.join(HERE, 'map/realm/parts.js'), encoding='utf8').read(), re.S)[1])['hanchu']
        ringed = lambda rs: make_valid(Polygon(np.cumsum(np.array(rs[0]).reshape(-1, 2), 0) / 10)) if len(rs) == 1 else unary_union([make_valid(Polygon(np.cumsum(np.array(r).reshape(-1, 2), 0) / 10)) for r in rs])
        cells = {p['name']: ringed(p['rings']) for p in P['parts'] + P['extra']}; cells.update({s['name']: shape(R, s).buffer(.3) for s in states if s['name'] in ('南越', '闽越', '朝鲜')}); own = list(units['hanchu'])
        grids[era, snap] = cells, own
        return grids[era, snap]
    if era == 'qin':
        cells = {s['name']: shape(R, s).buffer(.3) for s in states}; own = [u for u in units['qin']]
    else:
        land = unary_union([shape(R, s) for s in states]).buffer(.3); x0, y0, x1, y1 = land.bounds
        own = [u for e in BORROW.get(era, [era]) for u in units[e] if not (era in ('yuan', 'ming', 'qing', 'minguo') and u['zhou'] == '都城') and (u['id'][:3] == 'wz-' if era == 'wudai' else bool(u.get('of')) if era in ALONE else era != 'tang' or (u.get('at') or {}).get(str(snap)))]   # 唐、五代的都城和所在的州府是同一个地方，只算州府
        if era == 'xihan':   # 会稽郡管到今福建，那里汉初是闽越：另放一点，用秦闽中郡的治所
            own = own + [u for u in units['qin'] if u['name'] == '闽中郡']
        rough = {**ROUGH.get(era, {}), **(XIJIN if 'xijin' in BORROW.get(era, [era]) else {})}; have = {u['name'] for u in own}; zhou = {n: z for n, z, _ in data['names']['xijin']}
        own = own + [{'id': n, 'name': n, 'lon': p[0], 'lat': p[1], 'zhou': zhou.get(n) or ''} for n, p in rough.items() if n not in have]
        own = [u for u in own if x0 - 70 < at(u).x < x1 + 70 and y0 - 70 < at(u).y < y1 + 70]
        if era in ALONE or era in ('yuan', 'ming', 'qing', 'minguo'):   # 每一国（元：每一省）只用自己的府州来分，国界两边不会互相伸过去
            cells = {}
            for s in states:
                g = shape(R, s).buffer(.3); mine = [(at(u), u['id']) for u in own if (u['zhou'] == s['name'] if any(v['zhou'] == s['name'] for v in own) else g.contains(at(u))) and g.distance(at(u)) < 40]   # 名单里没有府州的国（唃厮啰）：用落在它里面的那几州
                for n, c in (split(g, mine, sys.argv[1]) if len({n for _, n in mine}) > 1 else {mine[0][1]: g} if era == 'minguo' and mine else {}).items():   # 民国一省只收省会一处，整省是一块
                    cells[n] = c.intersection(g)
        else:
            cells = {n: c.intersection(land) for n, c in split(land, [(at(u), u['id'] if era in BYID else u['name']) for u in own], sys.argv[1]).items()}
        if os.path.exists(os.path.join(HERE, f'tools/map/{era}wai.json')):   # 唐、北宋、南宋：疆域图以外的各块（tangwai.json 等），扣掉这张图已有的疆域；各块之间有磨圆留下的细缝，放宽 3 公里盖住；“内”字开头的在疆域图里面，不扣
            for n, rs in json.load(open(os.path.join(HERE, f'tools/map/{era}wai.json'), encoding='utf8')).items():
                cells[n] = unary_union([make_valid(Polygon(np.cumsum(np.array(r).reshape(-1, 2), 0) / 10)) for r in rs]).buffer(3).difference(land.buffer(-1) if n[0] == '外' else Point(0, 9e4))
        if era == 'qing':   # 1912 年的省不含已经割给俄国的地方
            lost = unary_union([cells['内黑龙江北'], cells['内乌苏里东']]).buffer(1); cells = {n: c if n[0] == '内' else c.difference(lost) for n, c in cells.items()}
        if era == 'minguo':   # 单独圈出来的块从省里扣掉，省和块不重叠
            inner = unary_union([c for n, c in cells.items() if n[0] == '内']); cells = {n: c if n[0] == '内' else c.difference(inner) for n, c in cells.items()}
        for s in R['states']:
            if s['name'] == '西域':
                cells['西域'] = shape(R, s)
    grids[era, snap] = cells, own
    return grids[era, snap]


def pick(era, snap, words):
    """“@州名”是整个州，“>时期/国名[/年份]”是那张图上那一国里的郡，“-郡名”是去掉这一个"""
    cells, own = grid(era, snap); key = 'id' if era in BYID else 'name'; got = []
    for w in words:
        if w[0] == '@':
            hit = [u[key] for u in own if ((u.get('at') or {}).get(str(snap)) if era == 'tang' else next((n for n, _, i in data['names'][era] if i == u['of']), '') if era in ALONE else u['zhou']) == w[1:]]
        elif w[0] == '>':
            a, b, *c = w[1:].split('/'); g = state(a, b, *c); hit = [u[key] for u in own if g.buffer(5).contains(at(u))]
        elif w[0] == '-':
            off = [w[1:], 'tang-' + w[1:], *(u['id'] for u in own if u['name'] == w[1:])]; got = [g for g in got if g not in off]; continue
        else:
            hit = [u[key] for u in own if u['name'] == w or u['id'] == w] or ([w] if w in cells else [])
        # 没有查到今地的郡分不出自己的一块，地方在邻郡那里：跳过
        assert hit or any(w in (n, i) for e in BORROW.get(era, [era]) for n, _, i in data['names'][e]) or w[0] == '@', f'{era} {snap}：没有“{w}”'
        got += [h for h in hit if h not in got]
    return got


def part(era, snap, js, inn):
    """这几个郡的范围；inn 是只取落在那一国里的，'+年份' 是取那一年的图上、这张图疆域以外的地方"""
    out = inn and inn[0] == '+'; cells, _ = grid(era, int(inn[1:]) if out else snap); g = unary_union([cells[j] for j in js if j in cells])
    if not inn:
        return g
    R = realm(era, snap)
    return g.difference(unary_union([shape(R, s) for s in R['states']]).buffer(1)) if out else g.intersection(state(era, inn, snap).buffer(.3))


polys = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']


def scraps(B, u, seats, rest, neck):
    """B 国换了人的地方（u）去掉以后，剩下的没有治所的小碎块：和本国断开的，或者夹在中间不到 30 公里宽的一条（另一侧是别国 rest）。郡界是推的，和图上的国界对不齐，才会剩下"""
    left = B.difference(u).buffer(-neck).buffer(neck); whole = [p for p in polys(left) if p.area > 12000 or any(p.contains(q) for q in seats)]; old = polys(B)
    out = [p for p in polys(left) if p not in whole and p.area > 1 and not any(o.area < p.area * 1.3 for o in old if o.intersects(p.representative_point()))]
    for w in whole:
        if w.area > 12000:
            out += [p for p in polys(w.difference(w.buffer(-15).buffer(16))) if p.area > 25 and not any(p.contains(q) for q in seats) and p.boundary.intersection(rest.buffer(1)).length > .25 * p.length and p.boundary.intersection(unary_union([u, rest]).buffer(1)).length > .7 * p.length]
    return out


def tidy(era, items, neck):
    """把碎块补给挨着它最多的那一家；neck：连着的地方细过两倍这个数的，当作断开"""
    for snap in {i.get('snap') for i in items}:
        its = [i for i in items if i.get('snap') == snap]; R = realm(era, snap); base = {s['name']: shape(R, s) for s in R['states']}
        base = {'': unary_union([b.buffer(.3) for b in base.values()])} if era in data['ones'] else base; seats = [at(u) for u in grid(era, snap)[1]]; add = {}
        since = lambda i: i.get('from', -9999)
        for t in sorted({v for i in its for v in (since(i), i['y'])}):
            on = [i for i in its if since(i) <= t < i['y']]
            if not on:
                continue
            u = unary_union([i['g'].buffer(.3) for i in on])
            for n, B in base.items():
                for p in scraps(B, u, seats, unary_union([Polygon(), *[b for m, b in base.items() if m != n]]), neck) if B.intersects(u) else []:
                    q = p.buffer(1.5); i = max(on, key=lambda i: i['g'].boundary.intersection(q).length)
                    if i['g'].boundary.intersection(q).length > 3:
                        add.setdefault(id(i), {}).setdefault(t, []).append(p)
        ts = sorted({v for i in its for v in (since(i), i['y'])})
        for i in its:
            runs = []   # [从哪年起，补哪些]：碎块有变的年份分成两段
            for t in ts:
                if since(i) <= t < i['y']:
                    h = unary_union(add.get(id(i), {}).get(t, [Polygon()]))
                    if runs and runs[-1][1].symmetric_difference(h).area < 3:
                        runs[-1][1] = runs[-1][1].intersection(h)
                    else:
                        runs.append([t, h])
            ends = [t for t, _ in runs[1:]] + [i['y']]; k = next(n for n, x in enumerate(items) if x is i); old = dict(i)
            items[k:k + 1] = [{**old, 'y': y, **({'from': t} if t > -9999 else {}), 'g': unary_union([old['g'], *[p.buffer(1) for p in polys(h)]]).buffer(0)} for (t, h), y in zip(runs, ends)]


ring = lambda r: (lambda q: [int(v) for v in np.vstack([q[:1], np.diff(q, axis=0)]).ravel()])(np.round(np.array(r.simplify(.4).coords)[:-1] * 10).astype(int))
path = os.path.join(HERE, 'map/realm/gains.js')
SPLIT = ('tang', 'beisong', 'nansong', 'yuan', 'ming', 'qing', 'minguo')   # 点开才载入的时期（index.html 里的 HEAVY）各存一份，别叫每个访客都下载
part_path = lambda era: os.path.join(HERE, 'map/realm/gains', era + '.js')
clash = []; out = json.loads(re.search(r'const GAINS = (\{.*\});', open(path, encoding='utf8').read(), re.S)[1])
for era in SPLIT:
    if os.path.exists(part_path(era)):
        out[era] = json.loads(re.search(r'GAINS\.\w+ = (\[.*\]);', open(part_path(era), encoding='utf8').read(), re.S)[1])
if not sys.argv[2:]:
    out = {'yuangu': out['yuangu']}
for era, rows in HOLDS.items():
    if era == 'yuangu' or sys.argv[2:] and era not in sys.argv[2:]:   # 远古由 yuangu.py 圈
        continue
    out[era] = []; taken = {}
    for h in [{**h, 'snap': k and int(k), 'areas': v} for h in rows for k, v in (h['maps'].items() if 'maps' in h else [(h.get('snap'), h['areas'])])]:
        snap = h.get('snap'); cells, _ = grid(era, snap)
        home = next((shape(realm(era, snap), s) for s in realm(era, snap)['states'] if s['name'] == h['who']), None)   # 它自己在这张图上也有一片
        spans = [(a if a is not None else -9999, b, pick(era, int(rest[0][1:]) if rest and rest[0][0] == '+' else snap, js), (rest or [None])[0]) for a, b, js, *rest in h['areas']]
        for a, b, js, inn in spans:   # 一个郡同一年只能归一家
            for j in js:
                far = (snap, j, bool(inn) and inn[0] == '+')   # 疆域以外的那一半另算
                for c, d, who, other in taken.get(far, []):
                    if not (b <= c or d <= a or (other and inn and other != inn)):
                        clash.append(f'{era} {snap or ""} {j}：{max(a, c)} 年既归 {h["who"]} 又归 {who}')
                taken.setdefault(far, []).append((a, b, h['who'], inn))
        cuts = sorted({v for a, b, *_ in spans for v in (a, b)})
        last = None
        # 汉初的朝廷：几乎每年都有郡收回来，每段各存一片，不并成一整片（不然一年存一份，文件太大）
        steps = [(a, b, [(js, inn)]) for a, b, js, inn in spans] if era == 'hanchu' and h['who'] == '汉' else [(a, b, [(js, inn) for c, d, js, inn in spans if c <= a and b <= d]) for a, b in zip(cuts, cuts[1:])]
        for a, b, now in steps:
            if not now:
                last = None; continue
            jun = [j for js, _ in now for j in js]
            if last and last['key'] == (sorted(jun), [i for _, i in now]):   # 和前一段一样：接上
                last['item']['y'] = b; continue
            g = unary_union([part(era, snap, js, inn) for js, inn in now]).buffer(0)
            if any(j[0] == '外' for j in jun):   # 图外的几块和图里的接上，中间几公里的细缝合掉
                g = g.buffer(7).buffer(-7).union(g)
            if home is not None and era != 'hanchu':   # 伸进自己那一片里的不要，那里照图上本来的样子画（汉初的郡界是描的，不会伸过去）
                g = g.difference(home.buffer(-6))
            if home is not None and not g.is_empty:   # 和它自己那一片接上：压过中间的界线一点
                g = unary_union([g, g.buffer(6, quad_segs=1).intersection(home).buffer(.3, quad_segs=1)] if era == 'hanchu' else [g, g.buffer(6).intersection(home)]).buffer(0)
            solid = [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 60]
            if not solid:
                print(era, h['who'], a, b, '不在图上那片里'); last = None; continue
            big = max(solid, key=lambda p: p.area); c = big.centroid if big.buffer(-15).contains(big.centroid) else big.representative_point()
            item = {'y': b, **({'from': a} if a > -9999 else {}), **({'snap': snap} if snap else {}), 'who': h['who'], **({'color': h['color']} if h.get('color') else {}),
                    **({'early': jun} if h.get('early') else {}), 'at': [round(c.x), round(c.y)], 'r': round((big.area / 3.14) ** .5), 'g': unary_union(solid), 'home': home}
            out[era].append(item); last = {'key': (sorted(jun), [i for _, i in now]), 'item': item}
    if era != 'hanchu':
        tidy(era, out[era], 1.5); tidy(era, out[era], 0)   # 第二遍收掉削尖角剩下的细点
    for item in out[era]:
        solid, home = polys(item.pop('g')), item.pop('home'); item['rings'] = [ring(r) for p in solid for r in [p.exterior, *p.interiors]]
        if home is not None:   # 只有和别家之间才画界线
            rim = unary_union([p.boundary for p in solid]).difference(home.buffer(7)); rim = linemerge(rim) if rim.geom_type == 'MultiLineString' else rim
            item['edge'] = [(lambda q: [int(v) for v in np.vstack([q[:1], np.diff(q, axis=0)]).ravel()])(np.round(np.array(l.simplify(.4).coords) * 10).astype(int)) for l in getattr(rim, 'geoms', [rim]) if l.length > 3]
    print(era, len(out[era]), '块')
assert not clash, '\n'.join(clash)   # 一个郡同一年只能归一家
text = ('// 这一年还不归它管的地方，示意。由 tools/map/gains.py 照 data/holds/ 生成：from 到 y 以前归 who，y 那一年换人，snap 是用在哪一张图上，early 是那时还没有的郡。\n'
        '// 外沿用的是 map/realm/各时期的疆域，那是照现代图集描的，图集的版权属于原作者（见 NOTICE.txt）。删掉这个文件，页面会自动一直画图上那一年的样子。\n'
        'const GAINS = ' + json.dumps({k: v for k, v in out.items() if k not in SPLIT}, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(path, 'w', encoding='utf8', newline='\n').write(text)
print(os.path.getsize(path), '字节')
os.makedirs(os.path.dirname(part_path('')), exist_ok=True)
for era in SPLIT:
    if era in out:
        open(part_path(era), 'w', encoding='utf8', newline='\n').write(f'// map/realm/gains.js 里这一时期的那一份，写法和说明见那里。由 tools/map/gains.py 生成。\nGAINS.{era} = ' + json.dumps(out[era], ensure_ascii=False, separators=(',', ':')) + ';\n')
