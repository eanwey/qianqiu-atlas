# 把维基共享的《北宋疆域图（简）》《南宋疆域图（简）》（玖巧仔，CC BY 3.0）反投到外围底图上：python warp.py liao|jin
import sys;sys.path[:0]=['../lib','../../tools/map']
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from proj import fwd
C={'jin':'''1073 180 126.97 45.48
923 332 116.36 39.88
889 455 114.35 34.8
1018 544 120.17 30.25
749 378 106.23 38.47
547 326 94.8 40.14
239 202 75.25 42.74
81 224 66.96 39.67
623 668 100.2 25.7
1032 286 123.18 41.27
961 287 119.1 41.6
901 722 113.26 23.13
1004 372 120.75 37.8
864 559 112.2 30.35
1019 640 119.3 26.08
741 780 105.84 21.03
474 252 89.53 42.85
535 262 93.5 42.83
1161 167 132.4 45.0''','liao':'''767 471 114.35 34.8
793 349 116.36 39.88
831 251 119.4 43.96
919 220 125.18 44.43
902 301 123.18 41.27
831 301 119.1 41.6
619 393 106.23 38.47
417 342 94.8 40.14
902 567 120.17 30.25
771 737 113.26 23.13
495 684 100.2 25.7
734 574 112.2 30.35
889 656 119.3 26.08
611 795 105.84 21.03
572 579 104.07 30.66
251 368 85.53 38.14
584 177 104.73 47.87
1031 181 132.4 45.0'''}[sys.argv[1]]
P=np.array([[float(v) for v in l.split()] for l in C.split('\n')]);px=P[:,:2];km=np.array([np.ravel(fwd(a,b)) for a,b in P[:,2:]],float)
B=lambda q:np.stack([np.ones(len(q)),q[:,0],q[:,1],q[:,0]**2,q[:,0]*q[:,1],q[:,1]**2],1)
k=np.ones(len(P),bool)
for _ in range(4):c=np.linalg.lstsq(B(km[k]/3000),px[k],rcond=None)[0];r=np.hypot(*(B(km/3000)@c-px).T);k=r<max(6,2.5*np.median(r))
print('误差（像素）',np.round(r,1),'每像素约',round(float(np.hypot(*(km[0]-km[1]))/np.hypot(*(px[0]-px[1]))),2),'公里')
m=np.asarray(Image.open(sys.argv[1]+'.jpg').convert('RGB'));q=5.;X,Y=np.meshgrid(np.arange(-4600,3100,q),np.arange(-3300,1650,q));p=B(np.c_[X.ravel(),Y.ravel()]/3000)@c
o=Image.open('../../media/terrain/plain/outer.webp').convert('RGB');s=o.size[0]/11200
o=np.asarray(o.crop((int(1000*s),0,int(8700*s),int(4950*s))).resize((X.shape[1],X.shape[0]))).astype(float)
v=np.stack([nd.map_coordinates(m[...,i].astype(float),[p[:,1],p[:,0]],order=1,cval=0).reshape(X.shape) for i in range(3)],-1)
im=Image.fromarray((o*.42+v*.58).astype(np.uint8));im.save(f'w/{sys.argv[1]}.jpg',quality=92)
for n,b in {'liao':[(560,0,1130,420),(1000,0,1530,420)],'jin':[(1000,0,1530,420)]}[sys.argv[1]] and enumerate({'liao':[(560,0,1130,420),(1000,0,1530,420)],'jin':[(1000,0,1530,420)]}[sys.argv[1]]):
    z=1500/(b[2]-b[0]);t=im.crop(b).resize((1500,int((b[3]-b[1])*z)),Image.LANCZOS);d=ImageDraw.Draw(t)
    for x in range(-(-b[0]//50)*50,b[2],50):d.line([((x-b[0])*z,0),((x-b[0])*z,t.size[1])],fill=(255,0,0));d.text(((x-b[0])*z+2,2),str(x),fill=(200,0,0),font_size=18)
    for y in range(-(-b[1]//50)*50,b[3],50):d.line([(0,(y-b[1])*z),(1500,(y-b[1])*z)],fill=(0,0,255));d.text((2,(y-b[1])*z+2),str(y),fill=(0,0,200),font_size=18)
    t.save(f'w/{sys.argv[1]}{n}.jpg',quality=88)
