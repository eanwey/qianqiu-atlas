"""图框外面的一圈底图：窗口又宽又矮时，整片疆域要全看得见，图就比窗口窄，两边用它补上。四套底图各一张 outer.webp，5 公里一格。
范围比 china.webp 宽一倍多（和 src/map.js 的 OUT 一致），中间那一块会被 china.webp 盖住。
S 是项目外的临时文件夹（下载约 60 MB，用完可删）：python tools/map/outer.py S     需要 numpy、Pillow、scipy、scikit-image
高程：Mapzen / AWS Terrain Tiles；卫星：Sentinel-2 cloudless 2016，EOX（同 dem.py、satellite.py）
"""
import io
import math
import os
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
from plain import SRC, split
from proj import inv
from relief import mosaic, paint, sample

S = sys.argv[1]
X0, Y0, W, H, RES = -5600, -3300, 11200, 6000, 2.5
for d in ('dem', 'sat'):
    os.makedirs(os.path.join(S, d), exist_ok=True)
xs, ys = X0 + (np.arange(int(W / RES)) + .5) * RES, Y0 + (np.arange(int(H / RES)) + .5) * RES


def fetch(job):
    url, path = job
    for n in range(5):
        if os.path.exists(path):
            return
        try:
            b = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'atlas-basemap-script'}), timeout=30).read()
            Image.open(io.BytesIO(b)).verify()
            open(path, 'wb').write(b)
        except Exception as e:
            err = e
    raise SystemExit(f'下载不了 {url} {err}')


lon, lat = inv(*np.meshgrid(xs[::20], ys[::20]))
w, e, s, n = max(lon.min() - 2, -180), min(lon.max() + 2, 179.9), lat.min() - 2, lat.max() + 2
N, row = 64, lambda la: int((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * 64)
jobs = [('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/6/%d/%d.png' % (x, y), f'{S}/dem/6_{x}_{y}.png') for x in range(int((w + 180) / 360 * N), int((e + 180) / 360 * N) + 1) for y in range(row(n), row(s) + 1)]
sat = [(5, r, c) for r in range(int((90 - n) / 5.625), int((90 - s) / 5.625) + 1) for c in range(int((w + 180) / 5.625), int((e + 180) / 5.625) + 1)]
print(len(jobs), '块高程', len(sat), '块卫星', flush=True)
with ThreadPoolExecutor(16) as pool:
    list(pool.map(fetch, jobs))
with ThreadPoolExecutor(6) as pool:
    list(pool.map(fetch, [('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless/default/WGS84/%d/%d/%d.jpg' % k, f'{S}/sat/%d_%d_%d.jpg' % k) for k in sat]))

M, mx, my = mosaic(S, 6)
E = sample(M, mx, my, 6, xs, ys)
colour = paint(E, RES, 9)
half = lambda a: Image.fromarray(a).resize((int(W / 5), int(H / 5)), Image.LANCZOS)
sea = E <= 0
far = nd.binary_erosion(sea, iterations=4)   # 离岸 10 公里以内不算，同 sea.py


def calm(img):   # 海面抹匀，和图里面的海（sea.webp）接得上
    soft = nd.gaussian_filter(far.astype(np.float32), 24)
    out = np.dstack([nd.gaussian_filter(img[..., c] * far.astype(np.float32), 24) / np.maximum(soft, .02) for c in range(3)])
    return np.where((sea & (soft > .02))[..., None], out, img).clip(0, 255).astype(np.uint8)


save = lambda im, d, q: im.save(os.path.join(SRC, d, 'outer.webp'), quality=q, method=6)
for d, im, q in zip(('plain', 'flat'), split(colour, 11, 3000), (72, 60)):
    save(half(im), d, q)
save(half(calm(colour)), '', 72)

c0, r0 = min(k[2] for k in sat), min(k[1] for k in sat)
big = np.zeros(((max(k[1] for k in sat) - r0 + 1) * 256, (max(k[2] for k in sat) - c0 + 1) * 256, 3), np.uint8)
for z, r, c in sat:
    big[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = np.asarray(Image.open(f'{S}/sat/{z}_{r}_{c}.jpg').convert('RGB'))
lon, lat = inv(*np.meshgrid(xs, ys))
at = [(90 - lat) / 5.625 * 256 - .5 - r0 * 256, (lon + 180) / 5.625 * 256 - .5 - c0 * 256]
img = 255 * (np.dstack([nd.map_coordinates(big[..., c], at, order=1, mode='nearest') for c in range(3)]) / 255.) ** .85
# 大范围的颜色跟着里面那张走：在里面那一块上量出差多少，向外延伸
inner = np.asarray(Image.open(os.path.join(SRC, 'sat', 'china.webp')).convert('RGB').resize((int(5300 / RES), int(3950 / RES)), Image.LANCZOS)).astype(np.float32)
i, j = int((-2650 - X0) / RES), int((-2300 - Y0) / RES)
diff = nd.zoom(inner - img[j:j + inner.shape[0], i:i + inner.shape[1]], (1 / 20, 1 / 20, 1), order=1); diff = nd.gaussian_filter(diff, (4, 4, 0), mode='nearest')
fy, fx = np.meshgrid((np.arange(img.shape[0]) - j) / 20 - .5, (np.arange(img.shape[1]) - i) / 20 - .5, indexing='ij')
img = (img + np.dstack([nd.map_coordinates(diff[..., c], [fy, fx], order=1, mode='nearest') for c in range(3)])).clip(0, 255)
img = calm(img).astype(np.float32)
# 离里面那张越远，海越靠近平均的海色：向外延伸的差在远处不可靠，会发绿
yy, xx = np.mgrid[:img.shape[0], :img.shape[1]]
off = np.hypot(np.maximum(0, np.maximum(i - xx, xx - i - inner.shape[1])), np.maximum(0, np.maximum(j - yy, yy - j - inner.shape[0])))
keep = np.exp(-off / 160)[..., None]
img = np.where(sea[..., None], img * keep + img[sea & (off == 0)].mean(0) * (1 - keep), img).clip(0, 255).astype(np.uint8)
save(half(img), 'sat', 70)
for d in ('', 'plain', 'flat', 'sat'):
    print(d or 'color', os.path.getsize(os.path.join(SRC, d, 'outer.webp')) // 1024, 'KB')
