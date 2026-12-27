"""远古各考古文化的大概范围：读 data/holds/yuangu.js 里圈范围用的地方，就近连起来，向外放 75 公里，再把凹角抹圆，写进 map/realm/gains.js 的 yuangu。
只是示意：出处写的是“哪一带”，没有边界。海由网页盖住。
python tools/map/yuangu.py        要 node、numpy、shapely
"""
import json
import os
import re
import subprocess
import numpy as np
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from proj import fwd

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
DUMP = """const fs=require('fs');const {HOLDS}=new Function('const HOLDS={};'+fs.readFileSync('data/holds/yuangu.js','utf8')+';return {HOLDS}')();
const {CITIES}=new Function(fs.readFileSync('map/basemap.js','utf8')+';return {CITIES}')();
console.log(JSON.stringify({rows:HOLDS.yuangu,city:Object.fromEntries(CITIES.map(c=>[c[0],[c[1],c[2]]]))}))"""
d = json.loads(subprocess.run(['node', '-e', DUMP], cwd=HERE, capture_output=True, text=True, encoding='utf8', check=True).stdout)
R = 75


def shape(names):
    p = [tuple(d['city'][n]) if isinstance(n, str) else tuple(map(float, fwd(*n))) for n in names]
    link, inn, out = [Point(p[0])], [p[0]], p[1:]
    while out:   # 每次把离得最近的一处连进来
        a, b = min(((a, b) for a in inn for b in out), key=lambda ab: np.hypot(ab[0][0] - ab[1][0], ab[0][1] - ab[1][1]))
        link.append(LineString([a, b])); inn.append(b); out.remove(b)
    return unary_union(link).buffer(R).buffer(110).buffer(-110).simplify(2)


ring = lambda r: (lambda q: [int(v) for v in np.vstack([q[:1], np.diff(q, axis=0)]).ravel()])(np.round(np.array(r.coords)[:-1] * 10).astype(int))
out = []
for h in d['rows']:
    for a, b, names in h['areas']:
        g = shape(names); c = g.centroid if g.contains(g.centroid) else g.representative_point()
        out.append({'y': b, **({'from': a} if a is not None else {}), 'who': h['who'], 'color': h['color'], 'at': [round(c.x), round(c.y)], 'r': round((g.area / 3.14) ** .5), 'rings': [ring(r) for r in [g.exterior, *g.interiors]]})
path = os.path.join(HERE, 'map/realm/gains.js'); s = open(path, encoding='utf8').read(); m = re.search(r'const GAINS = (\{.*\});', s, re.S)
G = json.loads(m[1]); G['yuangu'] = out
open(path, 'w', encoding='utf8', newline='\n').write(s[:m.start(1)] + json.dumps(G, ensure_ascii=False, separators=(',', ':')) + s[m.end(1):])
print(len(out), '块')
