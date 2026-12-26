"""海的颜色图：media/terrain/sea.webp（地形底图用）和 media/terrain/sat/sea.webp（卫星底图用）。
把各自的 china.webp 里离岸 10 公里以外的海面颜色大范围抹匀（约 60 公里），8 公里一格。
网页照 map/coast.js 的海岸线把它盖在海上：海岸清楚，海面平，没有拼缝。
python tools/map/sea.py     需要 numpy、Pillow；先有 map/coast.js
"""
import json
import os
import re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
X0, Y0, W, H = -2650, -2300, 5300, 3950
S = 2   # china.webp 一格 2 公里
rings = json.loads(re.search(r'const COAST = (\[.*\]);', open(os.path.join(HERE, 'map/coast.js'), encoding='utf8').read(), re.S)[1])
land = Image.new('L', (W // S, H // S), 0)
draw = ImageDraw.Draw(land)
for d in rings:
    p = np.cumsum(np.array(d, float).reshape(-1, 2), 0) / 10
    draw.polygon([((x - X0) / S, (y - Y0) / S) for x, y in p], fill=255)
sea = np.asarray(land.filter(ImageFilter.MaxFilter(11))) == 0   # 离岸 10 公里以内不算：近岸有泥沙，也沾着陆地的颜色
assert .2 < sea.mean() < .6, sea.mean()   # 图里海大约占三四成；不在这个范围就是海岸线读错了
blur = lambda a: np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(30))).astype(np.float32)   # Pillow 只给 8 位的图做模糊
weight = blur(sea * 255) / 255
for folder in ['media/terrain', 'media/terrain/sat']:
    img = np.asarray(Image.open(os.path.join(HERE, folder, 'china.webp')).convert('RGB')).astype(np.float32)
    out = np.dstack([blur(img[..., c] * sea) / np.maximum(weight, .05) for c in range(3)])
    out[weight < .05] = img[sea].mean(0)   # 内陆深处没有海可参照：用全图海面的平均色
    path = os.path.join(HERE, folder, 'sea.webp')
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).resize((W // 8, H // 8), Image.LANCZOS).save(path, quality=80, method=6)
    print(path, os.path.getsize(path), '字节')
