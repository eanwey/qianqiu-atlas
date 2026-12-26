# 渲染地形图。用法见 proj.py 开头。
#   python relief.py S china    整张：全国，2 公里一个像素，S/w/china.webp
#   python relief.py S tiles    分块：东汉疆域一带，0.6 公里一个像素，S/w/tiles/列_行.webp
import sys, os, glob, json, re
import concurrent.futures as cf
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proj import inv, d
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# 分块的格子，要和 src/map.js 里的 TILES 一致：左上角、每块边长（公里）、列数、行数
X0, Y0, SIZE, COLS, ROWS, RES = -1500, -1450, 580, 6, 6, 0.6
STOPS = [(-6000, '2b6c8f'), (-3000, '3f86a5'), (-1000, '5fa3bb'), (-200, '86bfcc'), (-1, 'aad5d8'), (0, '8fc48d'), (100, 'a3cf98'),
         (300, 'bcdba3'), (600, 'd6e2ab'), (1000, 'ead99f'), (1500, 'e3c385'), (2200, 'd2a671'), (3000, 'c0926c'), (3900, 'c3a28d'),
         (4700, 'd8c8be'), (5400, 'efe9e5'), (6200, 'ffffff')]

def mosaic(S, z, box=None):
    fs = [tuple(map(int, os.path.basename(f)[:-4].split('_'))) for f in glob.glob(f'{S}/dem/{z}_*.png')]
    if box: fs = [t for t in fs if box[0] <= t[1] <= box[1] and box[2] <= t[2] <= box[3]]
    x0, y0 = min(t[1] for t in fs), min(t[2] for t in fs)
    M = np.zeros(((max(t[2] for t in fs) - y0 + 1) * 256, (max(t[1] for t in fs) - x0 + 1) * 256), np.float32)
    for _, a, b in fs:
        p = np.asarray(Image.open(f'{S}/dem/{z}_{a}_{b}.png').convert('RGB')).astype(np.float32)
        M[(b - y0) * 256:(b - y0 + 1) * 256, (a - x0) * 256:(a - x0 + 1) * 256] = p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768
    return M, x0, y0

def mercator(lo, la, z):
    N = 2 ** z * 256
    return (lo + 180) / 360 * N, (1 - np.arcsinh(np.tan(la * d)) / np.pi) / 2 * N

def paint(E, res, ex):
    e = [s[0] for s in STOPS]; rgb = np.array([[int(s[1][i:i + 2], 16) for i in (0, 2, 4)] for s in STOPS], float)
    gy, gx = np.gradient(np.where(E > 0, E, 0) * ex / (res * 1000))
    def shade(az, alt):
        a, t = np.radians(az), np.radians(alt); nz = 1 / np.sqrt(1 + gx * gx + gy * gy)
        return np.clip((-gx * np.sin(a) * np.cos(t) + gy * np.cos(a) * np.cos(t) + np.sin(t)) * nz, 0, 1) / np.sin(t)
    sh = .6 * shade(315, 42) + .25 * shade(270, 45) + .15 * shade(0, 50)
    dark = np.clip(1 - sh, 0, 1)[..., None] * .82; lite = np.clip(sh - 1, 0, .5)[..., None] * .9
    col = np.stack([np.interp(E, e, rgb[:, c]) for c in range(3)], -1)
    col = col * (1 - dark) + np.array([38, 70, 96.]) * dark
    return np.clip(col + (255 - col) * lite, 0, 255).astype(np.uint8)

def sample(M, mx, my, z, xs, ys):
    gx, gy = np.meshgrid(xs, ys); lo, la = inv(gx, gy); px, py = mercator(lo, la, z)
    px = np.clip(px - mx * 256 - .5, 0, M.shape[1] - 2); py = np.clip(py - my * 256 - .5, 0, M.shape[0] - 2)
    i, k = px.astype(int), py.astype(int); u, v = px - i, py - k
    E = (M[k, i] * (1 - u) + M[k, i + 1] * u) * (1 - v) + (M[k + 1, i] * (1 - u) + M[k + 1, i + 1] * u) * v
    # 吐鲁番这类低于海平面的内陆，不当成海
    return np.where((E <= 0) & (la > 38) & (lo < 116) & (lo > 74), 20, E).astype(np.float32)

def tile(job):
    S, i, j = job; n = round(SIZE / RES); pad = 4; x, y = X0 + i * SIZE, Y0 + j * SIZE
    xs = x + (np.arange(-pad, n + pad) + .5) * RES; ys = y + (np.arange(-pad, n + pad) + .5) * RES
    gx, gy = np.meshgrid(xs[::60], ys[::60]); px, py = mercator(*inv(gx, gy), 8)
    M, mx, my = mosaic(S, 8, [int(px.min() // 256) - 1, int(px.max() // 256) + 1, int(py.min() // 256) - 1, int(py.max() // 256) + 1])
    im = paint(sample(M, mx, my, 8, xs, ys), RES, 3)[pad:-pad, pad:-pad]
    f = f'{S}/w/tiles/{i}_{j}.webp'; Image.fromarray(im).save(f, quality=74, method=4); return os.path.getsize(f)

# 只要碰到东汉疆域（外扩 120 公里）的块
def wanted():
    R = json.loads(re.search(r'const REALM = (.*);', open(HERE + '/map/realm/donghan.js', encoding='utf8').read())[1]); hit = set()
    for s in R['states']:
        if s['name'] == '西域': continue
        for r in s['rings']:
            for e in r:
                q = np.cumsum(np.array(R['edges'][e if e >= 0 else ~e][1]).reshape(-1, 2), 0) / 10
                for a in (-120, 0, 120):
                    for b in (-120, 0, 120):
                        for x, y in q: hit.add((int((x + a - X0) // SIZE), int((y + b - Y0) // SIZE)))
        x, y = s['at']; hit.add((int((x - X0) // SIZE), int((y - Y0) // SIZE)))
    return sorted((i, j) for i, j in hit if 0 <= i < COLS and 0 <= j < ROWS)

if __name__ == '__main__':
    S, mode = sys.argv[1:3]
    if mode == 'china':
        M, mx, my = mosaic(S, 6); xs = -2650 + (np.arange(2650) + .5) * 2; ys = -2300 + (np.arange(1975) + .5) * 2
        Image.fromarray(paint(sample(M, mx, my, 6, xs, ys), 2, 9)).save(S + '/w/china.webp', quality=80, method=4)
    else:
        os.makedirs(S + '/w/tiles', exist_ok=True); T = wanted()
        with cf.ProcessPoolExecutor(4) as p: r = list(p.map(tile, [(S, i, j) for i, j in T]))
        print(len(T), '块', sum(r) // 1024, 'KB'); print(json.dumps([f'{i}_{j}' for i, j in T]))
