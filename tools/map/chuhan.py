"""楚汉各王的疆域 map/realm/chuhan.js：每个王领哪几个秦郡，照 data/periods/chuhan.js 的 extent.rows。
秦郡的界线没有可靠的图：把秦朝疆域（map/realm/qin.js）里的每一处算给离它最近的郡治（data/periods/qin.js 的圆点），一个王的几个郡并成一片。
内史照咸阳所在的南北线分成东西两半（雍、塞）。结果只是大概范围，网页画成边缘模糊的色块，不画界线。
改了名单以后再跑：python tools/map/chuhan.py     需要 node、numpy、shapely
"""
import json
import os
import re
import subprocess
import numpy as np
from shapely import make_valid, voronoi_polygons
from shapely.geometry import MultiPoint, Point, Polygon, box
from shapely.ops import unary_union
from proj import fwd

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DUMP = """const fs=require('fs');const files=[...fs.readFileSync('index.html','utf8').matchAll(/"data\\/([^"]+)"/g)].map(m=>m[1]);
const X=new Function(files.map(f=>fs.readFileSync('data/'+f,'utf8')).join('\\n')+'\\nreturn {ERAS}')();
const at=u=>[u.now.spots[0].lon,u.now.spots[0].lat];
console.log(JSON.stringify({qin:Object.fromEntries(X.ERAS.qin.units.filter(u=>u.now.spots[0]).map(u=>[u.name,at(u)])),rows:X.ERAS.chuhan.extent.rows}))"""
data = json.loads(subprocess.run(['node', '-e', DUMP], cwd=HERE, capture_output=True, text=True, encoding='utf8', check=True).stdout)
COLORS = ['#b5524c', '#5c6fb8', '#d9a441', '#6f9a4f', '#d98a3a', '#4f7fb5', '#9a6fb5', '#c7b03f', '#7fae5a', '#3f9a9a', '#5f8fc9', '#a36f4a', '#8f9f3f', '#c97f9f', '#4fa37f', '#7f7fc9', '#c98f4f', '#5fa8b5', '#a85f8f']

pts = lambda d: np.cumsum(np.array(d, float).reshape(-1, 2), 0) / 10
R = json.loads(re.search(r'^const \w+ = (\{.*\})', open(os.path.join(HERE, 'map/realm/qin.js'), encoding='utf8').read(), re.M | re.S)[1])
qin = Polygon()
for s in R['states']:
    for ring in s['rings']:
        qin = qin.symmetric_difference(make_valid(Polygon(np.vstack([pts(R['edges'][~i if i < 0 else i][1])[::-1 if i < 0 else 1] for i in ring]))))
    qin = unary_union([qin, *[make_valid(Polygon(pts(d))) for d in s.get('more', [])]])   # 连向海多出的一圈，网页会照海岸裁

seat = {n: Point(*map(float, fwd(*ll))) for n, ll in data['qin'].items()}
cells = {}
for cell in voronoi_polygons(MultiPoint(list(seat.values())), extend_to=box(-3000, -3000, 3000, 3000)).geoms:
    name = next(n for n, p in seat.items() if cell.contains(p))
    cells[name] = cell.intersection(qin)
assert len(cells) == len(seat)

edges, states = [], []
for row, color in zip(data['rows'], COLORS):
    parts = []
    for n in row['of']:
        c, side = cells[n], (row.get('part') or {}).get(n)
        if side:   # 咸阳以西、以东
            x = seat[n].x
            c = c.intersection(box(-3000, -3000, x, 3000) if side == 'west' else box(x, -3000, 3000, 3000))
        parts.append(c)
    shape = unary_union(parts).simplify(2)
    rings = []
    for g in getattr(shape, 'geoms', [shape]):
        if g.geom_type != 'Polygon' or g.area < 100:
            continue
        for r in [g.exterior, *g.interiors]:
            c = np.round(np.array(r.coords)[:-1] * 10).astype(int)
            edges.append(['略', [int(v) for v in np.vstack([c[:1], np.diff(c, axis=0)]).ravel()]]); rings.append([len(edges) - 1])
    big = max(getattr(shape, 'geoms', [shape]), key=lambda g: g.area); p = big.representative_point()
    states.append({'name': row['name'], 'color': color, 'at': [round(p.x), round(p.y)], 'r': round((big.area / 3.14) ** .5), 'rings': rings})
    print(row['name'], row['of'], round(shape.area / 1e4, 1), '万平方公里')
out = os.path.join(HERE, 'map/realm/chuhan.js')
open(out, 'w', encoding='utf8', newline='\n').write(
    '// 楚汉各王的大概范围，示意。由 tools/map/chuhan.py 生成：每个王领哪几个秦郡照 data/periods/chuhan.js 的名单，每一处算给最近的郡治。写法和 map/realm/donghan.js 一样，rough 表示只画模糊的色块。\n'
    '// 外沿用的是 map/realm/qin.js 的秦朝疆域，那是照一本现代图集描的，图集的版权属于原作者（见 NOTICE.txt）。删掉这个文件，页面会自动不显示这一时期的范围。\n'
    'const REALM_CHUHAN = ' + json.dumps({'rough': True, 'fade': 30, 'edges': edges, 'states': states}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(out, os.path.getsize(out), '字节')
