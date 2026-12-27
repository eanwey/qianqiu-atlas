"""把一片疆域分给几个地方（郡、州、镇）：每一处算给最容易走到的那个治所。路越陡越难走，过黄河、长江也算难走，
所以推出来的界线大多落在山脊和大河上，不是两点之间的直线。结果仍然是推的，不是史书写的界线。
split(疆域, [(点, 名字), …], S) 返回 {名字: 那一片}；S 里要有 dem/（先跑 outer.py 或 dem.py）。qinjun.py、chuhan.py、tangzhen.py 用它。
需要 numpy、Pillow、scipy、scikit-image、shapely 2
"""
import json
import os
import re
import numpy as np
from scipy import ndimage as nd
from shapely.geometry import LineString, box
from shapely.ops import linemerge, polygonize, unary_union
from skimage.draw import line as pixels
from skimage.graph import MCP_Geometric
from relief import mosaic, sample

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STEP = 4   # 一格几公里
pts = lambda d: np.cumsum(np.array(d, float).reshape(-1, 2), 0) / 10


def smooth(c):
    c = np.array(LineString(c).segmentize(1).coords, float)
    if len(c) < 5:
        return c
    for _ in range(3):   # 来回平均，两头钉住
        k = min(4, (len(c) - 1) // 2)
        padded = np.vstack([2 * c[0] - c[k:0:-1], c, 2 * c[-1] - c[-2:-k - 2:-1]])
        c2 = np.stack([np.convolve(padded[:, a], np.ones(2 * k + 1) / (2 * k + 1), 'valid') for a in (0, 1)], -1); c2[0], c2[-1] = c[0], c[-1]; c = c2
    return np.array(LineString(c).simplify(.25).coords)


def split(land, points, S):
    x0, y0, x1, y1 = [v + d for v, d in zip(land.bounds, (-80, -80, 80, 80))]
    nx, ny = int((x1 - x0) / STEP), int((y1 - y0) / STEP); x1, y1 = x0 + nx * STEP, y0 + ny * STEP
    M, mx, my = mosaic(S, 6)
    E = np.maximum(sample(M, mx, my, 6, x0 + (np.arange(nx) + .5) * STEP, y0 + (np.arange(ny) + .5) * STEP), 0)
    gy, gx = np.gradient(nd.gaussian_filter(E, 1.2) / (STEP * 1000))
    hard = 1 + 60 * np.hypot(gx, gy) + 1.5 * np.clip((nd.gaussian_filter(E, 1) - nd.gaussian_filter(E, 12)) / 300, 0, 3)   # 陡的地方、比四周高的山脊难走
    cell = lambda x, y: (int((y - y0) / STEP), int((x - x0) / STEP))
    rivers = json.loads(re.search(r'const RIVERS = (\[.*\]);', open(os.path.join(HERE, 'map/basemap.js'), encoding='utf8').read())[1])
    for w, d in rivers:   # 最大的两级河（黄河、长江干流）
        if w >= 4:
            q = [cell(x, y) for x, y in pts(d)]
            for (a, b), (c, e) in zip(q, q[1:]):
                i, j = pixels(a, b, c, e); k = (i >= 0) & (i < ny) & (j >= 0) & (j < nx); hard[i[k], j[k]] += 9
    names = list(dict.fromkeys(n for _, n in points))
    # 一次从所有治所出发，记下每一格是从哪一格走来的，顺着走回去就知道归谁
    owner = {}
    for p, n in points:
        owner.setdefault(cell(p.x, p.y), names.index(n))   # 两处治所在同一格：算先写的那一个
    mcp = MCP_Geometric(hard); back = mcp.find_costs(list(owner))[1]
    I, J = np.indices(back.shape); off = np.array(mcp.offsets); go = back >= 0
    parent = np.where(go, (I - off[back, 0]) * nx + (J - off[back, 1]), I * nx + J).ravel()
    while True:
        up = parent[parent]
        if (up == parent).all():
            break
        parent = up
    label = np.full(nx * ny, -1); label[[a * nx + b for a, b in owner]] = list(owner.values())
    label = label[parent].reshape(ny, nx)
    best, whose = np.zeros((ny, nx), np.float32), np.zeros((ny, nx), int)
    for i in range(len(names)):
        soft = nd.gaussian_filter((label == i).astype(np.float32), 2); more = soft > best; best[more] = soft[more]; whose[more] = i
    # soft 抹掉了零碎的小块
    # 两郡之间的格子边连成线，磨圆；每一段的两头（三郡相会的地方）不动
    grid = []
    for i, j in zip(*np.nonzero(whose[:, 1:] != whose[:, :-1])):
        grid.append((tuple(sorted((whose[i, j], whose[i, j + 1]))), ((j + 1, i), (j + 1, i + 1))))
    for i, j in zip(*np.nonzero(whose[1:] != whose[:-1])):
        grid.append((tuple(sorted((whose[i, j], whose[i + 1, j]))), ((j, i + 1), (j + 1, i + 1))))
    pairs = {}
    for k, seg in grid:
        pairs.setdefault(k, []).append(seg)
    arcs = []
    for segs in pairs.values():
        one = linemerge([LineString(s) for s in segs]) if len(segs) > 1 else LineString(segs[0])
        for g in getattr(one, 'geoms', [one]):
            arcs.append(LineString(smooth(g.coords) * STEP + [x0, y0]))
    parts = {}
    for g in polygonize(unary_union([*arcs, box(x0, y0, x1, y1).exterior])):
        p = g.representative_point(); i, j = cell(p.x, p.y)
        parts.setdefault(names[whose[min(i, ny - 1), min(j, nx - 1)]], []).append(g)
    cells = {n: unary_union(c) for n, c in parts.items()}
    return cells
