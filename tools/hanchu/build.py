# 汉初：郡一级的底稿 → map/realm/hanchu.js（国）、parts.js 里的 hanchu（郡，和 extra：后来得到的地方）
import sys,json,re;sys.path[:0]=['../lib','../../tools/map']
import numpy as np
from scipy import ndimage as nd
from shapely.geometry import Polygon
from shapely import contains_xy,make_valid
from shapely.ops import unary_union
from proj import inv
ROOT='../../map/realm/';q=2.0;x0,y0=-2650,-2300
nm=json.load(open('w/names.json',encoding='utf8'));FULL={'内史':'内史','上郡':'上郡','南郡':'南郡','巴郡':'巴郡','蜀郡':'蜀郡','代郡':'代郡','东郡':'东郡','砀郡':'砀郡','薛郡':'薛郡','陈郡':'陈郡','鄣郡':'鄣郡','吴郡':'吴郡'}
N=[FULL.get(n,n+'郡') for n in nm]+['南越','闽越','朝鲜'];K=len(N)
ST={'汉':nm[:15],'代':nm[15:19],'赵':nm[19:24],'燕':nm[24:30],'齐':nm[30:37],'梁':['东郡','砀郡'],'楚':['薛郡','彭城','东海'],'淮阳':['颍川','陈郡'],'淮南':['九江','衡山','庐江','豫章'],'吴':['东阳','鄣郡','吴郡'],'长沙':['武陵','长沙'],'南越':['南越'],'闽越':['闽越'],'朝鲜':['朝鲜']}
of={}
for s,l in ST.items():
    for n in l:of[FULL.get(n,n+'郡') if n in nm else n]=s
assert set(of)==set(N),set(N)^set(of)
names=list(ST);S0=np.array([-1]+[names.index(of[n]) for n in N])
G=np.load('w/G.npy').astype(int);sea=np.load('w/sea.npy').astype(bool);H,W=G.shape;X,Y=np.meshgrid(x0+(np.arange(W)+.5)*q,y0+(np.arange(H)+.5)*q);lon,lat=inv(X,Y)
SEA,FRAME,OLD=99,97,98
P0=G.copy();P0[sea&(G==0)]=SEA;P0[(G==0)&~sea&(((lat>30.75)&(lat<40)&(lon>116.9)&(lon<123)))]=OLD;P0[(G==0)&~sea&(lat<21.7)&(lon<106.5)]=0
P=np.zeros((H+2,W+2),int);P[1:-1,1:-1]=P0
adj={}
def add(a,b,l,r):adj.setdefault(a,[]).append((b,l,r));adj.setdefault(b,[]).append((a,r,l))
st=lambda a:(a>=1)&(a<=K)
A,B=P[:,:-1],P[:,1:];j,i=np.nonzero((A!=B)&(st(A)|st(B)))
for a,b in zip(j.tolist(),i.tolist()):add((b,a-1),(b,a),int(P[a,b+1]),int(P[a,b]))
A,B=P[:-1],P[1:];j,i=np.nonzero((A!=B)&(st(A)|st(B)))
for a,b in zip(j.tolist(),i.tolist()):add((b-1,a),(b,a),int(P[a,b]),int(P[a+1,b]))
node={k for k,e in adj.items() if len(e)!=2 or {(e[0][1],e[0][2])}!={(e[1][2],e[1][1])}};used=set();arcs=[]
def walk(a,e):
    pts=[a];l,r=e[1:];b=e[0];used.add((a,b));used.add((b,a));pts.append(b)
    while b not in node and b!=pts[0]:
        n=[x for x in adj[b] if (b,x[0]) not in used]
        if not n:break
        used.add((b,n[0][0]));used.add((n[0][0],b));b=n[0][0];pts.append(b)
    return pts,l,r
for a in list(node)+list(adj):
    for e in adj[a]:
        if (a,e[0]) not in used:arcs.append(walk(a,e))
def dp(p,t):
    if len(p)<3:return p
    a,b=p[0],p[-1];w=b-a;n=np.hypot(*w);z=p[1:-1]-a;D=np.abs(w[0]*z[:,1]-w[1]*z[:,0])/n if n>1e-6 else np.hypot(z[:,0],z[:,1]);m=int(D.argmax())
    return np.vstack([dp(p[:m+2],t)[:-1],dp(p[m+1:],t)]) if D[m]>t else np.array([a,b])
out=[];ends=[];line=[]
s_=lambda v:int(S0[v]) if 1<=v<=K else -1
for pts,l,r in arcs:
    o=l if not 1<=l<=K else r;kind=('分' if s_(l)==s_(r) else '州') if 1<=l<=K and 1<=r<=K else {0:'界',FRAME:'框',OLD:'古岸',SEA:'岸'}[o]
    p=np.array(pts,float);loop=pts[0]==pts[-1];s={'岸':1.0,'框':3}.get(kind,2.4)
    if len(p)>6:
        z=nd.gaussian_filter1d(p[:-1] if loop else p,s,axis=0,mode='wrap' if loop else 'nearest')
        if loop:p=np.vstack([z,z[:1]])
        else:w=np.minimum(np.minimum(np.arange(len(p)),np.arange(len(p))[::-1])/(2*s),1)[:,None];p=p*(1-w)+z*w
    p=dp(p*q+[x0,y0],.5);a=np.round(p*10).astype(int);out.append([kind,np.vstack([a[:1],np.diff(a,axis=0)]).ravel().tolist()]);ends.append((pts[0],pts[-1],l,r));line.append(a)
def rings(inside):
    pool=[k if inside(r) else ~k for k,(a,b,l,r) in enumerate(ends) if inside(l)!=inside(r)];head=lambda k:ends[k][0] if k>=0 else ends[~k][1];tail=lambda k:ends[k][1] if k>=0 else ends[~k][0];R=[]
    while pool:
        ring=[pool.pop(0)]
        while tail(ring[-1])!=head(ring[0]):
            n=next(k for k in pool if head(k)==tail(ring[-1]));pool.remove(n);ring.append(n)
        q_=np.vstack([line[k] if k>=0 else line[~k][::-1] for k in ring]);ar=abs(np.dot(q_[:,0],np.roll(q_[:,1],1))-np.dot(q_[:,1],np.roll(q_[:,0],1)))/200
        if ar>40:R.append((ring,q_))
    return R
C={'汉':'#c8553d','代':'#d99a4e','赵':'#4f9f94','燕':'#7f78bd','齐':'#e2ba4b','梁':'#7da75a','楚':'#b0699b','淮阳':'#c98b6b','淮南':'#5b8fc2','吴':'#8fae4a','长沙':'#a08a5c','南越':'#b98fc0','闽越':'#9db56a','朝鲜':'#7fa6b8'}
def spot(m):
    D=nd.distance_transform_edt(m);jj,ii=np.unravel_index(D.argmax(),D.shape);return [round(float(X[jj,ii])),round(float(Y[jj,ii]))],int(D.max()*q)
SG=np.where((G>0)&(G<=K),S0[np.clip(G,0,K)],-1);states=[]
for s,n in enumerate(names):
    at,r=spot(SG==s);states.append({'name':n,'color':C[n],'at':at,'r':r,'rings':[[int(k) for k in z[0]] for z in rings(lambda v,s=s:s_(v)==s)]})
enc=lambda a:np.vstack([a[:1],np.diff(a,axis=0)]).ravel().tolist()
drawn=[[k if k!='分' else '',d] for k,d in out]
head=('// 汉初的王国和郡，示意，汉高帝十二年（前 195 年）。写法和 map/realm/donghan.js 一样，见那里的说明。\n'
'// 照维基共享《汉高帝十二年郡国》（作者 Esiymbro，CC BY-SA 4.0，https://commons.wikimedia.org/wiki/File:汉高帝十二年郡国.png）描出来的，这个文件和 parts.js 里的 hanchu 也照 CC BY-SA 4.0 授权。\n'
'// 南越、闽越、朝鲜的外沿沿用 map/realm/xihan.js 的。\n')
open(ROOT+'hanchu.js','w',encoding='utf8',newline='\n').write(head+'const REALM_HANCHU = '+json.dumps({'edges':drawn,'states':states},ensure_ascii=False,separators=(',',':'))+';\n')
parts=[];tone={};nb={n:set() for n in N}
for a,b,l,r in ends:
    if 1<=l<=K and 1<=r<=K:nb[N[l-1]].add(N[r-1]);nb[N[r-1]].add(N[l-1])
for k,n in enumerate(N[:K-3],1):
    tone[n]=next(t for t in range(9) if t not in [tone[m] for m in nb[n] if m in tone and of[m]==of[n]]);at,r=spot(G==k)
    parts.append({'name':n,'of':of[n],'tone':tone[n],'at':at,'r':r,'rings':[enc(z[1])[:-2] for z in rings(lambda v,k=k:v==k)]})
# 后来得到的地方：西汉那张图上多出来的部分
rd=lambda f,k:json.JSONDecoder().raw_decode(f,re.search(k,f,re.M).end())[0]
T=open(ROOT+'gains.js',encoding='utf8').read();GA=json.loads(re.search(r'const GAINS = (\{.*\});',T,re.S)[1])['xihan'];XH=rd(open(ROOT+'xihan.js',encoding='utf8').read(),r'^const \w+ = ')
LL=[np.cumsum(np.array(d).reshape(-1,2),0)/10 for _,d in XH['edges']];tot=np.zeros(G.shape,bool)
for s in XH['states']:
    if s['name']=='西域':continue
    for z in s['rings']:tot|=contains_xy(make_valid(Polygon(np.vstack([LL[i] if i>=0 else LL[~i][::-1] for i in z]))),X,Y)
EX={'犍为郡':0,'朔方郡':0,'武威郡':0,'牂柯郡':0,'越嶲郡':0,'武都郡':0,'益州郡':0};lab=np.zeros(G.shape,int)
for x in GA:
    for k,n in enumerate(EX,1):
        if n in x.get('early',[]):
            for z in x['rings']:lab[contains_xy(make_valid(Polygon(np.cumsum(np.array(z).reshape(-1,2),0)/10)),X,Y)]=k
free=(G==0)&~sea;lab[~free]=0;rest=tot&free&(lab==0);ix=nd.distance_transform_edt(lab==0,return_distances=False,return_indices=True);d2=nd.distance_transform_edt(lab==0)*q
nr=lab[ix[0],ix[1]];nr[(lat>36.3)&(lon>104.2)&(lon<113)]=2;use=rest&((d2<420));lab[use]=nr[use]
extra=[];oth=rest&~use;print('没有归到的',int(oth.sum()*4),'平方公里')
import skimage.measure as sm
for k,n in enumerate(EX,1):
    m=nd.binary_closing(np.pad(lab==k,4),iterations=2)[4:-4,4:-4]&free;l=sm.label(m,connectivity=1);c=np.bincount(l.ravel());c[0]=0;m=(l>0)&(c[l]>300);rs=[]
    for z in sm.find_contours(np.pad(m,1).astype(float),.5):
        p=np.c_[(z[:,1]-1+.5)*q+x0,(z[:,0]-1+.5)*q+y0];p=nd.gaussian_filter1d(p[:-1],2,axis=0,mode='wrap');p=dp(np.vstack([p,p[:1]]),1.0)
        if len(p)>4:rs.append(enc(np.round(p*10).astype(int))[:-2])
    extra.append({'name':n,'rings':rs});print(n,int(m.sum()*4),len(rs))
f=open(ROOT+'parts.js',encoding='utf8').read();m=re.search(r'const PARTS = (\{.*\});',f,re.S);D=json.loads(m[1]);D['hanchu']={'edges':[d for k,d in out if k=='分'],'parts':parts,'extra':extra}
open(ROOT+'parts.js','w',encoding='utf8',newline='\n').write(f[:m.start(1)]+json.dumps(D,ensure_ascii=False,separators=(',',':'))+f[m.end(1):])
import os;print(len(arcs),'条边',os.path.getsize(ROOT+'hanchu.js'),[(s['name'],s['at'],s['r'],len(s['rings'])) for s in states])
