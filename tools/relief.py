import sys,glob,os,numpy as np
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from proj import *
from PIL import Image
S=sys.argv[1];name,z,x0,x1,y0,y1,res,ex=sys.argv[2],*map(float,sys.argv[3:10]);z=int(z)
fs=[tuple(map(int,os.path.basename(f)[:-4].split('_'))) for f in glob.glob(f'{S}/dem/{z}_*.png')]
tx=[t[1] for t in fs];ty=[t[2] for t in fs];X0,Y0=min(tx),min(ty)
M=np.zeros(((max(ty)-Y0+1)*256,(max(tx)-X0+1)*256),np.float32)
for _,a,b in fs:
    p=np.asarray(Image.open(f'{S}/dem/{z}_{a}_{b}.png').convert('RGB')).astype(np.float32)
    M[(b-Y0)*256:(b-Y0+1)*256,(a-X0)*256:(a-X0+1)*256]=p[...,0]*256+p[...,1]+p[...,2]/256-32768
W,H=int((x1-x0)/res),int((y1-y0)/res)
xs=(x0+(np.arange(W)+.5)*res).astype(np.float32);E=np.zeros((H,W),np.float32)
N=2**z*256
for j in range(0,H,400):
    ys=y0+(np.arange(j,min(H,j+400))+.5)*res;gx,gy=np.meshgrid(xs,ys);lo,la=inv(gx,gy)
    if j==0 or j+400>=H: print(name,'lon',lo.min().round(1),lo.max().round(1),'lat',la.min().round(1),la.max().round(1))
    px=np.clip((lo+180)/360*N-X0*256-.5,0,M.shape[1]-2);py=np.clip((1-np.arcsinh(np.tan(la*d))/np.pi)/2*N-Y0*256-.5,0,M.shape[0]-2)
    i,k=px.astype(int),py.astype(int);u,v=(px-i).astype(np.float32),(py-k).astype(np.float32)
    E[j:j+400]=(M[k,i]*(1-u)+M[k,i+1]*u)*(1-v)+(M[k+1,i]*(1-u)+M[k+1,i+1]*u)*v
if z==6:
    gx,gy=np.meshgrid(xs,y0+(np.arange(H)+.5)*res);lo,la=inv(gx,gy);E=np.where((E<=0)&(la>38)&(lo<116)&(lo>74),20,E);del gx,gy,lo,la
stops=[(-6000,'2b6c8f'),(-3000,'3f86a5'),(-1000,'5fa3bb'),(-200,'86bfcc'),(-1,'aad5d8'),(0,'8fc48d'),(100,'a3cf98'),(300,'bcdba3'),(600,'d6e2ab'),(1000,'ead99f'),(1500,'e3c385'),(2200,'d2a671'),(3000,'c0926c'),(3900,'c3a28d'),(4700,'d8c8be'),(5400,'efe9e5'),(6200,'ffffff')]
e=[s[0] for s in stops];rgb=np.array([[int(s[1][i:i+2],16) for i in (0,2,4)] for s in stops],float)
L=np.where(E>0,E,0)
gy,gx=np.gradient(L*ex/(res*1000))
def shade(az,alt):
    a,t=np.radians(az),np.radians(alt);nz=1/np.sqrt(1+gx*gx+gy*gy)
    return np.clip((-gx*np.sin(a)*np.cos(t)+gy*np.cos(a)*np.cos(t)+np.sin(t))*nz,0,1)/np.sin(t)
sh=(.6*shade(315,42)+.25*shade(270,45)+.15*shade(0,50)).astype(np.float32);del gx,gy
dark=np.clip(1-sh,0,1)[...,None]*.82;lite=np.clip(sh-1,0,.5)[...,None]*.9
col=np.stack([np.interp(E,e,rgb[:,c]) for c in range(3)],-1).astype(np.float32)
col=col*(1-dark)+np.array([38,70,96],np.float32)*dark
col=col+(255-col)*lite
im=Image.fromarray(np.clip(col,0,255).astype(np.uint8))
if z==8:
    f=130/res;a=np.minimum(np.minimum(np.arange(W),W-1-np.arange(W))/f,1)[None,:]*np.minimum(np.minimum(np.arange(H),H-1-np.arange(H))/f,1)[:,None]
    im.putalpha(Image.fromarray((a*a*(3-2*a)*255).astype(np.uint8)))
im.save(f'{S}/w/{name}.webp',quality=int(sys.argv[10]) if len(sys.argv)>10 else 80,method=4)
im.convert('RGB').resize((min(W,1500),int(H*min(W,1500)/W))).save(f'{S}/w/{name}_view.jpg',quality=85)
print(name,W,H,os.path.getsize(f'{S}/w/{name}.webp')//1024,'KB')
