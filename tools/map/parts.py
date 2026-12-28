"""几国并立的时期，各国里面分州的大概范围：写进 map/realm/parts.js。三国的魏蜀吴，南朝的宋、齐；新朝分到郡。
史书没有写州界。一国的疆域里的每一处，算给最容易走到的那个郡（split.py），同一州的郡并成一片。没有查到今地的郡不算；
一个郡都没有查到、或和别的州同一个治所的州没有自己的一片，它的地方会算给邻州，打印出来。网页在各国的颜色上再分深浅，州界画虚线。
改了郡的今地或疆域以后再跑：python tools/map/parts.py S     S 和要装的东西同 split.py，另要 node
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

# 时期、那一张图、[图上的国名, 名单里归它的条件]
# 新朝没有分州的名单，直接分到郡；疆域用西汉的
JOBS = [('xin', None, ['新'], 'jun'), ('sanguo', None, ['魏', '蜀', '吴'], 'zhou'), ('nanbeichao', '471', ['宋'], 'of'), ('nanbeichao', '488', ['齐'], 'of'), ('beisong', None, ['北宋', '辽'], 'of'), ('nansong', None, ['南宋', '金'], 'of')]
ONLY = sys.argv[2:]   # 只重做哪几个时期
DUMP = """const fs=require('fs');const files=[...fs.readFileSync('index.html','utf8').matchAll(/"data\\/([^"?]+)[^"]*"/g)].map(m=>m[1]);
const {ERAS}=new Function(files.map(f=>fs.readFileSync('data/'+f,'utf8')).join('\\n')+'\\nreturn {ERAS}')();
console.log(JSON.stringify(Object.fromEntries(['xin','sanguo','nanbeichao','beisong','nansong'].map(id=>{const name=Object.fromEntries(ERAS[id].units.map(u=>[u.id,u.name]));
return [id,ERAS[id].units.filter(u=>u.of||id==='xin').map(u=>{const s=(u.now.spots||[]).find(s=>s.atlas)||(u.now.spots||[])[0];return id==='xin'?['新',u.name,s&&s.lon,s&&s.lat]:[id==='sanguo'||id==='beisong'||id==='nansong'?u.zhou:name[u.of],u.sub||name[u.of],s&&s.lon,s&&s.lat]})]}))))"""
units = json.loads(subprocess.run(['node', '-e', DUMP], cwd=HERE, capture_output=True, text=True, encoding='utf8', check=True).stdout)
encode = lambda c: [int(v) for v in np.vstack([c[:1], np.diff(c, axis=0)]).ravel()]
tenth = lambda coords: np.round(np.array(coords) * 10).astype(int)
path = os.path.join(HERE, 'map/realm/parts.js')
out = json.loads(re.search(r'const PARTS = (\{.*\});', open(path, encoding='utf8').read(), re.S)[1]) if ONLY else {}
for era, at, states, _ in JOBS:
    if ONLY and era not in ONLY:
        continue
    R = json.loads(re.search(r'^const \w+ = (\{.*\});?\s*$', open(os.path.join(HERE, f'map/realm/{"xihan" if era == "xin" else era}.js'), encoding='utf8').read(), re.M | re.S)[1])
    R = R[at] if at else R
    edges, parts = [], []
    for state in states:
        mass = [s for s in R['states'] if (s['name'] != '西域' if era == 'xin' else s['name'] == state)]
        land = Polygon()
        for ring in [r for s in mass for r in s['rings']]:
            land = land.symmetric_difference(make_valid(Polygon(np.vstack([pts(R['edges'][~i if i < 0 else i][1])[::-1 if i < 0 else 1] for i in ring]))))
        land = unary_union([land, *[make_valid(Polygon(pts(d))) for s in mass for d in s.get('more', [])]])
        x0, y0, x1, y1 = land.bounds
        mine = [(Point(*map(float, fwd(lon, lat))), zhou) for own, zhou, lon, lat in units[era] if own == state and lon is not None]
        mine = [(p, z) for p, z in mine if x0 - 70 < p.x < x1 + 70 and y0 - 70 < p.y < y1 + 70]
        lost = {z for own, z, *_ in units[era] if own == state} - {z for _, z in mine}
        cells = split(land, mine, sys.argv[1]); names = list(cells); tone = {}
        lost |= {z for _, z in mine} - set(names)   # 和别的州同一个治所（宋的梁、秦二州），分不开
        for i, a in enumerate(names):   # 州界；相邻的州不同深浅
            tone[a] = next(t for t in range(9) if t not in [tone[b] for b in names[:i] if cells[a].distance(cells[b]) < 1])
            for b in names[i + 1:]:
                line = cells[a].intersection(cells[b])
                line = line.intersection(land) if line.length else line
                line = linemerge(line) if line.geom_type == 'MultiLineString' else line
                edges += [encode(tenth(g.coords)) for g in getattr(line, 'geoms', [line]) if g.geom_type == 'LineString' and g.length > 1]
        for n in names:
            shape = cells[n].intersection(land)
            solid = [g for g in getattr(shape, 'geoms', [shape]) if g.geom_type == 'Polygon' and g.area > 1]
            if not solid:   # 这一年已经不在这一国手里
                lost.add(n); continue
            big = max(solid, key=lambda g: g.area); p = big.centroid if big.contains(big.centroid) else big.representative_point()
            parts.append({'name': n, 'of': state, 'tone': tone[n], 'at': [round(p.x), round(p.y)], 'r': round((big.area / 3.14) ** .5), 'rings': [encode(tenth(r.simplify(.4).coords)[:-1]) for g in solid for r in [g.exterior, *g.interiors]]})
        print(era, at or '', state, len(names), '州；没有自己一片的州：', '、'.join(sorted(lost)) or '无')
    out[era + (at or '')] = {'edges': edges, 'parts': parts}
text = ('// 几国并立时各国里面分州的大概范围，示意，不是史书写的界线。由 tools/map/parts.py 生成，说明见那里；写法同 donghan.js，tone 是第几种深浅。\n'
        '// 外沿用的是 map/realm/ 里各时期的疆域，那是照现代图集描的，图集的版权属于原作者（见 NOTICE.txt）。删掉这个文件，页面会自动不分州。\n'
        'const PARTS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(path, 'w', encoding='utf8', newline='\n').write(text)
print(os.path.getsize(path), '字节')
