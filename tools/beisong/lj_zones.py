# 辽、金疆域图以外的各块（tools/map/beisongwai.json、nansongwai.json）：照维基共享《北宋疆域图（简）》《南宋疆域图（简）》描，扣掉本站疆域图已有的地方和海。
# 做法同 tools/tang/wai_zones.py，描的是 lj_warp.py 反投出来的图，5 公里一像素：python lj_zones.py beisong|nansong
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
E=sys.argv[1]
辽里='1000,410 1040,410 1100,390 1200,400 1330,330'
Z={'beisong':{
'外辽北':C('581,212 585,205 600,190 601,180 597,155 601,135 615,120 635,110 655,108 672,115 683,130 693,150 705,168 720,180 740,187 755,186 775,171 800,170 825,172 850,179 880,181 910,179 940,178 970,167 1000,160 1040,148 1080,137 1100,122 1120,110 1130,109 1155,111 1185,107 1200,109 1190,150 1180,190 1165,230 1190,300 1100,390 1060,440 1000,445 975,420 990,398 982,390 975,375 940,385 905,392 885,388 865,372 850,362 800,357 785,352 773,365 765,385 750,395 745,385 745,352 732,330 733,312 715,302 690,285 665,263 645,252 620,248 600,232'),
'外辽东北':C('1200,109 1205,109 1225,127 1250,137 1275,149 1285,145 1298,152 1303,175 1315,185 1330,180 1350,167 1363,160 1378,166 1390,182 1398,205 1401,235 1399,250 1412,262 1395,310 1350,330 1325,340 1305,395 1290,408 1250,395 1220,370 1190,300 1165,230 1180,190 1190,150'),
},'nansong':{
'外金北':C('1000,402 1040,393 1080,383 1093,365 1100,350 1115,325 1122,312 1143,298 1145,280 1152,250 1160,225 1172,205 1190,188 1215,178 1240,168 1260,155 1290,138 1325,122 1340,112 1375,98 1405,92 1418,90 1424,150 1435,200 1425,260 1395,310 1350,330 1325,340 1305,395 1290,408 1250,395 1220,370 1150,380 1060,405'),
'外蒙古':C('581,212 585,205 600,190 601,180 597,155 601,135 615,120 635,110 655,108 672,115 683,130 693,150 705,168 720,180 740,187 755,186 775,171 800,170 825,172 850,179 880,181 910,179 940,178 970,167 1000,160 1040,148 1080,137 1100,122 1120,110 1155,111 1185,150 1190,188 1172,205 1160,225 1152,250 1145,280 1143,298 1122,312 1115,325 1100,350 1093,365 1080,383 1060,440 1000,445 975,420 990,398 982,390 975,375 940,385 905,392 885,388 865,372 850,362 800,357 785,352 773,365 765,385 750,395 745,385 745,352 732,330 733,312 715,302 690,285 665,263 645,252 620,248 600,232'),
}}[E]
to=lambda p:np.array(p)*5+np.array(O)
x0,y0,q=-4200,-3200,2.0;W,H=3425,2050;X,Y=np.meshgrid(x0+(np.arange(W)+.5)*q,y0+(np.arange(H)+.5)*q)
o=Image.open('../../media/terrain/flat/outer.webp').convert('RGB');s_=o.size[0]/11200
im=np.asarray(o.crop((int((x0+5600)*s_),int((y0+3300)*s_),int((x0+W*q+5600)*s_),int((y0+H*q+3300)*s_))).resize((W,H))).astype(int)
# 水面：底图范围里用海岸线，外面看外围底图的蓝色（咸海）
sea=nd.binary_opening(im[...,2]-im[...,0]>30,iterations=3);l,n=nd.label(sea);sea=(np.bincount(l.ravel())>5000)[l]&(l>0)
S0=np.load('../yu/w/sea.npy').astype(bool);print(S0.shape);qx=int((-2650-x0)/q);qy=int((-2300-y0)/q);h_=min(H-qy,S0.shape[0]);w_=min(W-qx,S0.shape[1]);sea[qy:qy+h_,qx:qx+w_]=S0[:h_,:w_]
# 底图上的湖和里海一类不算海；已有的疆域扣掉
t=open('../../map/realm/'+E+'.js',encoding='utf8').read();R=json.JSONDecoder().raw_decode(t,re.search(r'^const \w+ = ',t,re.M).end())[0]
L=[np.cumsum(np.array(d).reshape(-1,2),0)/10 for _,d in R['edges']];own=np.zeros((H,W),bool)
for s in R['states']:
    for r in s['rings']:own^=contains_xy(make_valid(Polygon(np.vstack([L[i] if i>=0 else L[~i][::-1] for i in r]))),X,Y)
own=nd.binary_closing(own,iterations=2)
G=np.zeros((H,W),int);names=list(Z)
for k,n in enumerate(names,1):
    P=to(Z[n]);m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon([((x-x0)/q,(y-y0)/q) for x,y in P],fill=1);m=np.asarray(m);G[m&(G==0)]=k
free=~own&~sea
# 和唐朝疆域之间、海边的窄缝，补给最近的一块
d,ix=nd.distance_transform_edt(G==0,return_indices=True);land=nd.distance_transform_edt(~sea)*q;near=G[ix[0],ix[1]];gap=(G==0)&free&(d*q<90)&((nd.distance_transform_edt(~own)*q<90)|(land<40));G=np.where(gap,near,G);
# 四面被围住的空白补给最近的一块；金以西零碎的几条归蒙古
if '外金北' in names:
    k=names.index('外金北')+1;l,_=nd.label((G==k)&free);c=np.bincount(l.ravel());c[0]=0;G[(G==k)&free&(l!=c.argmax())&(X<1000)]=names.index('外蒙古')+1
full=nd.binary_closing(own|((G>0)&free),iterations=12);hole=nd.binary_fill_holes(full)&free&(G==0)&(Y<-900);ix=nd.distance_transform_edt(G==0,return_indices=True)[1];G=np.where(hole,G[ix[0],ix[1]],G);G[~free]=0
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
json.dump(out,open('../../tools/map/'+E+'wai.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
rg=np.random.RandomState(3);col=np.vstack([[255,255,255],rg.randint(60,235,(len(names),3))]);v=im*.5+col[Q]*.5;v[own]=im[own]*.5+np.array([216,162,60])*.5;Image.fromarray(v.astype(np.uint8)).resize((1712,1025)).save('w/z'+E+'.jpg')
