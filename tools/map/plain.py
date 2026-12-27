"""用 media/terrain/ 的彩色地形图做另外两套底图，大小和位置一样：
  media/terrain/plain/ 灰白起伏；media/terrain/flat/ 素色，只有陆地和海。
需要 numpy、Pillow、scipy、scikit-image：python tools/map/plain.py
"""
import glob
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.measure import label

SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'media', 'terrain')


def split(a, s, least):
    """a：彩色地形图；s：抹掉高度颜色时的模糊范围（像素）；least：多大一片蓝才算海。返回（起伏，素色）"""
    a = a.astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # 海：偏蓝，而且连成大片
    lb = label((b - r > 25) & (b > g - 4)); size = np.bincount(lb.ravel())
    sea = (size[lb] > least) & (lb > 0)
    # 陆：亮度减去大范围的平均，去掉按高度上的颜色，只留起伏
    light = .3 * r + .59 * g + .11 * b; w = (~sea).astype(np.float32)
    mean = nd.gaussian_filter(light * w, s) / np.maximum(nd.gaussian_filter(w, s), 1e-3)
    rise = nd.gaussian_filter(light, .9) - mean; rise = np.sign(rise) * np.maximum(np.abs(rise) - 2.5, 0)   # 平原上那一点点深浅是图片压缩留下的方格，不要放大它
    v = np.clip(240 + np.clip(rise * 1.8, -120, 14), 110, 252)   # 山影要深一些：疆域的颜色盖上去以后还看得见
    edge = nd.gaussian_filter(sea.astype(np.float32), .7)[..., None]
    water = np.array([168, 207, 238], np.float32) * edge
    return [(land * (1 - edge) + water).clip(0, 255).astype(np.uint8) for land in (np.stack([v, v * .985, v * .95], -1), np.array([244, 241, 234], np.float32))]


if __name__ == '__main__':
    for d in ('plain', 'flat'):
        os.makedirs(os.path.join(SRC, d), exist_ok=True)
    for path in glob.glob(os.path.join(SRC, '*.webp')):
        name = os.path.basename(path)
        if name in ('sea.webp', 'outer.webp'):   # 海的颜色图用不着；外围的一圈由 outer.py 做
            continue
        whole = name == 'china.webp'
        for d, im, q in zip(('plain', 'flat'), split(np.asarray(Image.open(path).convert('RGB')), *((14, 4000) if whole else (26, 9000))), (78, 60)):
            Image.fromarray(im).save(os.path.join(SRC, d, name), quality=q, method=5)
