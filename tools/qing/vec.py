import sys
sys.path[:0]=['../lib','D:/Projects/Qianqiu-Atlas/tools/map']
import json,os,numpy as np
S,OUTF=sys.argv[1:3];from scipy import ndimage as nd
from proj import inv
names=['直隶','江苏','安徽','山西','山东','河南','陕西','甘肃','浙江','江西','湖北','湖南','四川','福建','广东','广西','云南','贵州','盛京','吉林','黑龙江','内蒙古','喀尔喀、科布多','青海','西藏','新疆'];G=np.load(S+'/w/G.npy').astype(int);sea=np.load('../yn/w/sea.npy')
x0,y0,q=-4200,-3300,2.0;H,W=G.shape;X,Y=np.meshgrid(x0+(np.arange(W)+.5)*q,y0+(np.arange(H)+.5)*q);lon,lat=inv(X,Y)
FRAME,OLD,SEA=97,98,99
pass;G[sea&(G==0)]=SEA;pass
old=((lat>30.75)&(lat<35.0)&(lon>118.3)&(lon<123))|((lat>36.9)&(lat<39.6)&(lon>116.9)&(lon<119.6));G[(G==0)&old]=OLD
P=np.full((H+2,W+2),FRAME);P[1:-1,1:-1]=G
# 边界图：点是像素角，边两侧标签不同
adj={}
def add(a,b,l,r):adj.setdefault(a,[]).append((b,l,r));adj.setdefault(b,[]).append((a,r,l))
NN=len(names);st=lambda a:(a>=1)&(a<=NN)
A,B=P[:,:-1],P[:,1:];j,i=np.nonzero((A!=B)&(st(A)|st(B)))
for a,b in zip(j,i):add((b,a-1),(b,a),int(P[a,b+1]),int(P[a,b]))      # 向下走：左手边是右侧像素
A,B=P[:-1],P[1:];j,i=np.nonzero((A!=B)&(st(A)|st(B)))
for a,b in zip(j,i):add((b-1,a),(b,a),int(P[a,b]),int(P[a+1,b]))      # 向右走：左手边是上面像素
node={k for k,e in adj.items() if len(e)!=2 or {(e[0][1],e[0][2])}!={(e[1][2],e[1][1])}}
used=set();arcs=[]
def walk(a,e):
    pts=[a];l,r=e[1:];b=e[0];used.add((a,b));used.add((b,a));pts.append(b)
    while b not in node and b!=pts[0]:
        n=[x for x in adj[b] if (b,x[0]) not in used]
        if not n:break
        used.add((b,n[0][0]));used.add((n[0][0],b));b=n[0][0];pts.append(b)
    return pts,l,r
for a in list(node):
    for e in adj[a]:
        if (a,e[0]) not in used:arcs.append(walk(a,e))
for a in list(adj):
    for e in adj[a]:
        if (a,e[0]) not in used:arcs.append(walk(a,e))
def dp(p,t):
    if len(p)<3:return p
    a,b=p[0],p[-1];w=b-a;n=np.hypot(*w);z=p[1:-1]-a;D=np.abs(w[0]*z[:,1]-w[1]*z[:,0])/n if n>1e-6 else np.hypot(z[:,0],z[:,1]);m=int(D.argmax())
    return np.vstack([dp(p[:m+2],t)[:-1],dp(p[m+1:],t)]) if D[m]>t else np.array([a,b])
out=[];ends=[]
for pts,l,r in arcs:
    o=l if not 1<=l<=NN else r;kind='州' if 1<=l<=NN and 1<=r<=NN else {0:'界',FRAME:'框',OLD:'古岸',SEA:'岸'}[o]
    p=np.array(pts,float);loop=pts[0]==pts[-1];s={'岸':1.0,'框':3}.get(kind,2.6)
    if len(p)>6:
        z=nd.gaussian_filter1d(p[:-1] if loop else p,s,axis=0,mode='wrap' if loop else 'nearest')
        if loop:p=np.vstack([z,z[:1]])
        else:
            w=np.minimum(np.minimum(np.arange(len(p)),np.arange(len(p))[::-1])/(2*s),1)[:,None];p=p*(1-w)+z*w
    p=dp(p*q+[x0,y0],.5);a=np.round(p*10).astype(int);out.append([kind,np.vstack([a[:1],np.diff(a,axis=0)]).ravel().tolist()]);ends.append((pts[0],pts[-1],l,r))
# 海边的零碎对外线当作海岸
touch={}
for (k,_),(a,b,l,r) in zip(out,ends):
    for z in(a,b):touch.setdefault(z,set()).add(k)
for n,((k,dd),(a,b,l,r)) in enumerate(zip(out,ends)):
    if k=='界' and len(arcs[n][0])*q<130 and '岸' in touch[a] and '岸' in touch[b]:out[n][0]='岸'
C={n:'#5b9a86' for n in names}
S_=[]
for s,nm in enumerate(names,1):
    pool=[(k,1) if r==s else (~k,0) for k,(a,b,l,r) in enumerate(ends) if s in(l,r)]
    head=lambda k:ends[k][0] if k>=0 else ends[~k][1];tail=lambda k:ends[k][1] if k>=0 else ends[~k][0]
    ks=[k for k,_ in pool];rings=[]
    while ks:
        ring=[ks.pop(0)]
        while tail(ring[-1])!=head(ring[0]):
            n=next((k for k in ks if head(k)==tail(ring[-1])),None)
            if n is None:raise SystemExit(f'{nm} 的边没有闭合')
            ks.remove(n);ring.append(n)
        rings.append(ring)
    D=nd.distance_transform_edt(np.pad(G==s,1))[1:-1,1:-1];jj,ii=np.unravel_index(D.argmax(),D.shape)
    S_.append({'name':nm,'color':C[nm],'at':[round(float(X[jj,ii])),round(float(Y[jj,ii]))],'r':int(D.max()*q),'rings':rings})
print(len(arcs),'条边',{k:sum(a[0]==k for a in out) for k in('州','界','岸','古岸','框')},'点',sum(len(a[1])//2 for a in out),[(s['name'],len(s['rings'])) for s in S_])
json.dump({'edges':out,'states':S_},open(OUTF,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print(os.path.getsize(OUTF)//1024,'KB')
