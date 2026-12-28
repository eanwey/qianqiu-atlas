# 每个圆点落在哪一省；和名单写的不一样的列出来，附离自己那省几公里
import sys,json,re;sys.path[:0]=['../lib','D:/Projects/Qianqiu-Atlas/tools/map']
import numpy as np,subprocess
from proj import fwd
G=np.load('w/G.npy').astype(int);N=['外','中书省','岭北行省','辽阳行省','河南江北行省','陕西行省','四川行省','甘肃行省','云南行省','江浙行省','江西行省','湖广行省','宣政院辖地']
M=dict(zs=1,lb=2,ly=3,hn=4,sx=5,sc=6,gs=7,yn=8,jz=9,jx=10,hg=11)
R=json.loads(subprocess.run(['node','-e',"console.log(JSON.stringify(new Function(require('fs').readFileSync('D:/Projects/Qianqiu-Atlas/data/periods/yuanzhou.js','utf8')+';return YUAN_ZHOU')().rows))"],capture_output=True,text=True,encoding='utf8').stdout)
yy,xx=np.indices(G.shape)
for r in R:
    if not r[13]:continue
    x,y=map(float,np.ravel(fwd(r[13][3],r[13][4])));i,j=int((y+3300)/2),int((x+4200)/2);g=G[i,j];w=M[r[1]]
    if g!=w:
        s=slice(max(i-150,0),i+150),slice(max(j-150,0),j+150);m=G[s]==w;d=2*np.hypot(yy[s]-i,xx[s]-j)[m].min() if m.any() else 999
        print(r[2],r[1],'今',r[13][2],'落在',N[g],f'{d:.0f}km')
