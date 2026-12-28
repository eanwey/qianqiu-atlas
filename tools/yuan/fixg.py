# 照《元史·地理志》改省界：点落错省的地方附近，改用 tools/map/split.py 照治所和山川推出来的分界，别处仍照图集
import sys,json;sys.path[:0]=['../lib','D:/Projects/Qianqiu-Atlas/tools/map']
import numpy as np,subprocess
from scipy import ndimage as nd
from PIL import Image,ImageDraw
from shapely.geometry import Point,box
from proj import fwd
from split import split
G=np.load('w/G0.npy').astype(int);G0=G.copy();sea=np.load('w/sea.npy');x0,y0,q=-4200,-3300,2.0;H,W=G.shape
R=json.loads(subprocess.run(['node','-e',"console.log(JSON.stringify(new Function(require('fs').readFileSync('D:/Projects/Qianqiu-Atlas/data/periods/yuanzhou.js','utf8')+';return YUAN_ZHOU')().rows))"],capture_output=True,text=True,encoding='utf8').stdout)
M=dict(zs=1,lb=2,ly=3,hn=4,sx=5,sc=6,gs=7,yn=8,jz=9,jx=10,hg=11);T=[]
for r in R:
    if r[13] and r[2] not in('兀剌海路','宁昌路'):
        x,y=map(float,np.ravel(fwd(r[13][3],r[13][4])));T.append((x,y,M[r[1]],r[2]))
# 路下面的州，也用来定江北、江南：滁州、真州、泰州、通州属扬州路，和州、无为州属庐州路，丹阳属镇江路，都见《元史·地理志》
X=[(118.32,32.30,4,'滁州'),(118.37,31.72,4,'和州'),(117.91,31.30,4,'无为州'),(119.18,32.27,4,'真州'),(119.92,32.46,4,'泰州'),(120.89,32.0,4,'通州'),(119.57,32.0,9,'丹阳'),(118.38,31.33,9,'芜湖')]
XT=[(*map(float,np.ravel(fwd(a,b))),v,n) for a,b,v,n in X]
land=box(-1300,-900,1650,1750);cells=split(land,[(Point(x,y),f'{v}:{n}') for x,y,v,n in T+XT if land.contains(Point(x,y))],'..')
L=np.zeros(G.shape,int)
for k,c in cells.items():
    m=Image.new('1',(W,H));d=ImageDraw.Draw(m)
    for p in getattr(c,'geoms',[c]):
        if p.geom_type=='Polygon':d.polygon([((x-x0)/q,(y-y0)/q) for x,y in p.exterior.coords],fill=1)
    L[np.asarray(m)]=int(k.split(':')[0])
yy,xx=np.indices(G.shape);zone=np.zeros(G.shape,bool)
for x,y,v,n in T+XT:
    i,j=int((y-y0)/q),int((x-x0)/q)
    if G0[i,j]!=v or n in('通州','滁州','和州','无为州','芜湖'):
        s=slice(i-90,i+90),slice(j-90,j+90);z=np.hypot(yy[s]-i,xx[s]-j);d=z[G0[s]==v].min();zone[s]|=z<d+22;print(n,round(d*2),'km')
hit=zone&(G0>0)&(G0!=12)&(L>0)|zone&(L==5)&(G0==12);G[hit]=L[hit]
near=nd.binary_dilation(zone,iterations=6);bb=np.zeros(G.shape,np.float32);Z=np.zeros(G.shape,int)
for v in range(13):
    z=nd.gaussian_filter((G==v).astype(np.float32),2.5);m=z>bb;bb[m]=z[m];Z[m]=v
G[near&~sea]=Z[near&~sea];G[sea]=0
for v in range(1,13):
    l,_=nd.label(G==v);c=np.bincount(l.ravel());c[0]=1e9;bad=(c<400)[l]&near
    if bad.any():ix=nd.distance_transform_edt((bad|(G==0)),return_indices=True)[1];G[bad]=G[ix[0],ix[1]][bad]
for x,y,v,n in T+XT:
    i,j=int((y-y0)/q),int((x-x0)/q)
    if G[i,j]!=v:
        s_=slice(i-15,i+15),slice(j-15,j+15);z=np.hypot(yy[s_]-i,xx[s_]-j);d=z[G[s_]==v].min();print('还差',n,d*2);G[s_][(z<max(5,d*.75))&(G[s_]>0)]=v
np.save('w/G.npy',G.astype(np.uint8))
C=np.array([[255,255,255],[200,80,70],[120,150,90],[90,130,190],[220,170,70],[150,110,180],[90,170,150],[210,130,60],[170,90,130],[110,160,210],[190,190,90],[140,120,100],[160,160,170]],np.uint8);im=Image.fromarray(C[G]);d=ImageDraw.Draw(im)
for x,y,v,n in T:a,b=(x-x0)/q,(y-y0)/q;d.ellipse([a-3,b-3,a+3,b+3],fill=(0,0,0))
im.crop((1600,1000,2950,2150)).save('w/g2.png')
