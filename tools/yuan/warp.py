# 把维基共享的《北宋疆域图（简）》《南宋疆域图（简）》（玖巧仔，CC BY 3.0）反投到外围底图上：python warp.py liao|jin
import sys;sys.path[:0]=['../lib','D:/Projects/Qianqiu-Atlas/tools/map']
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from proj import fwd
C={'yuan':'''447 282 89.2 44.1
444 303 89.53 42.85
501 311 93.5 42.83
772 371 116.39 39.93
863 416 122.7 37.4
849 384 121.1 38.8
853 515 121.9 31.4
848 632 121.55 25.25
840 682 120.85 21.95
687 720 110.2 20.0
684 751 109.55 18.2
928 463 126.5 34.35
975 322 130.7 42.4
1138 240 142.05 45.95
1124 160 141.0 52.0
978 520 130.7 31.05
848 750 120.6 18.5
385 690 90.5 22.4
1045 105 135.3 54.7
235 900 77.5 8.1'''}[sys.argv[1]]
P=np.array([[float(v) for v in l.split()] for l in C.split('\n')]);px=P[:,:2];km=np.array([np.ravel(fwd(a,b)) for a,b in P[:,2:]],float)
B=lambda q:np.stack([np.ones(len(q)),q[:,0],q[:,1],q[:,0]**2,q[:,0]*q[:,1],q[:,1]**2],1)
k=np.ones(len(P),bool)
for _ in range(4):c=np.linalg.lstsq(B(km[k]/3000),px[k],rcond=None)[0];r=np.hypot(*(B(km/3000)@c-px).T);k=r<max(6,2.5*np.median(r))
print('误差（像素）',np.round(r,1),'每像素约',round(float(np.hypot(*(km[0]-km[1]))/np.hypot(*(px[0]-px[1]))),2),'公里')
m=np.asarray(Image.open(sys.argv[1]+'.jpg').convert('RGB'));q=5.;X,Y=np.meshgrid(np.arange(-4600,3100,q),np.arange(-3300,1650,q));p=B(np.c_[X.ravel(),Y.ravel()]/3000)@c
o=Image.open('D:/Projects/Qianqiu-Atlas/media/terrain/plain/outer.webp').convert('RGB');s=o.size[0]/11200
o=np.asarray(o.crop((int(1000*s),0,int(8700*s),int(4950*s))).resize((X.shape[1],X.shape[0]))).astype(float)
v=np.stack([nd.map_coordinates(m[...,i].astype(float),[p[:,1],p[:,0]],order=1,cval=0).reshape(X.shape) for i in range(3)],-1)
im=Image.fromarray((o*.42+v*.58).astype(np.uint8));im.save(f'w/{sys.argv[1]}.jpg',quality=92)
for n,b in enumerate([(450,0,1000,460),(980,0,1530,460),(450,330,1000,800),(100,250,650,710)]):
    z=1500/(b[2]-b[0]);t=im.crop(b).resize((1500,int((b[3]-b[1])*z)),Image.LANCZOS);d=ImageDraw.Draw(t)
    for x in range(-(-b[0]//50)*50,b[2],50):d.line([((x-b[0])*z,0),((x-b[0])*z,t.size[1])],fill=(255,0,0));d.text(((x-b[0])*z+2,2),str(x),fill=(200,0,0),font_size=18)
    for y in range(-(-b[1]//50)*50,b[3],50):d.line([(0,(y-b[1])*z),(1500,(y-b[1])*z)],fill=(0,0,255));d.text((2,(y-b[1])*z+2),str(y),fill=(0,0,200),font_size=18)
    t.save(f'w/{sys.argv[1]}{n}.jpg',quality=88)
