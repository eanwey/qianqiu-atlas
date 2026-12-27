"""秦、西汉后来才得到的地方：写进 map/realm/gains.js。疆域图只有一个年份的（秦约前 214 年、西汉公元 2 年），
早些年份网页把还没得到的那几块从图上去掉，写当时那里是谁。哪几个郡、哪一年得到，照下面的 GROUPS（出处写在 data/shared/notes.js 的朝代简介“疆域”一条）；
每一块是这几个郡的范围，郡界是推的（split.py）。西域整片照图集。
改了郡的今地或疆域以后再跑：python tools/map/gains.py S     S 和要装的东西同 split.py，另要 node
"""
import json
import os
import re
import subprocess
import sys
import numpy as np
from shapely import make_valid
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
from proj import fwd
from split import HERE, pts, split

# 哪一年得到、当时那里是谁（不好说的不写）、哪几个郡
GROUPS = {
    'xihan': [(-135, '', ['犍为郡']), (-127, '', ['朔方郡', '五原郡']), (-121, '匈奴', ['武威郡', '张掖郡', '酒泉郡', '敦煌郡']),
              (-111, '南越', ['南海郡', '郁林郡', '苍梧郡', '合浦郡', '九真郡', '日南郡']), (-111, '夜郎', ['牂柯郡']), (-111, '邛都', ['越嶲郡']), (-111, '', ['武都郡']),
              (-110, '闽越', ['闽中郡']), (-109, '滇', ['益州郡']), (-108, '朝鲜', ['乐浪郡']), (-108, '', ['玄菟郡']), (-60, '', ['西域'])],
    'qin': [(-214, '百越', ['南海郡', '桂林郡', '象郡']), (-214, '匈奴', ['九原郡'])],
}
DUMP = """const fs=require('fs');const files=[...fs.readFileSync('index.html','utf8').matchAll(/"data\\/([^"]+)"/g)].map(m=>m[1]);
const {ERAS}=new Function(files.map(f=>fs.readFileSync('data/'+f,'utf8')).join('\\n')+'\\nreturn {ERAS}')();
console.log(JSON.stringify(Object.fromEntries(['qin','xihan'].map(id=>[id,ERAS[id].units.filter(u=>u.now.spots?.[0]?.lon!==undefined).map(u=>{const s=u.now.spots.find(s=>s.atlas)||u.now.spots[0];return [u.name,s.lon,s.lat]})]))))"""
units = json.loads(subprocess.run(['node', '-e', DUMP], cwd=HERE, capture_output=True, text=True, encoding='utf8', check=True).stdout)
at = lambda lon, lat: Point(*map(float, fwd(lon, lat)))
realm = lambda f: json.loads(re.search(r'^const \w+ = (\{.*\});?\s*$', open(os.path.join(HERE, 'map/realm', f), encoding='utf8').read(), re.M | re.S)[1])


def shape(R, s):
    g = Polygon()
    for ring in s['rings']:
        g = g.symmetric_difference(make_valid(Polygon(np.vstack([pts(R['edges'][~i if i < 0 else i][1])[::-1 if i < 0 else 1] for i in ring]))))
    return unary_union([g, *[make_valid(Polygon(pts(d))) for d in s.get('more', [])]])


Q, H = realm('qin.js'), realm('xihan.js')
cells = {'qin': {s['name']: shape(Q, s).buffer(.3) for s in Q['states'][1:]}}
han = unary_union([shape(H, s) for s in H['states'] if s['name'] != '西域']).buffer(.3)
# 会稽郡管到今福建，那里汉初是闽越：另放一点，用秦闽中郡的治所
seats = [(at(lon, lat), n) for n, lon, lat in units['xihan']] + [(at(lon, lat), n) for n, lon, lat in units['qin'] if n == '闽中郡']
cells['xihan'] = {n: c.intersection(han) for n, c in split(han, seats, sys.argv[1]).items()} | {'西域': next(shape(H, s) for s in H['states'] if s['name'] == '西域')}
out = {}
for era, groups in GROUPS.items():
    out[era] = []
    for y, who, names in groups:
        g = unary_union([cells[era][n] for n in names]).buffer(0)
        solid = [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 4]
        big = max(solid, key=lambda p: p.area); c = big.centroid if big.contains(big.centroid) else big.representative_point()
        ring = lambda r: (lambda q: [int(v) for v in np.vstack([q[:1], np.diff(q, axis=0)]).ravel()])(np.round(np.array(r.simplify(.4).coords)[:-1] * 10).astype(int))
        out[era].append({'y': y, 'who': who, 'jun': names, 'at': [round(c.x), round(c.y)], 'rings': [ring(r) for p in solid for r in [p.exterior, *p.interiors]]})
path = os.path.join(HERE, 'map/realm/gains.js')
text = ('// 秦、西汉后来才得到的地方，示意。由 tools/map/gains.py 生成，说明见那里：y 是得到的年份，who 是在那以前是谁，jun 是后来设的郡。\n'
        '// 外沿用的是 map/realm/qin.js、xihan.js 的疆域，那是照现代图集描的，图集的版权属于原作者（见 NOTICE.txt）。删掉这个文件，页面会自动一直画最后的样子。\n'
        'const GAINS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(path, 'w', encoding='utf8', newline='\n').write(text)
print(os.path.getsize(path), '字节')
