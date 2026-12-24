"""底图生成脚本。index.html 不需要它们，只有换地形范围或加新的州时才用。

工作目录 S 要放在项目外面（下载约 250 MB，用完可删），里面有 dem、geo、hydro、w 四个空文件夹：
  geo/   Natural Earth 1:10m 的 ne_10m_{lakes,geography_regions_polys,populated_places_simple,rivers_lake_centerlines}.json，
         以及 Overpass 导出的云南、四川湖泊 osmlakes.json
  hydro/ HydroRIVERS_v10_as_shp.zip，存成 r.zip
顺序：
  python dem.py S/dem
  python relief.py S china 6 -2650 2650 -2300 1650 2 9 80
  python relief.py S yizhou 8 -900 880 -690 1120 0.5 3 74    （生成的 webp 在 S/w，放进 terrain/）
  python rivers.py S
  node mountains.cjs S
  python basemap.py S ../basemap.js
投影必须和 index.html 里的 project() 一致。
"""
import numpy as np
R = 6371.0; d = np.pi / 180
n = (np.sin(25 * d) + np.sin(47 * d)) / 2
C = np.cos(25 * d) ** 2 + 2 * n * np.sin(25 * d)
r0 = R * np.sqrt(C - 2 * n * np.sin(30 * d)) / n
def fwd(lon, lat):
    r = R * np.sqrt(C - 2 * n * np.sin(np.asarray(lat) * d)) / n; a = n * (np.asarray(lon) - 105) * d
    return r * np.sin(a), r * np.cos(a) - r0
def inv(x, y):
    q = r0 + y; r = np.hypot(x, q); a = np.arctan2(x, q)
    return a / n / d + 105, np.arcsin((C - (r * n / R) ** 2) / (2 * n)) / d
