import sys;sys.path[:0]=['../lib','../../tools/map']
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from fit import P,xy,px,k,to,B
m=np.asarray(Image.open('m.jpg').convert('RGB'));H,W=m.shape[:2]
# 反向拟合：公里 → 像素，用 to() 的密点来拟
g=np.stack(np.meshgrid(np.linspace(60,1240,60),np.linspace(30,860,45)),-1).reshape(-1,2);w=to(g)
F=lambda q:np.stack([q[:,0]**a*q[:,1]**b for a in range(6) for b in range(6-a)],1);c=np.linalg.lstsq(F(w/3000),g,rcond=None)[0]
q=5.;X,Y=np.meshgrid(np.arange(-4600,2900,q),np.arange(-3300,1650,q));p=F(np.c_[X.ravel(),Y.ravel()]/3000)@c
o=Image.open('../../media/terrain/plain/outer.webp').convert('RGB');s=o.size[0]/11200
o=np.asarray(o.crop((int((-4600+5600)*s),0,int((2900+5600)*s),int(4950*s))).resize((X.shape[1],X.shape[0]))).astype(float)
v=np.stack([nd.map_coordinates(m[...,i].astype(float),[p[:,1],p[:,0]],order=1,cval=0).reshape(X.shape) for i in range(3)],-1)
ok=((p[:,0]>=0)&(p[:,0]<W)&(p[:,1]>=0)&(p[:,1]<H)).reshape(X.shape)
r=o.copy();r[ok]=o[ok]*.5+v[ok]*.5;Image.fromarray(r.astype(np.uint8)).save('w/warp.jpg',quality=90)
