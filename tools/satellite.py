"""卫星底图：从 NASA GIBS 取 Blue Marble（公有领域），投影成 terrain/sat/，大小和位置同 terrain/。
S 是项目外的临时文件夹（约 30 MB，用完可删）：python tools/satellite.py S
需要 numpy、Pillow、scipy。
"""
import glob
import io
import os
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from proj import inv

S = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'terrain')
os.makedirs(os.path.join(OUT, 'sat'), exist_ok=True)
W0, E0, S0, N0, STEP, PX = 56, 152, 4, 60, 8, 1600   # 经纬度范围，每张 8 度、1600 像素，约 500 米一格
URL = ('https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap'
       '&LAYERS=BlueMarble_ShadedRelief_Bathymetry&SRS=EPSG:4326&FORMAT=image/jpeg&STYLES=&WIDTH={p}&HEIGHT={p}&BBOX={a},{b},{c},{d}')


def fetch(cell):
    lon, lat = cell
    path = os.path.join(S, f'{lon}_{lat}.jpg')
    for _ in range(4):
        if os.path.exists(path):
            return
        try:
            data = urllib.request.urlopen(URL.format(p=PX, a=lon, b=lat, c=lon + STEP, d=lat + STEP), timeout=60).read()
            Image.open(io.BytesIO(data)).verify()
            open(path, 'wb').write(data)
        except Exception as e:
            print('重试', cell, e)


# 要出的图：[文件名, 左, 上, 宽, 高]（公里），分块和 app.js 的 TILES 一致
jobs = [('china.webp', -2650, -2300, 5300, 3950)]
for f in glob.glob(os.path.join(OUT, '*_*.webp')):
    i, j = map(int, os.path.basename(f)[:-5].split('_'))
    jobs.append((os.path.basename(f), -1500 + i * 580, -1450 + j * 580, 580, 580))


def grid(name, x, y, w, h):
    pw, ph = Image.open(os.path.join(OUT, name)).size
    return inv(*np.meshgrid(x + (np.arange(pw) + .5) * w / pw, y + (np.arange(ph) + .5) * h / ph))


need = set()
for job in jobs:
    lon, lat = grid(*job)
    need |= set(zip((lon // STEP * STEP).astype(int).ravel()[::97], (lat // STEP * STEP).astype(int).ravel()[::97]))
need = {(int(a), int(b)) for a, b in need if W0 <= a < E0 and S0 - 8 <= b < N0}
with ThreadPoolExecutor(6) as pool:
    list(pool.map(fetch, sorted(need)))
cells = {c: np.asarray(Image.open(os.path.join(S, f'{c[0]}_{c[1]}.jpg')).convert('RGB')) for c in need if os.path.exists(os.path.join(S, f'{c[0]}_{c[1]}.jpg'))}
print('取了', len(cells), '/', len(need), '张')
for job in jobs:
    lon, lat = grid(*job)
    out = np.zeros(lon.shape + (3,), np.float32)
    a, b = (lon // STEP * STEP).astype(int), (lat // STEP * STEP).astype(int)
    for (p, q), im in cells.items():
        m = (a == p) & (b == q)
        if m.any():
            at = np.stack([(q + STEP - lat[m]) * PX / STEP - .5, (lon[m] - p) * PX / STEP - .5])
            for c in range(3):
                out[m, c] = map_coordinates(im[..., c], at, output=np.float32, order=1, mode='nearest')
    out = 255 * (out / 255) ** .72   # 原图偏暗，提亮一些
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(os.path.join(OUT, 'sat', job[0]), quality=76, method=5)
