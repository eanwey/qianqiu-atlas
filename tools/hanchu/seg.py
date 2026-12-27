import sys,json;sys.path[:0]=['../lib','../../tools/map']
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.segmentation import watershed
from skimage.measure import label
from proj import fwd,inv
im=Image.open('D:/中国历史地图集/中国古代王朝疆域变迁图/汉高帝十二年郡国.png').convert('RGB');a=np.asarray(im).astype(int);H,W=a.shape[:2]
r,g,b=a[...,0],a[...,1],a[...,2]
KIN={'汉':(236,236,144),'绿':(208,228,176),'青':(172,232,200),'紫':(196,192,212),'橙':(248,204,156),'外':(228,228,228),'海':(0,252,252)}
names=list(KIN);D=np.stack([np.abs(a-np.array(v)).sum(-1) for v in KIN.values()]+[np.abs(a-np.array(v)).sum(-1) for v in((248,248,156),(200,220,172),(168,228,196),(184,180,200),(236,192,144),(248,248,248),(240,240,240))]);ix=D.argmin(0);mp=[0,1,2,3,4,5,6,0,1,2,3,4,5,5];C=np.array(mp)[ix]
sat=a.max(-1)-a.min(-1);dark=a.max(-1)<150;cy=(r<120)&(g>130)&(b>130)
land=(C<5)&~cy&~dark
C[~land]=-1;ii=nd.distance_transform_edt(C<0,return_distances=False,return_indices=True);C2=C[ii[0],ii[1]]     # 线、河、字：取旁边的颜色
sea=(b>240)&(r<40)&(g>200);out=((D[5]<20)|(D[12]<20)|(D[13]<20)|(sat<9)&(r>200))
reg=(C<5)&(C>=0);reg=nd.binary_closing(reg,iterations=6)&~nd.binary_opening(sea|(out&~dark),iterations=2)
# 界线：连成长条的深色
gray=a.sum(-1)/3.;bg=np.stack([nd.grey_closing(a[...,k],size=(7,7)) for k in range(3)],-1).sum(-1)/3.;thin=(bg-gray>26)&~cy&~nd.binary_dilation(sea,iterations=1)
circ=[(562,372),(657,438),(838,513),(717,630),(821,682),(683,749),(802,896),(981,825),(574,1002),(790,233)];yy,xx=np.mgrid[:H,:W]
for u,v in circ:thin&=~(((xx-u)/40.)**2+((yy-v)/24.)**2<1)
L=label(thin,connectivity=2);n=np.bincount(L.ravel());sl=nd.find_objects(L);line=np.zeros_like(dark)
for k,s in enumerate(sl,1):
    h,w=s[0].stop-s[0].start,s[1].stop-s[1].start
    if max(h,w)>30 and n[k]<h*w*.3 or max(h,w)>60:line|=(L==k)
E=np.zeros((H,W));E[line]=3
gx=np.zeros((H,W),bool)
for dy,dx in((0,1),(1,0)):gx|=(C2!=np.roll(C2,(dy,dx),(0,1)))
E[gx&reg]=4;E+=np.where(cy,.5,0);E=np.maximum(E,nd.gaussian_filter(E,.8))
S={'内史':[(400,630),(300,700)],'陇西':[(175,715),(110,600),(90,760)],'北地':[(290,540),(180,600),(220,430)],'上郡':[(395,500),(420,400),(360,560)],'云中':[(455,270),(430,265)],'河东':[(470,600),(480,540)],'上党':[(545,560)],'河内':[(600,610),(560,612)],'河南':[(520,660)],'南阳':[(530,790),(585,740)],'南郡':[(500,840),(590,880),(440,880),(665,905),(685,925)],'汉中':[(400,770),(330,725)],'巴郡':[(300,860),(330,930),(320,990),(385,1000),(275,1010)],'广汉':[(180,780),(180,870)],'蜀郡':[(80,920),(110,1000)],
'定襄':[(484,335)],'雁门':[(520,280),(575,335)],'代郡':[(610,300),(595,262),(625,330)],'太原':[(490,430),(560,480)],'常山':[(610,365),(650,410)],'河间':[(735,410),(700,375)],'邯郸':[(610,470),(605,530),(640,560)],'巨鹿':[(640,460),(645,520)],'清河':[(690,500),(700,460)],
'上谷':[(615,215),(650,280)],'渔阳':[(720,195),(745,285)],'右北平':[(770,160),(800,300)],'辽西':[(870,150),(890,230)],'辽东':[(1010,130),(950,300)],'广阳':[(670,320),(720,320)],
'济北':[(745,440),(735,500)],'博阳':[(780,470),(800,530)],'临淄':[(840,490),(805,450)],'胶东':[(920,410),(980,420)],'胶西':[(870,508),(885,490),(872,525)],'城阳':[(850,570),(835,575)],'琅邪':[(890,590),(905,520),(870,585)],
'东郡':[(690,560),(695,510)],'砀郡':[(740,650),(680,620)],'薛郡':[(765,610),(775,580)],'彭城':[(740,730),(800,720)],'东海':[(870,610),(850,660)],'颍川':[(595,650),(620,720)],'陈郡':[(622,738),(690,720),(700,765),(655,765),(660,690)],
'九江':[(830,770),(850,830)],'衡山':[(690,810),(730,870)],'庐江':[(800,900),(850,980)],'豫章':[(770,1080),(740,1200)],'东阳':[(910,680),(950,730)],'鄣郡':[(890,850),(870,920)],'吴郡':[(960,830),(990,870),(950,920)],'武陵':[(440,970),(480,1100)],'长沙':[(560,960),(560,1160),(650,1150)]}
M=np.zeros((H,W),int);nm=list(S)
for k,n_ in enumerate(nm,1):
    for x,y in S[n_]:M[y-2:y+3,x-2:x+3]=k
CL=nd.median_filter(C2,7);QG={}
for q,l in {0:nm[:15],1:['东郡','砀郡','东阳','鄣郡','吴郡','武陵','长沙'],2:['常山','河间','邯郸','巨鹿','清河','九江','衡山','庐江','豫章'],3:['上谷','渔阳','右北平','辽西','辽东','广阳','薛郡','彭城','东海'],4:['定襄','雁门','代郡','太原','济北','博阳','临淄','胶东','胶西','城阳','琅邪','颍川','陈郡']}.items():
    for n_ in l:QG[nm.index(n_)+1]=q
G=np.zeros((H,W),int);E[gx&reg]=np.where(line[gx&reg],3,0)
for q in range(5):
    m=reg&(CL==q);mk=np.where(m&np.isin(M,[k for k,v in QG.items() if v==q]),M,0)
    for k,v in QG.items():
        if v==q and not (mk==k).any():print('种子落在外面',nm[k-1])
    g_=watershed(E,mk,mask=m);G[g_>0]=g_[g_>0]
hole=reg&(G==0);j=nd.distance_transform_edt(G==0,return_distances=False,return_indices=True);G=np.where(hole,G[j[0],j[1]],G)
for k in range(1,len(nm)+1):      # 飞地并给旁边
    l=label(G==k,connectivity=1);z=np.bincount(l.ravel());z[0]=0
    if z.size>2:G[(l>0)&(l!=z.argmax())&(z[l]<900)]=-1
bad=G<0;j=nd.distance_transform_edt(G<=0,return_distances=False,return_indices=True);G=np.where(bad,G[j[0],j[1]],G);np.save('w/L.npy',G)
rng=np.random.RandomState(4);col=np.vstack([[255,255,255],rng.randint(60,240,(len(nm),3))]);v=(a*.35+col[G]*.65).astype(np.uint8);v[line]=0
Image.fromarray(v).save('w/s.png');json.dump(nm,open('w/names.json','w',encoding='utf8'),ensure_ascii=False)
print({n:int((G==k).sum()) for k,n in enumerate(nm,1)})
