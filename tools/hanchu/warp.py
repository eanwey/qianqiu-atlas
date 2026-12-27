import sys,json;sys.path[:0]=['../lib','../../tools/map']
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.measure import label
from scipy.interpolate import RBFInterpolator
from proj import fwd,inv
P=json.load(open('pts.json'));A=np.array([[*map(float,fwd(p[1],p[2])),p[3],p[4]] for p in P]);xy=A[:,:2]/1000;uv=A[:,2:]
B=lambda q:np.stack([np.ones(len(q)),q[:,0],q[:,1],q[:,0]**2,q[:,0]*q[:,1],q[:,1]**2],1)
k=np.ones(len(A),bool)
for _ in range(4):
    c=np.linalg.lstsq(B(xy[k]),uv[k],rcond=None)[0];r=np.hypot(*(B(xy)@c-uv).T);k=r<max(7,2.6*np.median(r))
print('误差像素',np.median(r).round(1),[(P[i][0],r[i].round(1)) for i in range(len(P)) if not k[i]])
rb=RBFInterpolator(xy[k],(uv-B(xy)@c)[k],smoothing=.002,kernel='thin_plate_spline')      # 余差再照城市的位置微调
x0,y0,W,H,q=-2650,-2300,2650,1975,2.0
X,Y=np.meshgrid(x0+(np.arange(W)+.5)*q,y0+(np.arange(H)+.5)*q);lon,lat=inv(X,Y)
m=(lon>98)&(lon<128)&(lat>22)&(lat<46);Q=np.c_[X[m],Y[m]]/1000;t=B(Q)@c
gx,gy=np.meshgrid(np.linspace(-.9,1.9,60),np.linspace(-1.9,1.2,60));gr=rb(np.c_[gx.ravel(),gy.ravel()]).reshape(60,60,2).clip(-9,9)
ii=(Q[:,1]+1.9)/3.1*59;jj=(Q[:,0]+.9)/2.8*59
for z in(0,1):t[:,z]+=nd.map_coordinates(gr[...,z],[ii,jj],order=1,mode='nearest')
L=np.load('w/L.npy');L[:400,:380]=np.where(L[:400,:380]>0,np.where((np.mgrid[:400,:380][1]<100)|(np.mgrid[:400,:380][0]<220)&(np.mgrid[:400,:380][1]<200),0,L[:400,:380]),0)
u=t.round().astype(int);ok=(u[:,0]>=0)&(u[:,1]>=0)&(u[:,0]<L.shape[1])&(u[:,1]<L.shape[0]);G=np.zeros((H,W),int);v=np.zeros(len(u),int);v[ok]=L[u[ok,1],u[ok,0]];G[m]=v
# 去掉河流留下的细条
b=nd.binary_opening(G>0,iterations=5);lb=label(b,connectivity=1);n=np.bincount(lb.ravel());n[0]=0;G[lb!=n.argmax()]=0;
sea=np.load('../yu/w/sea.npy').astype(bool);land=~sea;G[sea]=0
ds=nd.distance_transform_edt(land)*q;dl,ix=nd.distance_transform_edt(G==0,return_indices=True)
f=(G==0)&land&(ds<90)&(dl*q<75)&(lon>118)&(lat>29.3)&(lon<125)&~((lat>38.4)&(lon<121.0)&(lat<39.0)&(lon>117.9)&False);G=np.where(f,G[ix[0],ix[1]],G)
nm=json.load(open('w/names.json',encoding='utf8'));K=len(nm)
# 界外：南越、闽越、朝鲜，用西汉那张图上的范围（公元前 111 到前 108 年归汉的地方）
import re
from shapely.geometry import Polygon
from shapely import contains_xy,make_valid
T=open('../../map/realm/gains.js',encoding='utf8').read();GA=json.loads(re.search(r'const GAINS = (\{.*\});',T,re.S)[1])['xihan']
for i,w in enumerate(('南越','闽越','朝鲜'),1):
    g=None
    for x in GA:
        if x['who']==w:
            for r_ in x['rings']:
                p=make_valid(Polygon(np.cumsum(np.array(r_).reshape(-1,2),0)/10));g=p if g is None else g.symmetric_difference(p)
    z=contains_xy(g,X,Y);G[z&(G==0)&land]=K+i
for s in range(1,K+4):
    lb=label(G==s,connectivity=1);n=np.bincount(lb.ravel());n[0]=0
    if len(n)>1:G[(lb>0)&(n[lb]<120)&(lb!=n.argmax())]=0
h=label(G==0,connectivity=1);n=np.bincount(h.ravel());hole=(h>0)&(n[h]<5000)&land;ix=nd.distance_transform_edt(G==0,return_distances=False,return_indices=True);G=np.where(hole,G[ix[0],ix[1]],G)
S=np.zeros(G.shape,np.float32);R=np.zeros(G.shape,int)
for s in range(0,K+4):
    z=nd.gaussian_filter((G==s).astype(np.float32),2.2);w=z>S;S[w]=z[w];R[w]=s
R[sea]=0;np.save('w/G.npy',R.astype(np.uint8));np.save('w/sea.npy',sea)
import colorsys
im=np.asarray(Image.open('../../media/terrain/china.webp').convert('RGB').resize((W,H))).astype(int);rg=np.random.RandomState(4);col=np.vstack([[255,255,255],rg.randint(60,240,(K+3,3))]);Image.fromarray((im*.45+col[R]*.55).astype(np.uint8)).crop((750,250,2250,1650)).save('w/warp.jpg');print((R>0).sum())
