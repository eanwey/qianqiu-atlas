# 图集的图到图框为止，疆域在那里被切成一条直线。这里照自然的边界补成弯的，两头不动，种类仍写“框”（不是查证过的界线，所以不画线）。只跑过一次。
#   PYTHONPATH=… python tools/map/frame.py
import json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(HERE, 'tools/map'))
from proj import fwd, inv
W = lambda s: [tuple(float(v) * 5 + o for v, o in zip(p.split(','), (-4600, -3300))) for p in s.split()]   # 和 tools/tang/wai_zones.py 同一套点
L = lambda s: [tuple(np.ravel(fwd(*map(float, p.split(','))))) for p in s.split()]
# 两汉的西域：昆仑山以北、葱岭以东、天山以南（本站简介用的定义），界线用《唐朝疆域（简）》的；天山以北只留乌鲁木齐一带往东
XIYU = W('590,490 580,490 553,500 540,490 515,485 505,495 490,487 480,500 457,500 453,470 430,455 410,430 390,420 378,420 365,440 350,450 352,405 350,382 341,368 395,360 420,350 470,352 520,340 560,333 600,318 630,300')
# 北魏：448 年取焉耆、龟兹；到龟兹以西为止。楚：到五岭。日南郡：到今越南广南一带
WEI = L('83.0,38.6 82.0,39.6 81.4,40.7 81.7,41.8'); CHU = L('110.0,25.75 110.6,25.65 111.2,25.2 111.7,24.75 112.4,24.95 113.0,25.05 113.5,25.45')
E = [('xihan', '', 9, XIYU), ('donghan', '', 59, XIYU), ('nanbeichao', '471', 10, WEI[::-1]), ('nanbeichao', '488', 0, WEI), ('zhanguo', '', 62, CHU), ('zhanguo', '', 23, L('114.5,25.7 115.2,25.35 115.9,25.6'))]
for n, k, i in [('donghan', '', 65), ('xihan', '', 71), ('xijin', '', 67), ('sanguo', '', 49), ('sui', '609', 22), ('dongjin', '340', 19), ('dongjin', '382', 22), ('dongjin', '416', 23), *(('nanbeichao', y, j) for y, j in (('471', 18), ('488', 18), ('540', 21), ('575', 22)))]:
    E.append((n, k, i, None))
def smooth(p, n=3):   # 切角：把折线磨圆，两头不动
    for _ in range(n):
        q = [p[0]]
        for a, b in zip(p, p[1:]):
            q += [a * .75 + b * .25, a * .25 + b * .75]
        p = np.array(q + [p[-1]])
    return p
for n in dict.fromkeys(e[0] for e in E):
    path = os.path.join(HERE, f'map/realm/{n}.js'); t = open(path, encoding='utf8', newline='').read()
    m = re.search(r'^const \w+ = ', t, re.M); R, end = json.JSONDecoder().raw_decode(t, m.end())
    for _, k, i, mid in [e for e in E if e[0] == n]:
        e = (R[k] if k else R)['edges'][i]; assert e[0] == '框'; p = np.cumsum(np.array(e[1]).reshape(-1, 2), 0) / 10; a, b = p[0], p[-1]
        if mid is None:   # 南边的小段：往南弯一点
            d = b - a; s = np.array([-d[1], d[0]]) / np.hypot(*d); s = s if s[1] > 0 else -s; mid = [a + d * t_ + s * np.hypot(*d) * h for t_, h in ((.2, .07), (.42, .13), (.6, .09), (.8, .1))]
        q = np.round(smooth(np.vstack([a, mid, b])) * 10).astype(int); q[0], q[-1] = np.round(a * 10), np.round(b * 10)
        e[1] = np.vstack([q[:1], np.diff(q, axis=0)]).ravel().tolist()
    open(path, 'w', encoding='utf8', newline='').write(t[:m.end()] + json.dumps(R, ensure_ascii=False, separators=(',', ':')) + t[end:]); print(n)
