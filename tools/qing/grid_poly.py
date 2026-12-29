import numpy as np
from PIL import Image,ImageDraw
from proj import fwd
x0,y0,q,W,H=-4200,-3300,2.0,3425,2475
km=lambda s:np.array([np.ravel(fwd(*map(float,p.split(',')))) for p in s.split()],float)
def sm(p,n=2):
    for _ in range(n):p=np.stack([p*.75+np.roll(p,-1,0)*.25,p*.25+np.roll(p,-1,0)*.75],1).reshape(-1,2)
    return p
def mask(p):m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon([((x-x0)/q,(y-y0)/q) for x,y in p],fill=1);return np.asarray(m)
