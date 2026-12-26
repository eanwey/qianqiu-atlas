"""地形底图（media/terrain/、media/terrain/flat/、media/terrain/plain/）里，今天是陆地、图上却画成海的地方补成陆地（只管离海 15 公里以内）。
地形图的海是照高程不高于 0 定的，滩涂和填海的地方就成了海，疆域的颜色盖上去会变色。
海岸线用 map/coast.js。只改有变化的图；tools/map/relief.py 重做地形图以后要再跑一遍。
python tools/map/shore.py     需要 numpy、Pillow
"""
import glob
import json
import os
import re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
rings = [np.cumsum(np.array(d, float).reshape(-1, 2), 0) / 10 for d in json.loads(re.search(r'const COAST = (\[.*\]);', open(os.path.join(HERE, 'map/coast.js'), encoding='utf8').read(), re.S)[1])]
blur = lambda a, r: np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
total = 0
for folder, q in [('media/terrain', 74), ('media/terrain/flat', 74), ('media/terrain/plain', 74)]:
    for f in sorted(glob.glob(os.path.join(HERE, folder, '*.webp'))):
        name = os.path.basename(f)[:-5]
        if name == 'china':
            x, y, w, h = -2650, -2300, 5300, 3950
        elif re.fullmatch(r'\d+_\d+', name):
            i, j = map(int, name.split('_')); x, y, w, h = -1500 + i * 580, -1450 + j * 580, 580, 580
        else:
            continue
        im = Image.open(f).convert('RGB'); a = np.asarray(im).astype(np.float32); pw, ph = im.size
        mask = Image.new('L', (pw, ph), 0); draw = ImageDraw.Draw(mask)
        for p in rings:
            if p[:, 0].max() > x and p[:, 0].min() < x + w and p[:, 1].max() > y and p[:, 1].min() < y + h:
                draw.polygon([((u - x) * pw / w, (v - y) * ph / h) for u, v in p], fill=255)
        # 往里收一格：岸边那一格本来就半海半陆，网页会照海岸线再裁
        land = np.asarray(mask.filter(ImageFilter.MinFilter(3))) > 0
        blue = a[..., 2] - a[..., 0] > 30   # 海和湖是蓝的，陆地不是
        # 只管离海 15 公里以内的：内陆的湖本来就该是蓝的
        near = np.asarray(mask.filter(ImageFilter.MinFilter(2 * round(15 * pw / w) + 1))) == 0
        bad = land & blue & near
        if bad.sum() < 3:
            continue
        good = land & ~blue
        out = a.copy(); left = bad.copy()
        for r in (2, 5, 12, 30, 80):   # 用附近陆地的颜色补，近处没有就看远一点
            wgt = blur(good * 255, r) / 255
            ok = left & (wgt > .04)
            if ok.any():
                col = np.dstack([blur(a[..., c] * good, r) for c in range(3)]) / np.maximum(wgt, .04)[..., None]
                out[ok] = col[ok]; left &= ~ok
        if left.any():
            out[left] = a[good].mean(0) if good.any() else (244, 241, 233)
        Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(f, quality=80 if name == 'china' else q, method=4)
        total += int(bad.sum()); print(folder, name, int(bad.sum()), '格', flush=True)
print('共补', total, '格')
