"""春秋的越国：在 map/realm/chunqiu.js 里从吴越共用的那一片划出越。
图集把吴、越涂成一片，没有画两国的界线。这里照“四至”里朝着吴的两边来分：北到御儿、西到姑蔑
（《国语·越语上》；今地照维基百科“越国”词条，坐标照维基数据）。图集那一片里，御儿以南、姑蔑以东的部分算越，其余算吴；
南到句无、东到鄞的外面不是吴，图集涂了颜色的也算在越里。
界线是推的：只有这两条线的种类写作“推”，网页画成虚线。改了四至以后再跑：python tools/map/yue.py     需要 numpy、shapely
"""
import json
import os
import re
import numpy as np
from shapely import make_valid
from shapely.geometry import LineString, Polygon
from proj import fwd

LIMIT = {'北': ('崇福镇', 120.431, 30.531), '西': ('龙游县', 119.167, 29.031)}
HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
path = os.path.join(HERE, 'map/realm/chunqiu.js')
src = open(path, encoding='utf8').read()
m = re.search(r'^const \w+ = (\{.*\});?\s*$', src, re.M | re.S)
R = json.loads(m[1])
pts = lambda d: np.cumsum(np.array(d, float).reshape(-1, 2), 0) / 10
wu, yue = (next(s for s in R['states'] if s['name'] == n) for n in '吴越')
assert not yue['rings'], '已经划过了'
land = Polygon()
for ring in wu['rings']:
    land = land.symmetric_difference(make_valid(Polygon(np.vstack([pts(R['edges'][~i if i < 0 else i][1])[::-1 if i < 0 else 1] for i in ring]))))
w, e, s, n = LIMIT['西'][1], 126, 20, LIMIT['北'][2]
edge = [(x, s) for x in np.linspace(w, e, 30)] + [(e, y) for y in np.linspace(s, n, 12)] + [(x, n) for x in np.linspace(e, w, 30)] + [(w, y) for y in np.linspace(n, s, 12)]
box = Polygon([tuple(map(float, fwd(x, y))) for x, y in edge])
cut = land.intersection(box)
parts = sorted((g for g in getattr(cut, 'geoms', [cut]) if g.area > 20), key=lambda g: -g.area)   # 大陆和岛
part = parts[0]
def add(kind, xy):
    c = np.round(np.array(xy) * 10).astype(int)
    R['edges'].append([kind, [int(v) for v in np.vstack([c[:1], np.diff(c, axis=0)]).ravel()]])
    return len(R['edges']) - 1
for g in parts:
    i = add('', list(g.simplify(1).exterior.coords)[:-1])   # 整圈不画线
    yue['rings'].append([i]); wu['rings'].append([i])   # 吴那一片里挖掉越
side = land.intersection(LineString([tuple(map(float, fwd(x, y))) for x, y in edge[42:]]))   # 方框的北边和西边
for g in getattr(side, 'geoms', [side]):
    if g.length > 5: add('推', list(g.coords))
assert yue['rings'] and any(k == '推' for k, _ in R['edges'])
p = part.representative_point()
yue.update(color='#5fa8a0', at=[round(p.x), round(p.y)], r=round((part.area / 3.14) ** .5))
open(path, 'w', encoding='utf8', newline='').write(src[:m.start(1)] + json.dumps(R, ensure_ascii=False, separators=(',', ':')) + src[m.end(1):])
print('越', len(parts), '片', round(part.area / 1e4, 1), '万平方公里；吴越那一片', round(land.area / 1e4, 1), '万平方公里')
