# 畏兀儿地（火州、别失八里、哈密）：照 Fazoffic 的图描，反投图上的像素，5 公里一格
import sys;sys.path[:0]=["../lib"]
import sys,json;import numpy as np;from shapely.geometry import Polygon
P='672,293 668,300 650,313 620,318 602,322 592,335 585,355 592,375 605,395 640,450 650,462 675,440 720,428 716,405 725,384 770,388 785,375 790,365 786,345 780,328 755,308 725,305 700,300'
p=np.array([[float(v) for v in a.split(',')] for a in P.split()])*5+[-4600,-3300]
for _ in range(3):p=np.stack([p*.75+np.roll(p,-1,0)*.25,p*.25+np.roll(p,-1,0)*.75],1).reshape(-1,2)
q=np.round(np.array(Polygon(p).simplify(.8).exterior.coords)[:-1]*10).astype(int)
json.dump({'外畏兀儿':[np.vstack([q[:1],np.diff(q,axis=0)]).ravel().tolist()]},open('D:/Projects/Qianqiu-Atlas/tools/map/yuanwai.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print(len(q))
