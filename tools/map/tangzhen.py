"""唐元和年间各镇的大概范围：写进 map/realm/tang.js 的 "813z"。
藩镇的界线没有可靠的图可以照描。做法和楚汉一样：把 813 年图上的唐朝疆域里的每一处，算给离它最近的、已经查到今地的州，
一个镇的几个州并成一片。没有查到今地的州，它的地方会算给邻州；《元和郡县图志》没有写属哪个镇的州并成“未归镇的州”。
结果只是大概范围，网页画成边缘模糊的色块，不画界线。改了州的今地或归属以后再跑：python tools/map/tangzhen.py     需要 node、numpy、shapely
隋的九州也用这个办法（《隋书·地理志》的九州没有界线可描）：python tools/map/tangzhen.py sui   写进 map/realm/sui.js 的 "609z"。
"""
import json
import os
import re
import subprocess
import sys
import numpy as np
from shapely import make_valid, voronoi_polygons
from shapely.geometry import MultiPoint, Point, Polygon, box
from shapely.ops import unary_union
from proj import fwd

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# 时期、所照的那张图、写进去的键、每个单位归哪一片
ERA, AT, KEY, PART = ('sui', '609', '609z', 'u.zhou') if sys.argv[1:] == ['sui'] else ('tang', '813', '813z', 'u.at&&u.at[813]')
DUMP = """const fs=require('fs');const files=[...fs.readFileSync('index.html','utf8').matchAll(/"data\\/([^"]+)"/g)].map(m=>m[1]);
const X=new Function(files.map(f=>fs.readFileSync('data/'+f,'utf8')).join('\\n')+'\\nreturn {ERAS}')();
console.log(JSON.stringify(X.ERAS.%s.units.filter(u=>!u.cap&&(%s)&&u.now.spots[0]&&u.now.spots[0].lon!==undefined).map(u=>[u.id,%s,u.now.spots[0].lon,u.now.spots[0].lat])))""" % (ERA, PART, PART)
units = json.loads(subprocess.run(['node', '-e', DUMP], cwd=HERE, capture_output=True, text=True, encoding='utf8', check=True).stdout)
COLORS = ['#c9705f', '#5f86c9', '#d9a441', '#6f9a4f', '#9a6fb5', '#3f9a9a', '#c98f4f', '#7f7fc9', '#c97f9f', '#8f9f3f']
GREY = '#b9b2a4'

path = os.path.join(HERE, 'map/realm/%s.js' % ERA)
src = open(path, encoding='utf8').read()
m = re.search(r'^const \w+ = (\{.*\});?\s*$', src, re.M | re.S)
ALL = json.loads(m[1])
if 'edges' in ALL:   # 原来只有一张图的文件：改成按年份分键的写法
    ALL = {AT: ALL}
R = ALL[AT]
pts = lambda d: np.cumsum(np.array(d, float).reshape(-1, 2), 0) / 10
tang = Polygon()
for s in R['states']:
    for ring in s['rings']:
        tang = tang.symmetric_difference(make_valid(Polygon(np.vstack([pts(R['edges'][~i if i < 0 else i][1])[::-1 if i < 0 else 1] for i in ring]))))
    tang = unary_union([tang, *[make_valid(Polygon(pts(d))) for d in s.get('more', [])]])

seat = {}
for uid, zhen, lon, lat in units:   # 同一个坐标上有两个州（今地是同一个县）：挪开一点，各分一半
    p = Point(*map(float, fwd(lon, lat)))
    while any(p.distance(q) < .5 for q, _ in seat.values()):
        p = Point(p.x + 3, p.y)
    seat[uid] = (p, zhen)
parts = {}
for cell in voronoi_polygons(MultiPoint([p for p, _ in seat.values()]), extend_to=box(-4000, -4000, 4000, 4000)).geoms:
    zhen = next(z for p, z in seat.values() if cell.contains(p))
    parts.setdefault(zhen, []).append(cell.intersection(tang))
shapes = {z: unary_union(c).simplify(2) for z, c in parts.items()}
OTHER = '未归镇的州'
names = [z for z in shapes if z != OTHER]
near = {a: [b for b in names if b != a and shapes[a].distance(shapes[b]) < 1] for a in names}
color = {}
for z in sorted(names, key=lambda z: -len(near[z])):   # 相邻的镇不用同一种颜色
    color[z] = next(c for c in COLORS if c not in [color.get(b) for b in near[z]])
color[OTHER] = GREY

edges, states = [], []
for z, shape in shapes.items():
    rings = []
    for g in getattr(shape, 'geoms', [shape]):
        if g.geom_type != 'Polygon' or g.area < 100:
            continue
        for r in [g.exterior, *g.interiors]:
            c = np.round(np.array(r.coords)[:-1] * 10).astype(int)
            edges.append(['略', [int(v) for v in np.vstack([c[:1], np.diff(c, axis=0)]).ravel()]]); rings.append([len(edges) - 1])
    big = max(getattr(shape, 'geoms', [shape]), key=lambda g: g.area); p = big.representative_point()
    states.append({'name': z, 'color': color[z], 'at': [round(p.x), round(p.y)], 'r': round((big.area / 3.14) ** .5), 'rings': rings})
ALL[KEY] = {'rough': True, 'fade': 24, 'edges': edges, 'states': states}
assert len(states) == len(shapes) and abs(sum(s.area for s in shapes.values()) - tang.area) < tang.area * .02   # 各镇加起来就是整个疆域
open(path, 'w', encoding='utf8', newline='').write(src[:m.start(1)] + json.dumps(ALL, ensure_ascii=False, separators=(',', ':')) + src[m.end(1):])
print(len(units), '个州，', len(states), '片；', os.path.getsize(path), '字节')
