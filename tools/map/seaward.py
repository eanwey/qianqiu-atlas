"""疆域文件（map/realm/*.js）里靠海的州，各加一圈向海 25 公里的范围（states[].more）。
疆域的海岸是照图集描的，和真的海岸差着一二十公里：不加这一圈，网页照今天的海岸裁了以后，岸边和近岸的岛会空着不上色。
只从标着「岸」、而且离今天的海不到 30 公里的边往外加；陆上的界、古岸（图集特意画的旧海岸）外面不加，相邻的州各占离自己近的一边。
重新描了疆域以后要再跑一遍：python tools/map/seaward.py     需要 numpy、shapely；先有 map/coast.js
"""
import glob
import json
import os
import re
import numpy as np
from shapely import make_valid, prepare
from shapely.geometry import LineString, MultiLineString, Polygon, box
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT, STEP, STEPS = 25, 5, 5
pts = lambda d: np.cumsum(np.array(d, float).reshape(-1, 2), 0) / 10
land = unary_union([make_valid(Polygon(pts(d))) for d in json.loads(re.search(r'const COAST = (\[.*\]);', open(os.path.join(HERE, 'map/coast.js'), encoding='utf8').read(), re.S)[1])])
sea = box(-2650, -2300, 2650, 1650).difference(land)
prepare(sea)


def rings_of(g):
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type == 'Polygon' and p.area > 4:
            for r in [p.exterior, *p.interiors]:
                c = np.round(np.array(r.coords)[:-1] * 10).astype(int)
                yield [int(v) for v in np.vstack([c[:1], np.diff(c, axis=0)]).ravel()]


def extend(R):
    lines = [LineString(pts(d)) for _, d in R['edges']]
    used = np.zeros(len(lines), int)
    shapes = []
    for s in R['states']:
        shape = Polygon()
        for ring in s['rings']:
            xy = np.vstack([pts(R['edges'][~i if i < 0 else i][1])[::-1 if i < 0 else 1] for i in ring])
            shape = shape.symmetric_difference(make_valid(Polygon(xy)))   # 和网页一样按奇偶填
            for i in ring:
                used[~i if i < 0 else i] += 1
        shapes.append(shape)
    coastal = [k == '岸' and max(sea.distance(ln.interpolate(t, normalized=True)) for t in np.linspace(0, 1, 9)) <= 30 for (k, _), ln in zip(R['edges'], lines)]
    taken = unary_union(shapes)
    # 别人的地方也一起往外长，免得岸和界相接的地方颜色绕到界外去
    other = MultiLineString([ln for i, ln in enumerate(lines) if used[i] == 1 and not coastal[i]])
    fronts = [MultiLineString([lines[~i if i < 0 else i] for ring in s['rings'] for i in ring if coastal[~i if i < 0 else i]]) for s in R['states']]
    more = [Polygon() for _ in shapes]
    for _ in range(STEPS):
        other = other.buffer(STEP, quad_segs=4).difference(taken); taken = taken.union(other)
        for n, front in enumerate(fronts):
            if front.is_empty:
                continue
            fronts[n] = front.buffer(STEP, quad_segs=4).difference(taken)
            taken = taken.union(fronts[n]); more[n] = more[n].union(fronts[n])
    everyone = unary_union(shapes)
    for s, m, shape in zip(R['states'], more, shapes):
        s.pop('more', None)
        # 外沿不用细：放宽 1 公里再化简，和各州相接的一边照原样裁齐。两州的这一圈之间会叠上一两公里，都在海上或岸边
        m = m.buffer(1, quad_segs=2).simplify(.7).difference(everyone)
        if rings := list(rings_of(m)):
            s['more'] = rings
    return R


if __name__ == '__main__':
    for f in sorted(glob.glob(os.path.join(HERE, 'map/realm/*.js'))):
        text = open(f, encoding='utf8', newline='').read()
        m = re.search(r'^(const \w+ = )(\{.*\})(;?\s*)$', text, re.M | re.S)
        R = json.loads(m[2])
        dump = lambda R: json.dumps(R, ensure_ascii=False, separators=(',', ':'))
        maps = [R] if 'edges' in R else [v for v in R.values() if isinstance(v, dict) and 'edges' in v]
        for one in maps:
            if not one.get('rough'):
                extend(one)
        open(f, 'w', encoding='utf8', newline='').write(text[:m.start(2)] + dump(R) + text[m.end(2):])
        print(os.path.basename(f), [(s['name'], len(s['more'])) for one in maps for s in one['states'] if 'more' in s], os.path.getsize(f), '字节')
