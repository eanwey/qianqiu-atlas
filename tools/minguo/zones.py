# 各块的轮廓（tools/map/minguowai.json）和疆域图（map/realm/minguo.js）。先跑 grid.py、vec.py
import sys,json;sys.path[:0]=['../qing','D:/Projects/Qianqiu-Atlas/tools/map']
import numpy as np
from scipy import ndimage as nd
from skimage import measure
from shapely.geometry import Polygon
from grid_poly import x0,y0,q
Z=np.load('w/zones.npz');out={}
for n in Z.files:
    m=Z[n];l,_=nd.label(m);c=np.bincount(l.ravel());c[0]=0;big=(c>250)[l]&m;z=nd.gaussian_filter(np.pad(big,3).astype(np.float32),1.6);rs=[]
    for r in measure.find_contours(z,.5):
        g=Polygon(np.stack([x0+(r[:,1]-3+.5)*q,y0+(r[:,0]-3+.5)*q],1)).simplify(.9)
        if g.is_valid and g.area>300:a=np.round(np.array(g.exterior.coords)[:-1]*10).astype(int);rs.append(np.vstack([a[:1],np.diff(a,axis=0)]).ravel().tolist())
    out[n]=rs
R='D:/Projects/Qianqiu-Atlas/'
json.dump(out,open(R+'tools/map/minguowai.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
d=json.load(open('minguo.json',encoding='utf8'))
for s in d['states']:s['name']={'蒙古':'蒙古地方','西藏':'西藏地方'}.get(s['name'],s['name'])
open(R+'map/realm/minguo.js','w',encoding='utf8',newline='\n').write('''// 民国的疆域和三十一个省区，示意，约 1936 年。写法和 map/realm/donghan.js 一样，见那里的说明。
// 外界和各省的界从本站清朝的图改出来（tools/minguo/grid.py）：去掉清末已经割让的地方；热河、察哈尔、绥远、宁夏、青海、西康是把清代的府厅和蒙旗重新归省推出来的，不是照图描的，都是大概。
// 删掉这个文件，页面会自动不显示这一时期的疆域。
const REALM_MINGUO = '''+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n')
print({k:len(v) for k,v in out.items()})
