"""秦各郡的大概范围：写进 map/realm/qin.js（在整个疆域 states[0] 之后加上各郡；原来的界线不动）。
史书没有写郡界。把秦的疆域里的每一处，算给最容易走到的那个郡治（split.py）；《汉书·地理志》写明“故秦某郡”的汉郡（内史、象郡），它的治所也算那个郡的一点。
郡和郡之间的线是推的（“推”，网页画成虚线）。改了郡治的今地以后再跑：python tools/map/qinjun.py S     S 里要有 dem/（先跑 outer.py 或 dem.py）；需要 node、numpy、Pillow、scipy、scikit-image、shapely 2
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
from split import split

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAME = {'洞庭郡': '黔中郡'}   # 治所同在临沅，分不开
ALSO = {'京兆尹': '内史', '左冯翊': '内史', '右扶风': '内史', '日南郡': '象郡'}   # 《汉书·地理志》：“故秦內史”“故秦象郡”
DUMP = """const fs=require('fs');const files=[...fs.readFileSync('index.html','utf8').matchAll(/"data\\/([^"?]+)[^"]*"/g)].map(m=>m[1]);
const {ERAS}=new Function(files.map(f=>fs.readFileSync('data/'+f,'utf8')).join('\\n')+'\\nreturn {ERAS}')();
console.log(JSON.stringify(['qin','xihan'].map(id=>ERAS[id].units.filter(u=>u.now.spots?.[0]?.lon!==undefined).map(u=>{const s=u.now.spots.find(s=>s.atlas)||u.now.spots[0];return [u.name,s.lon,s.lat]}))))"""
qin, han = json.loads(subprocess.run(['node', '-e', DUMP], cwd=HERE, capture_output=True, text=True, encoding='utf8', check=True).stdout)
points = [(Point(*map(float, fwd(lon, lat))), n) for n, lon, lat in qin if n not in SAME] + [(Point(*map(float, fwd(lon, lat))), ALSO[n]) for n, lon, lat in han if n in ALSO]

path = os.path.join(HERE, 'map/realm/qin.js')
src = open(path, encoding='utf8').read()
m = re.search(r'^const \w+ = (\{.*\});?\s*$', src, re.M | re.S)
R = json.loads(m[1])
R['edges'] = [e for e in R['edges'] if e[0] not in ('推', '略')]; R['states'] = R['states'][:1]   # 再跑一次时先去掉上次加的
pts = lambda d: np.cumsum(np.array(d, float).reshape(-1, 2), 0) / 10
land = Polygon()
for s in R['states']:
    for ring in s['rings']:
        land = land.symmetric_difference(make_valid(Polygon(np.vstack([pts(R['edges'][~i if i < 0 else i][1])[::-1 if i < 0 else 1] for i in ring]))))
    land = unary_union([land, *[make_valid(Polygon(pts(d))) for d in s.get('more', [])]])

cells = split(land, points, sys.argv[1]); names = list(cells)
assert all(cells[n].buffer(6).contains(p) for p, n in points)   # 郡治都落在自己的郡里
encode = lambda c: [int(v) for v in np.vstack([c[:1], np.diff(c, axis=0)]).ravel()]
tenth = lambda coords: np.round(np.array(coords) * 10).astype(int)
for i, a in enumerate(names):   # 两郡之间的线
    for b in names[i + 1:]:
        line = cells[a].intersection(cells[b])
        line = line.intersection(land) if line.length else line
        line = linemerge(line) if line.geom_type == 'MultiLineString' else line
        for g in getattr(line, 'geoms', [line]):
            if g.geom_type == 'LineString' and g.length > 1:
                R['edges'].append(['推', encode(tenth(g.coords))])
total = 0
for n in names:
    shape, rings = cells[n].intersection(land), []
    total += shape.area
    solid = [g for g in getattr(shape, 'geoms', [shape]) if g.geom_type == 'Polygon' and g.area > 1]
    for g in solid:
        for r in [g.exterior, *g.interiors]:
            R['edges'].append(['略', encode(tenth(r.simplify(.3).coords)[:-1])]); rings.append([len(R['edges']) - 1])
    big = max(solid, key=lambda g: g.area); p = big.centroid if big.contains(big.centroid) else big.representative_point()
    near = [b for b in names if b != n and cells[n].distance(cells[b]) < 1]
    R['states'].append({'name': n, 'color': '#d9a441', 'at': [round(p.x), round(p.y)], 'r': round((big.area / 3.14) ** .5), 'rings': rings, 'near': near})
assert abs(total - land.area) < land.area * .001   # 各郡加起来就是整个疆域
out = src[:m.start(1)] + json.dumps(R, ensure_ascii=False, separators=(',', ':')) + src[m.end(1):]   # 先算好再打开文件：中途出错不会把它写空
open(path, 'w', encoding='utf8', newline='').write(out)
print(len(names), '个郡；', os.path.getsize(path), '字节')
