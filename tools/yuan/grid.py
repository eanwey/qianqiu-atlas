# 元朝十二区的底稿：图框以内的省界是照对照图集描的（yu/w/G.npy），图框以外照维基共享《Yuan dynasty under Kublai Khan (zh)》（Fazoffic，CC BY-SA 4.0）补：
# 岭北、辽阳的北边，宣政院的西边，云南的西南角。那张图先由 yuan_warp.py 反投到底图上，这里的数是反投图上的像素，5 公里一格
import sys;sys.path[:0]=['../lib','D:/Projects/Qianqiu-Atlas/tools/map']
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from proj import inv
x0,y0,q=-4200,-3300,2.0;W,H=3425,2475;X,Y=np.meshgrid(x0+(np.arange(W)+.5)*q,y0+(np.arange(H)+.5)*q);lon,lat=inv(X,Y)
A=np.load('../yu/w/G.npy').astype(int);S0=np.load('../yu/w/sea.npy').astype(bool);qx,qy=int((-2650-x0)/q),int((-2300-y0)/q)
G=np.zeros((H,W),int);G[qy:qy+A.shape[0],qx:qx+A.shape[1]]=A
o=Image.open('D:/Projects/Qianqiu-Atlas/media/terrain/flat/outer.webp').convert('RGB');s=o.size[0]/11200
im=np.asarray(o.crop((int((x0+5600)*s),int((y0+3300)*s),int((x0+W*q+5600)*s),int((y0+H*q+3300)*s))).resize((W,H))).astype(int)
sea=nd.binary_opening(im[...,2]-im[...,0]>30,iterations=3);l,_=nd.label(sea);sea=(np.bincount(l.ravel())>5000)[l]&(l>0);sea[qy:qy+S0.shape[0],qx:qx+S0.shape[1]]=S0
def poly(t):
    P=[tuple(map(float,p.split(','))) for p in t.split()];m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon([((x*5-4600-x0)/q,(y*5-3300-y0)/q) for x,y in P],fill=1);return np.asarray(m)&~sea
LL='1124,278 1118,260 1125,235 1135,205 1134,170 1122,140 1114,110 1108,60 1110,35 1128,22'   # 岭北和辽阳之间
LS='672,293 700,300 725,305 755,308 785,328 830,342 870,355 905,361 950,362 970,355 985,340 1000,328 1025,323 1040,328 1065,318 1085,303 1110,298 1122,280 1124,278'
lb=poly('350,-20 320,45 410,150 470,180 485,200 483,218 500,230 570,253 640,268 668,285 '+LS+' '+LL+' 1125,-20')
ly=poly(LL+' 1140,38 1165,47 1200,51 1230,50 1270,38 1300,30 1335,26 1330,50 1370,75 1410,72 1421,95 1432,150 1428,200 1415,265 1395,310 1350,328 1310,340 1200,345 1143,281')
zs=poly('1124,278 1122,280 1110,298 1085,303 1065,318 1040,328 1025,323 1000,328 1000,400 1143,400 1143,281')
n=lat>46.3;G[n]=0;G[n&zs]=1;G[lb&((G==0)|n)]=2;G[ly&((G==0)|n)]=3
xz=poly('340,452 370,450 385,462 405,472 410,490 425,500 450,500 475,487 490,492 520,495 560,490 580,488 600,498 640,499 650,508 668,510 675,500 660,475 650,462 675,445 720,430 760,425 800,445 800,700 768,710 760,701 740,703 715,720 690,729 625,731 575,727 553,710 558,697 550,688 520,672 495,650 470,630 445,627 420,605 400,593 385,575 365,545 368,525 350,500 338,470')
w=lon<87.5;G[w&(G==12)]=0;G[xz&(G==0)]=12
yn=poly('800,690 768,710 740,720 720,750 700,775 688,795 690,808 705,813 740,812 745,830 745,860 757,880 760,905 775,918 800,919 845,905 840,890 818,875 825,860 855,853 857,838 880,845 960,800 960,690')
c=(lat<27.6)&(lon<103);G[c&(G==8)&~yn]=0;G[c&yn&(G==0)]=8
# 窄缝补给最近的一区；接缝处磨平
land=~sea;full=nd.binary_closing(G>0,iterations=25);hole=(nd.binary_fill_holes(G>0)|full)&land&(G==0)&(lat>21);ix=nd.distance_transform_edt(G==0,return_indices=True)[1];G=np.where(hole,G[ix[0],ix[1]],G)
old=np.zeros_like(G);old[qy:qy+A.shape[0],qx:qx+A.shape[1]]=A;near=nd.binary_dilation(G!=old,iterations=14)
B=np.zeros(G.shape,np.float32);Z=np.zeros(G.shape,int)
for v in range(13):
    z=nd.gaussian_filter((G==v).astype(np.float32),5);m=z>B;B[m]=z[m];Z[m]=v
G[near&land]=Z[near&land];G[sea]=0
for v in range(1,13):   # 去掉零碎的小块（岛除外）
    l,_=nd.label(G==v);c=np.bincount(l.ravel());c[0]=1e9;G[(c<60)[l]]=0
np.save('w/G.npy',G.astype(np.uint8));np.save('w/sea.npy',sea);print((np.bincount(G.ravel())*4/1e4).round())
C=np.array([[255,255,255],[200,80,70],[120,150,90],[90,130,190],[220,170,70],[150,110,180],[90,170,150],[210,130,60],[170,90,130],[110,160,210],[190,190,90],[140,120,100],[160,160,170]])
v=im*.4+C[G]*.6;v[G==0]=im[G==0];Image.fromarray(v.astype(np.uint8)).resize((1370,990)).save('w/g.jpg',quality=88)
