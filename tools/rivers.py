import sys,zipfile,struct,json,numpy as np
S=sys.argv[1];import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from proj import *
z=zipfile.ZipFile(S+'/hydro/r.zip');P='HydroRIVERS_v10_as_shp/HydroRIVERS_v10_as'
b=z.read(P+'.dbf');nr,hl,rl=struct.unpack('<IHH',b[4:12]);F=[];o=1
for i in range(32,hl-1,32):
    nm=b[i:i+11].split(b'\0')[0].decode();F.append((nm,o,b[i+16]));o+=b[i+16]
A=np.frombuffer(b,np.uint8,nr*rl,hl).reshape(nr,rl)
def col(nm):
    _,o,l=[f for f in F if f[0]==nm][0];return np.char.strip(A[:,o:o+l].copy().view(f'S{l}').ravel()).astype(float)
ID,ND,UP,Q=(col(k) for k in('HYRIV_ID','NEXT_DOWN','UPLAND_SKM','DIS_AV_CMS'));del A,b
sx=np.frombuffer(z.read(P+'.shx')[100:],'>i4').reshape(-1,2)[:,0].astype(np.int64)*2
s=z.read(P+'.shp')
c=(Q>=12)|(UP>=1500);ix=np.nonzero(c)[0]
box=np.array([np.frombuffer(s,'<f8',4,sx[i]+12) for i in ix])
big=(Q[ix]>=120)|(UP[ix]>=30000)
inC=(box[:,0]<142)&(box[:,2]>66)&(box[:,1]<57)&(box[:,3]>12)
sw=(box[:,0]<114.8)&(box[:,2]>94.2)&(box[:,1]<37)&(box[:,3]>19)
# 东汉疆域一带收支流；西南山地水多，再收细一级
han=(box[:,0]<129.5)&(box[:,2]>92)&(box[:,1]<43.5)&(box[:,3]>15)&((Q[ix]>=20)|(UP[ix]>=2500))
inD=sw|han
ix=ix[(inC&big)|inD]
def geo(i):
    a=sx[i]+8;np_,npt=struct.unpack_from('<ii',s,a+36);p=np.frombuffer(s,'<f8',npt*2,a+44+4*np_).reshape(-1,2);return np.stack(fwd(p[:,0],p[:,1]),-1)
pos={int(ID[i]):i for i in ix};has=set(int(ND[i]) for i in ix)
def k(i):
    q=Q[i];return 0 if q<40 else 1 if q<120 else 2 if q<400 else 3 if q<1500 else 4 if q<6000 else 5
def dp(p,t):
    if len(p)<3:return p
    a,b=p[0],p[-1];v=b-a;L=np.hypot(*v);w=p[1:-1]-a;D=np.abs(v[0]*w[:,1]-v[1]*w[:,0])/L if L else np.hypot(w[:,0],w[:,1]);m=int(D.argmax())
    return np.vstack([dp(p[:m+2],t)[:-1],dp(p[m+1:],t)]) if D[m]>t else np.array([a,b])
seen=set();out=[]
heads=sorted((i for i in ix if int(ID[i]) not in has),key=lambda i:-UP[i])
for i in heads:
    cur=None;kk=None
    while i is not None:
        g=geo(i);w=max(k(i),2 if UP[i]>80000 else 0);done=int(ID[i]) in seen
        if cur is not None and (done or w!=kk):
            if done and np.hypot(*(g[0]-cur[-1]))<3:cur=np.vstack([cur,g[:1]])
            out.append((kk,cur));cur=None if done else cur[-1:]
        if done:break
        seen.add(int(ID[i]));kk=w;cur=g if cur is None else np.vstack([cur,g])
        i=pos.get(int(ND[i]))
    if cur is not None and i is None:out.append((kk,cur))
res=[]
for w,p in out:
    d_=np.array(p);inside=((d_[:,0]>-1300)&(d_[:,0]<2050)&(d_[:,1]>-1450)&(d_[:,1]<1650)).any()
    # 去掉网格锯齿
    if len(d_)>4:
        m=d_.copy();m[1:-1]=(d_[:-2]+2*d_[1:-1]+d_[2:])/4;d_=m
    q=np.round(dp(d_,.25 if inside else 1.2)*10).astype(int);dq=np.vstack([q[:1],np.diff(q,axis=0)])
    res.append([w,dq.ravel().tolist()])
res.sort(key=lambda r:r[0]);json.dump(res,open(S+'/w/rivers.json','w'),separators=(',',':'))
import os;print(len(ix),'reaches',len(res),'lines',sum(len(r[1])//2 for r in res),'pts',os.path.getsize(S+'/w/rivers.json')//1024,'KB')
