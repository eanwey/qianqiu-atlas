"""卫星底图：Sentinel-2 cloudless 2016（EOX IT Services，CC BY 4.0），投影成 media/terrain/sat/。
这套拼图一条一条的轨道颜色不齐，南方还有薄云，所以大范围的颜色照 tools/map/sat-colour.webp 调（那是 NASA Blue Marble 模糊以后的样子，约 16 公里以内的细节不动）。
三级：china.webp（全图，约 2 公里一格）、27 块（位置同 media/terrain/，约 600 米一格）、near/ 里每块再分 3×3（约 200 米一格）。
S 是项目外的临时文件夹（下载约 150 MB，用完可删）：python tools/map/satellite.py S [只做名字里含这个词的图]
需要 numpy、Pillow。
"""
import glob
import io
import os
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
from proj import inv

S = sys.argv[1]
ONLY = sys.argv[2] if len(sys.argv) > 2 else ''
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'media', 'terrain')
os.makedirs(os.path.join(OUT, 'sat', 'near'), exist_ok=True)
URL = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless/default/WGS84/{z}/{row}/{col}.jpg'   # 经纬度格网，z 级每块 180/2^z 度、256 像素
SPLIT, PX = 3, 967   # 每块再分 3×3，每张 967 像素
GAMMA = .85   # 小于 1 就提亮
COLOUR = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sat-colour.webp')).convert('RGB')).astype(np.float32)   # 8 公里一格，范围同 china.webp
fix = None   # 大范围颜色要加上的差，做完 china.webp 才知道


def fetch(key):
    path = os.path.join(S, '%d_%d_%d.jpg' % key)
    for n in range(5):
        if os.path.exists(path):
            return
        try:
            req = urllib.request.Request(URL.format(z=key[0], row=key[1], col=key[2]), headers={'User-Agent': 'atlas-basemap-script'})
            data = urllib.request.urlopen(req, timeout=60).read()
            Image.open(io.BytesIO(data)).verify()
            open(path, 'wb').write(data)
        except Exception as e:
            print('重试', key, e)
            time.sleep(2 + 3 * n)


# 要出的图：[文件名, 左, 上, 宽, 高（公里）, 像素宽, 像素高, 级别]
jobs = [('china.webp', -2650, -2300, 5300, 3950, 2650, 1975, 6)]
for f in sorted(glob.glob(os.path.join(OUT, '*_*.webp'))):
    i, j = map(int, os.path.basename(f)[:-5].split('_'))
    jobs.append((os.path.basename(f), -1500 + i * 580, -1450 + j * 580, 580, 580, PX, PX, 7))
    for a in range(SPLIT):
        for b in range(SPLIT):
            jobs.append(('near/%d_%d.webp' % (i * SPLIT + a, j * SPLIT + b), -1500 + (i * SPLIT + a) * 580 / SPLIT, -1450 + (j * SPLIT + b) * 580 / SPLIT, 580 / SPLIT, 580 / SPLIT, PX, PX, 9))

for name, x, y, w, h, pw, ph, z in jobs:
    out = os.path.join(OUT, 'sat', name)
    # 全部重做时，比这个脚本新的图不再做：中途断了可以接着来
    skip = ONLY not in name or (not ONLY and os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(__file__))
    if skip and name != 'china.webp':   # china.webp 每次都要算：别的图靠它定颜色
        continue
    lon, lat = inv(*np.meshgrid(x + (np.arange(pw) + .5) * w / pw, y + (np.arange(ph) + .5) * h / ph))
    span = 180 / 2 ** z
    X, Y = (lon + 180) / span * 256 - .5, (90 - lat) / span * 256 - .5   # 在整张拼图里的像素位置
    c0, c1, r0, r1 = int(X.min() // 256), int((X.max() + 1) // 256), int(Y.min() // 256), int((Y.max() + 1) // 256)
    keys = [(z, r, c) for r in range(r0, r1 + 1) for c in range(c0, c1 + 1)]
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(fetch, keys))
    big = np.zeros(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256, 3), np.float32)
    for _, r, c in keys:
        big[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = np.asarray(Image.open(os.path.join(S, '%d_%d_%d.jpg' % (z, r, c))).convert('RGB'))
    X, Y = X - c0 * 256, Y - r0 * 256
    x0, y0 = np.clip(np.floor(X).astype(int), 0, big.shape[1] - 2), np.clip(np.floor(Y).astype(int), 0, big.shape[0] - 2)
    fx, fy = (X - x0)[..., None], (Y - y0)[..., None]
    img = (big[y0, x0] * (1 - fx) + big[y0, x0 + 1] * fx) * (1 - fy) + (big[y0 + 1, x0] * (1 - fx) + big[y0 + 1, x0 + 1] * fx) * fy
    img = 255 * (img / 255) ** GAMMA
    if fix is None:
        soft = Image.fromarray(img.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(8)).resize(COLOUR.shape[1::-1], Image.LANCZOS)
        fix = COLOUR - np.asarray(soft).astype(np.float32)
    u, v = np.meshgrid((x + 2650 + (np.arange(pw) + .5) * w / pw) / 8 - .5, (y + 2300 + (np.arange(ph) + .5) * h / ph) / 8 - .5)
    u0, v0 = np.clip(np.floor(u).astype(int), 0, fix.shape[1] - 2), np.clip(np.floor(v).astype(int), 0, fix.shape[0] - 2)
    gu, gv = np.clip(u - u0, 0, 1)[..., None], np.clip(v - v0, 0, 1)[..., None]
    img += (fix[v0, u0] * (1 - gu) + fix[v0, u0 + 1] * gu) * (1 - gv) + (fix[v0 + 1, u0] * (1 - gu) + fix[v0 + 1, u0 + 1] * gu) * gv
    if skip:
        continue
    Image.fromarray(img.clip(0, 255).astype(np.uint8)).save(out, quality=70, method=6)
    print(name, len(keys), '张', os.path.getsize(out) // 1024, 'KB', flush=True)
