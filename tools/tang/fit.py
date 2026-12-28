import sys;sys.path[:0]=['../lib','../../tools/map']
import numpy as np
from proj import fwd,inv
P='''北庭 524 306 89.19 44.09
西州 523 331 89.5 42.85
伊州 583 339 93.51 42.83
沙州 594 386 94.7 40.1
长安 793 509 108.94 34.3
云中 826 388 111.19 40.27
平壤 1024 385 125.75 39.02
洛 848 491 112.45 34.68
逻些 511 578 91.1 29.65
广州 880 712 113.26 23.13
扬州 960 529 119.4 32.4
交州 746 758 105.85 21.02
龟兹 430 336 82.96 41.72
焉耆 480 341 86.57 42.06
于阗 366 413 79.9 37.1
疏勒 326 353 75.98 39.45
益州 718 577 104.07 30.66
福州 968 652 119.3 26.08
登州 964 425 120.75 37.8
石城 492 399 88.17 39.02
播仙 456 402 85.53 38.14
凉州 706 441 102.64 37.93
营州 941 352 120.45 41.57
怛罗斯 285 260 71.4 42.9
昆州 698 682 102.7 25.0
姚州 675 671 101.2 25.5'''.split('\n')
P=[p.split() for p in P];L=np.array([[float(p[3]),float(p[4])] for p in P]);px=np.array([[float(p[1]),float(p[2])] for p in P])
xy=np.array([fwd(a,b) for a,b in L],float)/1000
B=lambda q:np.stack([np.ones(len(q)),q[:,0],q[:,1],q[:,0]**2,q[:,0]*q[:,1],q[:,1]**2],1)
k=np.ones(len(P),bool)
for _ in range(4):
    c=np.linalg.lstsq(B(px[k]/1000),xy[k],rcond=None)[0];r=np.hypot(*(B(px/1000)@c-xy).T)*1000;k=r<max(45,2.5*np.median(r))
to=lambda p:B(np.array(p,float)/1000)@c*1000      # 像素 → 本站公里
if __name__=='__main__':
    print('中位误差公里',np.median(r).round(1),[(P[i][0],r[i].round()) for i in range(len(P)) if r[i]>40])
    print('底图四角经纬',[tuple(np.round(inv(np.array([x]),np.array([y])),1).ravel()) for x,y in((-2650,-2300),(2650,-2300),(-2650,0),(2650,0),(-2650,1650))])
