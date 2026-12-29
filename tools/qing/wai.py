# 疆域图里面要单独换主人的各块（tools/map/qingwai.json）：界线照条约写的山川和对照图集标的年份描，都是大概
import sys,json;sys.path[:0]=['../lib','D:/Projects/Qianqiu-Atlas/tools/map']
import numpy as np
from scipy import ndimage as nd
from skimage import measure
from shapely.geometry import Polygon
from grid_poly import km,sm,mask,x0,y0,q
G=np.load('w/G.npy').astype(int);N=dict(蒙=23,疆=26,黑=21,吉=20,内=22,青=24,藏=25)
Z=[('内帕米尔',[26],'73.9,39.7 74.9,38.7 74.9,37.2 74.4,36.6 68,36 68,41'),
('内巴尔喀什',[26],'83.3,49.6 85.4,48.5 85.6,47.3 83.3,47.25 82.5,46.9 82.3,46.2 82.4,45.3 80.4,45.1 80.3,43.2 80.3,42.2 78.2,41.1 76.4,40.5 75.0,40.5 73.9,39.7 72.0,39.3 66,41 70,50 80,52'),
('内阿尔泰北',[23,26],'83.3,49.6 85.4,48.5 87.6,49.1 88.6,49.6 89.7,50.6 89.8,51.9 89,54 82,54'),
('内黑龙江北',[21,20],'121.3,53.35 123.4,53.55 125.5,53.0 126.6,51.8 127.2,50.9 127.85,50.35 127.85,49.8 129.0,49.45 130.4,48.9 131.0,47.75 132.5,47.75 134.7,48.4 136.2,49.4 137.4,50.6 139.0,52.0 140.3,52.9 141.2,53.2 141.0,57 118,57 118,53.3'),
('内乌苏里东',[20,21],'134.7,48.4 134.2,47.4 133.5,46.2 133.1,45.1 131.9,45.25 131.1,44.8 131.3,43.5 130.7,42.6 130.6,41.6 134,41.5 146,45 146,55 141.2,53.2 140.3,52.9 139.0,52.0 137.4,50.6 136.2,49.4'),
('内伊犁',[26],'80.2,44.5 81.5,44.3 83.0,44.0 84.6,43.5 84.4,42.9 82.0,42.4 80.2,42.2'),
('内东疆',[26],'97.6,40.4 97.4,44 95,45 91.6,45 90.4,43.8 87.9,43.4 87.6,42.6 88.6,41.8 91,41.2 94,40.2'),
('内南疆',[26],'87.6,42.6 86.0,42.9 84.4,42.9 82.0,42.4 80.2,42.2 78.2,41.0 75.0,40.6 72,39.5 74,35 90,34 96,40 94,40.2 91,41.2 88.6,41.8'),
('内北疆',[26],None),('内科布多',[23],'84,54 84,45 91,44.5 95.6,46.2 95.8,48.4 94.6,50.0 95.4,53.6'),('内喀尔喀',[23],None),('内青海',[24],None),('内西藏',[25],None),('内内蒙古',[22],None)]
done=np.zeros(G.shape,bool);out={}
for n,st,p in Z:
    m=np.isin(G,st)&~done
    if p:m&=mask(sm(km(p)))
    l,_=nd.label(m);c=np.bincount(l.ravel());c[0]=0;big=(c>250)[l]&m;done|=big;z=nd.gaussian_filter(np.pad(big,3).astype(np.float32),1.6);rs=[]
    for r in measure.find_contours(z,.5):
        g=Polygon(np.stack([x0+(r[:,1]-3+.5)*q,y0+(r[:,0]-3+.5)*q],1)).simplify(.9)
        if g.is_valid and g.area>300:a=np.round(np.array(g.exterior.coords)[:-1]*10).astype(int);rs.append(np.vstack([a[:1],np.diff(a,axis=0)]).ravel().tolist())
    out[n]=rs;print(n,int(big.sum()*4),len(rs),end='；')
json.dump(out,open('D:/Projects/Qianqiu-Atlas/tools/map/qingwai.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
d=json.load(open('qing.json',encoding='utf8'));open('D:/Projects/Qianqiu-Atlas/map/realm/qing.js','w',encoding='utf8',newline='\n').write('''// 清朝的疆域和二十六个大区，示意，约 1820 年。写法和 map/realm/donghan.js 一样，见那里的说明。
// 外界和藩部之间的界是本站用经纬度描的，参考一本现代图集的《清代疆域圖》（图集的版权属于原作者，见 NOTICE.txt）和条约写的山川；十八省、东三省里面的界不是照图描的，由 tools/map/split.py 照治所、边境的县和山川推出来（tools/qing/grid.py）。
// 删掉这个文件，页面会自动不显示这一时期的疆域。
const REALM_QING = '''+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n')
