# 照史书改正底稿：python fixg.py nan|song
import sys,json,subprocess,numpy as np
sys.path[:0]=['lib','D:/Projects/Qianqiu-Atlas/tools/map']
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from proj import fwd,inv
e=sys.argv[1];era={'nan':'nansong','song':'beisong'}[e]
import os,shutil
O=f'{e}/w/G0.npy'
if not os.path.exists(O):shutil.copy(f'{e}/w/G.npy',O)
G=np.load(O).astype(int);sea=np.load(f'{e}/w/sea.npy').astype(bool)
H,W=G.shape;X,Y=np.meshgrid(-2650+(np.arange(W)+.5)*2,-2300+(np.arange(H)+.5)*2);lon,lat=inv(X,Y)
names={'nan':['南宋','西夏','金','大理','西南夷'],'song':['北宋','西夏','辽','大理','西南夷','唃厮啰']}[e]
js="const fs=require('fs');const f=[...fs.readFileSync('index.html','utf8').matchAll(/\"data\\/([^\"]+)\"/g)].map(m=>m[1]);const {ERAS}=new Function(f.map(x=>fs.readFileSync('data/'+x,'utf8')).join('\\n')+'\\nreturn {ERAS}')();console.log(JSON.stringify(ERAS['"+era+"'].units.filter(u=>u.of&&u.now.spots?.[0]?.lon!==undefined).map(u=>[u.name,u.id,u.now.spots[0].lon,u.now.spots[0].lat,u.open||0])))"
U=json.loads(subprocess.run(['node','-e',js],cwd='D:/Projects/Qianqiu-Atlas',capture_output=True,text=True,encoding='utf8').stdout)
xy=np.array([fwd(u[2],u[3]) for u in U],float).reshape(-1,2);near=cKDTree(xy).query(np.c_[X.ravel(),Y.ravel()])[1].reshape(G.shape)
ix={};PRE={'北宋':'bz','南宋':'nb','西夏':'xx' if e=='song' else 'nx','辽':'lz','金':'jz','唃厮啰':'bz'}
for i,u in enumerate(U):ix.setdefault(u[0],[]).append(i);ix.setdefault(u[1],[]).append(i)
# 大理：到今云南东界（石城郡、东川郡在内）
L=np.interp(lat,[22.8,23.9,24.4,24.9,25.6,26.3,26.6,27.3,27.6],[104.6,104.5,104.65,104.75,104.5,104.7,104.3,103.75,103.6])
G[(G==5)&(lon<L)&(lat<27.6)]=4
def give(name,owner,R,frm=None):
    s=names.index(owner)+1;i=ix[name][0] if len(ix[name])==1 else [k for k in ix[name] if U[k][1][:2]==PRE[owner]][0]
    d=np.hypot(X-xy[i,0],Y-xy[i,1]);m=(near==i)&(d<R)|(d<min(R,16));m&=~sea
    # 接到本国：没连上就补一条通道
    lab,_=nd.label((G==s)|m);j,k=np.unravel_index(d.argmin(),d.shape)
    if (G==s).any() and not ((lab==lab[j,k])&(G==s)).any():
        D=np.where(G==s,d,1e9);a,b=np.unravel_index(D.argmin(),D.shape);p=np.array([X[a,b],Y[a,b]]);q=xy[i];t=np.clip(((X-q[0])*(p-q)[0]+(Y-q[1])*(p-q)[1])/max(1,((p-q)**2).sum()),0,1)
        m|=(np.hypot(X-q[0]-t*(p-q)[0],Y-q[1]-t*(p-q)[1])<22)&~sea
    print(name,owner,'改了',int((m&(G!=s)).sum()*4),'平方公里');G[m]=s
if e=='nan':
    for n,o,r in(('西和州','南宋',40),('寿州','金',12),('兰州','金',45),('会州','金',55),('积石州','金',45),('庾州','金',35),('会宁府','金',170),('泰州','金',150),('净州','金',60)):
        give(n,o,r)
else:
    for n,o,r in(('银州','西夏',45),('石州','西夏',40),('南威州','西夏',40),('泰州','辽',150),('bz-shan2','唃厮啰',110),('bz-huang','唃厮啰',80),('bz-kuo','唃厮啰',90)):
        give(n,o,r)
# 东北补画的几块和本国之间的凹口填平：先扩后缩 160 公里，只填空白的地方
s=3;m=np.pad(G==s,90);b=nd.distance_transform_edt(~m)<=80;c=(nd.distance_transform_edt(b)>80)[90:-90,90:-90]
G[c&(G==0)&~sea&(lat>43)&(lon>112)&(lon<128.5)]=s
# 改过的边抹平一点：3 遍多数表决，只动改过的附近
G0=np.load(O).astype(int);ch=nd.binary_dilation(G!=G0,iterations=6)&~sea
for _ in range(3):
    best=np.zeros(G.shape);lab=G.copy()
    for s in range(len(names)+1):
        z=nd.uniform_filter((G==s).astype(float),9);m=z>best;best[m]=z[m];lab[m]=s
    G[ch]=lab[ch]
np.save(f'{e}/w/G.npy',G.astype(np.load(O).dtype))
