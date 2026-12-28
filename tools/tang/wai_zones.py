# 唐朝疆域图以外的各块（tools/map/tangwai.json）：照维基共享《唐朝疆域（简）》描，投到本站底图，扣掉 640 年那张图已有的疆域和海
import sys,json,re;sys.path[:0]=['../lib','../../tools/map']
import numpy as np
from scipy import ndimage as nd
from skimage import measure
from PIL import Image,ImageDraw
from shapely.geometry import Polygon
from shapely import contains_xy,make_valid
from proj import inv
O=(-4600,-3300)   # 描的是反投到外围底图上的那张（warp.py 出的 warp.jpg），5 公里一像素
C=lambda s:[tuple(map(float,p.split(','))) for p in s.split()]
葱='393,203 360,247 334,285 334,310 340,335 341,368'
漠界='580,202 600,225 625,243 640,262 675,287 700,300 750,325'
碛='1145,282 1120,290 1090,305 1060,322 1030,322 1020,335 1025,355 1000,375 960,382 925,385 890,385 870,385'
岭='341,368 395,360 420,350 470,352 520,340 560,333 600,325'
藏北='664,451 668,465 682,475 677,485 682,495 662,502 640,500 625,487 600,490 580,490 553,500 540,490 515,485 505,495 490,487 480,500 457,500'
谷南='682,495 700,492 755,505 780,510 805,530 830,540 845,550 847,575 855,600 865,610 872,620'
丽北='1228,308 1250,300 1256,325 1265,343 1280,350 1300,349 1313,340 1325,320 1342,316'
鸭='1222,345 1237,355 1247,375 1249,392 1262,396'
R_=lambda s:' '.join(s.split()[::-1])
Z={
'外葱岭西':C(葱+' 350,382 352,405 350,450 320,470 300,480 285,495 270,500 240,495 200,490 160,482 140,468 138,455 150,440 180,410 205,388 222,360 230,330 229,290 218,250 212,210 217,180 230,155 250,140 275,137 300,148 320,165 350,187'),
'外天山北':C('393,203 420,214 450,226 470,217 490,222 510,230 530,234 548,218 '+漠界+' 690,350 '+R_(岭)+' '+R_(葱)),
'外天山南':C(岭+' 680,330 760,400 780,440 750,437 700,444 '+藏北+' 453,470 430,455 410,430 390,420 378,420 365,440 350,450 352,405 350,382'),
'外漠北':C('580,202 600,188 612,165 625,150 650,146 675,132 700,118 705,90 712,70 750,45 790,41 810,37 850,42 900,52 940,65 975,83 1000,89 1030,78 1055,77 1085,85 1110,91 1118,110 1126,130 1117,150 1112,165 1103,180 1097,200 1082,220 1078,245 1090,260 1110,272 1135,281 '+碛+' 850,378 800,377 775,370 765,345 '+R_(漠界)),
'外漠南':C(碛+' 850,378 800,377 780,372 790,400 840,440 890,455 930,465 1000,470 1060,440 1092,410 1085,393 1095,385 1100,352 1120,350 1140,348 1165,345 1187,338 1185,335 1183,302 1190,297 1180,283 1160,272 1145,272'),
'外松漠':C('1095,385 1100,352 1120,350 1140,348 1165,345 1187,338 1185,335 1183,302 1190,297 1203,290 1210,310 1228,308 1232,318 1220,338 1222,345 1225,357 1212,365 1210,385 1205,395 1170,410 1130,400 1092,410 1085,393'),
'外辽东':C('1225,357 '+鸭+' 1262,412 1255,415 1200,445 1190,440 1195,425 1205,395 1210,385 1212,365'),
'外平壤':C('1262,396 1275,405 1290,407 1292,411 1268,421 1255,428 1250,418 1262,412'),
'外鸭绿':C(丽北+' 1350,330 1335,370 1300,405 1290,407 1275,405 '+R_(鸭)+' 1220,338 1232,318'),
'外浿南':C('1255,428 1268,421 1292,411 1293,440 1270,455 1245,448'),
'外渤海':C(R_(丽北)+' 1223,295 1250,280 1280,268 1283,250 1297,238 1297,222 1292,216 1305,221 1330,220 1350,206 1370,215 1385,220 1405,212 1425,200 1440,205 1440,240 1410,290 1385,325 1350,325'),
'外百济':C('1283,460 1303,462 1318,466 1325,480 1323,500 1310,522 1288,522 1283,480'),
'外新罗':C('1290,407 1310,410 1340,435 1352,455 1360,480 1355,503 1323,508 1323,500 1325,480 1318,466 1303,462 1285,460 1285,448 1293,440 1292,411'),
'外吐谷浑':C('664,451 700,444 750,438 780,449 800,453 820,465 838,475 838,485 850,500 865,530 877,530 880,550 873,562 888,570 892,590 883,605 872,620 '+R_(谷南)+' 677,485 682,475 668,465'),
'外吐蕃':C(谷南+' 880,630 880,690 852,710 838,715 845,735 830,745 810,738 792,742 785,720 770,703 750,690 740,690 710,705 690,722 670,715 620,718 590,700 560,685 530,660 500,642 480,635 482,605 460,575 432,555 435,545 455,530 '+R_(藏北[藏北.index('682,495'):])),
}
to=lambda p:np.array(p)*5+np.array(O)
x0,y0,q=-4200,-3200,2.0;W,H=3425,2050;X,Y=np.meshgrid(x0+(np.arange(W)+.5)*q,y0+(np.arange(H)+.5)*q)
o=Image.open('../../media/terrain/flat/outer.webp').convert('RGB');s_=o.size[0]/11200
im=np.asarray(o.crop((int((x0+5600)*s_),int((y0+3300)*s_),int((x0+W*q+5600)*s_),int((y0+H*q+3300)*s_))).resize((W,H))).astype(int)
# 水面：底图范围里用海岸线，外面看外围底图的蓝色（咸海）
sea=nd.binary_opening(im[...,2]-im[...,0]>30,iterations=3);l,n=nd.label(sea);sea=(np.bincount(l.ravel())>5000)[l]&(l>0)
S0=np.load('../yu/w/sea.npy').astype(bool);print(S0.shape);qx=int((-2650-x0)/q);qy=int((-2300-y0)/q);h_=min(H-qy,S0.shape[0]);w_=min(W-qx,S0.shape[1]);sea[qy:qy+h_,qx:qx+w_]=S0[:h_,:w_]
# 底图上的湖和里海一类不算海；已有的疆域扣掉
t=open('../../map/realm/tang.js',encoding='utf8').read();R=json.JSONDecoder().raw_decode(t,re.search(r'^const \w+ = ',t,re.M).end())[0]['640']
L=[np.cumsum(np.array(d).reshape(-1,2),0)/10 for _,d in R['edges']];own=np.zeros((H,W),bool)
for s in R['states']:
    for r in s['rings']:own^=contains_xy(make_valid(Polygon(np.vstack([L[i] if i>=0 else L[~i][::-1] for i in r]))),X,Y)
own=nd.binary_closing(own,iterations=2)
G=np.zeros((H,W),int);names=list(Z)
for k,n in enumerate(names,1):
    P=to(Z[n]);m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon([((x-x0)/q,(y-y0)/q) for x,y in P],fill=1);m=np.asarray(m);G[m&(G==0)]=k
free=~own&~sea
# 和唐朝疆域之间、海边的窄缝，补给最近的一块
d,ix=nd.distance_transform_edt(G==0,return_indices=True);land=nd.distance_transform_edt(~sea)*q;near=G[ix[0],ix[1]];gap=(G==0)&free&(d*q<60)&((nd.distance_transform_edt(~own)*q<60)|(land<40));G=np.where(gap,near,G);G[~free]=0
S=np.zeros(G.shape,np.float32);Q=np.zeros(G.shape,int)
for k in range(len(names)+1):
    z=nd.gaussian_filter((G==k).astype(np.float32),5);w=z>S;S[w]=z[w];Q[w]=k
Q[~free]=0;out={}
def dp(p,t):
    if len(p)<3:return p
    a_,b_=p[0],p[-1];w=b_-a_;n=np.hypot(*w);z=p[1:-1]-a_;D=np.abs(w[0]*z[:,1]-w[1]*z[:,0])/n if n>1e-6 else np.hypot(z[:,0],z[:,1]);m=int(D.argmax())
    return np.vstack([dp(p[:m+2],t)[:-1],dp(p[m+1:],t)]) if D[m]>t else np.array([a_,b_])
for k,n in enumerate(names,1):
    m=Q==k;l=measure.label(m,connectivity=1);c=np.bincount(l.ravel());c[0]=0;m=(l>0)&(c[l]>2500);rs=[]
    for z in measure.find_contours(np.pad(m,1).astype(float),.5):
        p=np.c_[(z[:,1]-.5)*q+x0,(z[:,0]-.5)*q+y0];p=np.vstack([p[:1],nd.gaussian_filter1d(p[:-1],1.5,axis=0,mode='wrap')[1:],p[:1]]);p=dp(p,1.2)
        if len(p)>4:e=np.round(p*10).astype(int);rs.append(np.vstack([e[:1],np.diff(e,axis=0)])[:-1].ravel().tolist())
    out[n]=rs;print(n,int(m.sum()*4/1e4),'万平方公里',len(rs))
json.dump(out,open('../../tools/map/tangwai.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
rg=np.random.RandomState(3);col=np.vstack([[255,255,255],rg.randint(60,235,(len(names),3))]);v=im*.5+col[Q]*.5;v[own]=im[own]*.5+np.array([216,162,60])*.5;Image.fromarray(v.astype(np.uint8)).resize((1712,1025)).save('w/z.jpg')
