"""这一年还不归它管的地方：写进 map/realm/gains.js。疆域图只有一个年份的，别的年份网页照这里把一块地方从图上去掉、或涂成当时占着它的那一家的颜色：
秦、西汉后来才打下的地方，东汉初年各路割据，后赵那一片先后换的几个国。
哪几个郡、哪些年、是谁，照下面的 GROUPS（出处写在 data/shared/notes.js 的朝代简介和 data/shared/more.js 的存亡表里）；每一块是这几个郡的范围，郡界是推的（split.py）。西域整片照图集。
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

# [从哪年起（没有写 None）, 哪年并进来或换人, 是谁（不好说的不写）, 颜色（没有写 None：不涂色）, 哪几个郡]
YI = ['汉中郡', '巴郡', '广汉郡', '蜀郡', '犍为郡', '牂牁郡', '越嶲郡', '益州郡', '广汉属国', '蜀郡属国', '犍为属国']
GROUPS = {
    'xihan': [(None, -135, '', None, ['犍为郡']), (None, -127, '', None, ['朔方郡', '五原郡']), (None, -121, '匈奴', None, ['武威郡', '张掖郡', '酒泉郡', '敦煌郡']),
              (None, -111, '南越', '#b98fc0', ['南海郡', '郁林郡', '苍梧郡', '合浦郡', '九真郡', '日南郡']), (None, -111, '夜郎', None, ['牂柯郡']), (None, -111, '邛都', None, ['越嶲郡']), (None, -111, '', None, ['武都郡']),
              (None, -110, '闽越', '#9db56a', ['闽中郡']), (None, -109, '滇', None, ['益州郡']), (None, -108, '朝鲜', '#7fa6b8', ['乐浪郡']), (None, -108, '', None, ['玄菟郡']), (None, -60, '', None, ['西域'])],
    'qin': [(None, -214, '百越', None, ['南海郡', '桂林郡', '象郡']), (None, -214, '匈奴', None, ['九原郡'])],
    'donghan': [(None, 27, '赤眉', '#a98a5c', ['京兆尹', '左冯翊', '右扶风', '弘农郡']), (None, 27, '刘永', '#6f9a4f', ['梁国', '济阴郡', '山阳郡', '沛国', '彭城国', '陈国', '汝南郡']),
                (None, 29, '张步', '#5f86c9', ['齐国', '北海国', '东莱郡', '济南国', '乐安国', '琅邪国']), (26, 29, '彭宠', '#9a6fb5', ['渔阳郡', '右北平郡']), (None, 29, '秦丰', '#7f7fc9', ['南郡']),
                (None, 29, '窦融', '#d9b24a', ['武威郡', '张掖郡', '酒泉郡', '敦煌郡', '金城郡', '张掖居延属国']), (None, 29, '邓让', '#b98fc0', ['南海郡', '苍梧郡', '郁林郡', '合浦郡', '交趾郡', '九真郡']),
                (None, 30, '李宪', '#3f9a9a', ['庐江郡']), (None, 30, '董宪', '#d08f4a', ['东海郡']), (None, 30, '王调', '#8f9f3f', ['乐浪郡']),
                (29, 31, '卢芳', '#7f8c74', ['朔方郡', '云中郡']), (29, 37, '卢芳', '#7f8c74', ['五原郡', '定襄郡', '雁门郡']),
                (None, 34, '隗嚣', '#5f8f8a', ['汉阳郡', '陇西郡', '武都郡', '安定郡', '北地郡']), (None, 36, '公孙述', '#5aa06a', YI), (None, 69, '哀牢', None, ['永昌郡']), (None, 94, '', None, ['西域'])],
    'xizhou': [(None, -1042, '武庚', '#a98a5c', ['卫', '宋', '邢', '凡', '胙', '雍'])],
    'dongjin': [(319, 329, '前赵', '#6d9b61', ['关中']), (351, 9999, '前秦', None, ['关中']), (352, 353, '冉魏', '#b9896a', ['关东']), (353, 9999, '前燕', '#4f9fa8', ['关东'])],
}
SNAP = {'dongjin': 340}   # 一个时期有几张图的：用在哪一张
DUMP = """const fs=require('fs');const files=[...fs.readFileSync('index.html','utf8').matchAll(/"data\\/([^"]+)"/g)].map(m=>m[1]);
const {ERAS}=new Function(files.map(f=>fs.readFileSync('data/'+f,'utf8')).join('\\n')+'\\nreturn {ERAS}')();
console.log(JSON.stringify(Object.fromEntries(['xizhou','qin','xihan','donghan','xijin'].map(id=>[id,ERAS[id].units.filter(u=>u.now.spots?.[0]?.lon!==undefined).map(u=>{const s=u.now.spots.find(s=>s.atlas)||u.now.spots[0];return [u.name,s.lon,s.lat,u.zhou]})]))))"""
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
seats = [(at(lon, lat), n) for n, lon, lat, _ in units['xihan']] + [(at(lon, lat), n) for n, lon, lat, _ in units['qin'] if n == '闽中郡']
cells['xihan'] = {n: c.intersection(han) for n, c in split(han, seats, sys.argv[1]).items()} | {'西域': next(shape(H, s) for s in H['states'] if s['name'] == '西域')}
E = realm('donghan.js'); east = unary_union([shape(E, s) for s in E['states'] if s['name'] != '西域']).buffer(.3)
cells['donghan'] = {n: c.intersection(east) for n, c in split(east, [(at(lon, lat), n) for n, lon, lat, _ in units['donghan']], sys.argv[1]).items()} | {'西域': next(shape(E, s) for s in E['states'] if s['name'] == '西域')}
# 后赵分成关中、关东：西晋的雍州、秦州算关中，其余算关东
D = realm('dongjin.js')['340']; zhao = shape(D, next(s for s in D['states'] if s['name'] == '后赵')).buffer(.3); x0, y0, x1, y1 = zhao.bounds
cells['dongjin'] = {n: c.intersection(zhao) for n, c in split(zhao, [(p, '关中' if z in ('雍州', '秦州') else '关东') for n, lon, lat, z in units['xijin'] for p in [at(lon, lat)] if x0 - 70 < p.x < x1 + 70 and y0 - 70 < p.y < y1 + 70], sys.argv[1]).items()}
# 西周：范围照图集的淡黄色，各国之间照离都城的远近分
Z = realm('early.js')['xizhou']; zhou = shape(Z, Z['states'][0]).buffer(.3)
cells['xizhou'] = {n: c.intersection(zhou) for n, c in split(zhou, [(p, n) for n, lon, lat, _ in units['xizhou'] for p in [at(lon, lat)] if zhou.buffer(60).contains(p)], sys.argv[1]).items()}
out = {}
for era, groups in GROUPS.items():
    out[era] = []
    for since, y, who, color, names in groups:
        g = unary_union([cells[era][n] for n in names if n in cells[era]]).buffer(0)
        if g.is_empty:
            print(era, names, '不在图上那片里'); continue
        solid = [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 4]
        big = max(solid, key=lambda p: p.area); c = big.centroid if big.contains(big.centroid) else big.representative_point()
        ring = lambda r: (lambda q: [int(v) for v in np.vstack([q[:1], np.diff(q, axis=0)]).ravel()])(np.round(np.array(r.simplify(.4).coords)[:-1] * 10).astype(int))
        out[era].append({'y': y, **({'from': since} if since else {}), **({'snap': SNAP[era]} if era in SNAP else {}), 'who': who, **({'color': color} if color else {}), 'jun': names, 'at': [round(c.x), round(c.y)], 'r': round((big.area / 3.14) ** .5), 'rings': [ring(r) for p in solid for r in [p.exterior, *p.interiors]]})
path = os.path.join(HERE, 'map/realm/gains.js')
text = ('// 这一年还不归它管的地方，示意。由 tools/map/gains.py 生成，说明见那里：from 到 y 以前归 who，y 那一年并进来或换人，jun 是哪几个郡，snap 是用在哪一张图上。\n'
        '// 外沿用的是 map/realm/各时期的疆域，那是照现代图集描的，图集的版权属于原作者（见 NOTICE.txt）。删掉这个文件，页面会自动一直画最后的样子。\n'
        'const GAINS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(path, 'w', encoding='utf8', newline='\n').write(text)
print(os.path.getsize(path), '字节')
