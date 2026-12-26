"""重新生成 map/coast.js（今天的海岸线，疆域照它裁掉落在海里的部分）。
  pip install pyshp shapely
  下载 https://osmdata.openstreetmap.de/download/simplified-land-polygons-complete-3857.zip 并解压
  python tools/map/coast.py 解压出的/simplified_land_polygons.shp map/coast.js
取图框里的陆地，换成本站的投影，化简到约 80 米，去掉不到 0.3 平方公里的小岛。
数据：© OpenStreetMap contributors，ODbL 1.0。
"""
import os
import sys
import numpy as np
import shapefile
from shapely import box, simplify
from shapely.geometry import Polygon
from shapely.ops import unary_union

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proj import fwd

BOX = (-2650, -2300, 2650, 1650)       # 和 src/map.js 的 BOX 一样：左、上、右、下（公里）
TOL, SMALL = 0.08, 0.3
M = 20037508.342789244


def lonlat(xy):
    a = np.asarray(xy, float)
    return a[:, 0] / M * 180, np.degrees(2 * np.arctan(np.exp(a[:, 1] / M * np.pi)) - np.pi / 2)


def albers(ring):
    x, y = fwd(*lonlat(ring))
    return np.stack([x, y], -1)


frame, polys = box(*BOX), []
rd = shapefile.Reader(sys.argv[1])
near = box(55 / 180 * M, 0.02 * M, 155 / 180 * M, 0.52 * M)    # 先在墨卡托里粗筛：东经 55—155 度，北纬 4—62 度左右
for sh in rd.iterShapes():
    b = sh.bbox
    if b[2] < near.bounds[0] or b[0] > near.bounds[2] or b[3] < near.bounds[1] or b[1] > near.bounds[3]:
        continue
    parts = list(sh.parts) + [len(sh.points)]
    rings = [sh.points[parts[i]:parts[i + 1]] for i in range(len(parts) - 1)]
    p = Polygon(rings[0], rings[1:])
    if not p.is_valid:
        p = p.buffer(0)
    p = p.intersection(near)                 # 欧亚大陆是一整块，先裁小再换投影
    for g in getattr(p, 'geoms', [p]):
        if g.geom_type != 'Polygon' or g.is_empty:
            continue
        q = Polygon(albers(g.exterior.coords), [albers(h.coords) for h in g.interiors]).buffer(0).intersection(frame)
        polys += [h for h in getattr(q, 'geoms', [q]) if h.geom_type == 'Polygon' and h.area >= SMALL]
land = simplify(unary_union(polys), TOL, preserve_topology=True)
out, n = [], 0
for g in sorted(getattr(land, 'geoms', [land]), key=lambda g: -g.area):
    for r in [g.exterior] + [h for h in g.interiors if Polygon(h).area >= SMALL]:
        q = np.round(np.asarray(r.coords)[:-1] * 10).astype(int)
        q = q[np.r_[True, np.any(np.diff(q, axis=0) != 0, axis=1)]]
        if len(q) < 3:
            continue
        out.append(np.vstack([q[:1], np.diff(q, axis=0)]).ravel().tolist())
        n += len(q)
js = ('// 第三方数据，不在本项目的许可范围内，见 NOTICE.txt。\n'
      '// 今天的陆地轮廓，疆域照它裁掉落在海里的部分。用 tools/map/coast.py 生成。格式同 map/basemap.js 的 RIVERS：[起点x, 起点y, dx, dy, …]，单位 0.1 公里，每一圈自动闭合；陆地里的圈是内海\n'
      '// © OpenStreetMap contributors，ODbL 1.0（osmdata.openstreetmap.de 的 simplified land polygons）\n'
      'const COAST = ' + str(out).replace(' ', '') + ';\n')
open(sys.argv[2], 'w', encoding='utf8', newline='\n').write(js)
print('圈', len(out), '点', n, '字节', len(js))
