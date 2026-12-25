"""把 terrain/ 的彩色地形图转成 terrain/plain/ 的灰白起伏图，两套大小和位置一样。
需要 numpy、Pillow、scipy、scikit-image：python tools/plain.py
"""
import glob
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.measure import label

SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'terrain')
os.makedirs(os.path.join(SRC, 'plain'), exist_ok=True)
for path in glob.glob(os.path.join(SRC, '*.webp')):
    whole = os.path.basename(path) == 'china.webp'
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # 海：偏蓝，而且连成大片
    lb = label((b - r > 25) & (b > g - 4)); size = np.bincount(lb.ravel())
    sea = (size[lb] > (4000 if whole else 9000)) & (lb > 0)
    # 陆：亮度减去大范围的平均，去掉按高度上的颜色，只留起伏
    light = .3 * r + .59 * g + .11 * b; w = (~sea).astype(np.float32); s = 14 if whole else 26
    mean = nd.gaussian_filter(light * w, s) / np.maximum(nd.gaussian_filter(w, s), 1e-3)
    v = np.clip(238 + np.clip((light - mean) * (.75 if whole else .8), -75, 16), 120, 252)
    edge = nd.gaussian_filter(sea.astype(np.float32), .7)[..., None]
    out = np.stack([v, v * .995, v * .975], -1) * (1 - edge) + np.array([168, 207, 238], np.float32) * edge
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(os.path.join(SRC, 'plain', os.path.basename(path)), quality=78, method=5)
