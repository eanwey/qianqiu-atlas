import sys,json,numpy as np
S=sys.argv[1];OUT=sys.argv[2];import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from proj import *
rd=lambda f:json.load(open(f'{S}/geo/{f}.json',encoding='utf8'))
def P(lon,lat):
    x,y=fwd(lon,lat);return round(float(x),1),round(float(y),1)
riv=json.load(open(S+'/w/rivers.json'))
abs_=[(w,np.cumsum(np.array(q).reshape(-1,2),0)/10) for w,q in riv]
V=np.vstack([a for w,a in abs_ if w>=1])
# 河名位置：取 Natural Earth 的河名和走向，挪到最近的河线上
RN={'Huang':'黄河','Chang Jiang':'长江','Yangtze':'长江','Jinsha':'金沙江','Tongtian':'通天河','Jialing':'嘉陵江','Dadu':'大渡河','Yalong':'雅砻江','Lancang':'澜沧江','Nu':'怒江','Wu':'乌江','Nanpan':'南盘江','Hong':'红河','Yuan':'沅江','Xiang':'湘江','Wei':'渭河','Huai':'淮河','Xi':'西江','Gan':'赣江','Hongshui':'红水河','Tuo':'沱江','Jing':'泾河','Fen':'汾河','Tarim':'塔里木河','Yarlung':'雅鲁藏布江','Liao':'辽河','Songhua':'松花江','Nen':'嫩江','Yalu':'鸭绿江','Bei':'北江','You':'右江','Liu':'柳江','Ayeyarwady':'伊洛瓦底江','Min':'岷江','Han':'汉江'}
box={'Min':(100,106),'Han':(105,115),'Wei':(103,110),'Yuan':(107,113),'Liu':(107,111)}
names={}
for f in rd('ne_10m_rivers_lake_centerlines')['features']:
    n=f['properties']['name'];g=f['geometry']
    if n not in RN or not g or not g['coordinates']:continue
    for l in ([g['coordinates']] if g['type']=='LineString' else g['coordinates']):
        a=np.array(l)
        if len(a)<3 or (n in box and not box[n][0]<a[:,0].mean()<box[n][1]) or not(70<a[:,0].mean()<135):continue
        x,y=fwd(a[:,0],a[:,1]);p=np.stack([x,y],-1);d_=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
        for s in np.arange(min(60,d_[-1]/2),d_[-1],90):
            q=np.array([np.interp(s,d_,p[:,0]),np.interp(s,d_,p[:,1])]);r=np.hypot(*(V-q).T);i=int(r.argmin())
            if r[i]>15:continue
            u=[np.array([np.interp(t,d_,p[:,0]),np.interp(t,d_,p[:,1])]) for t in (max(0,s-25),min(d_[-1],s+25))];v=u[1]-u[0]
            ang=np.degrees(np.arctan2(v[1],v[0]));ang=(ang+90)%180-90
            if n=='Tuo' and inv(V[i,0],V[i,1])[1]>30.6:continue
            names.setdefault(RN[n],[]).append([round(float(V[i,0]),1),round(float(V[i,1]),1),int(round(ang))])
def dp(p,t):
    if len(p)<3:return p
    a,b=p[0],p[-1];v=b-a;L=np.hypot(*v);w=p[1:-1]-a;D=np.abs(v[0]*w[:,1]-v[1]*w[:,0])/L if L>1e-6 else np.hypot(w[:,0],w[:,1]);m=int(D.argmax())
    return np.vstack([dp(p[:m+2],t)[:-1],dp(p[m+1:],t)]) if D[m]>t else np.array([a,b])
def ring(c,tol=.15):
    x,y=fwd(np.array(c)[:,0],np.array(c)[:,1]);q=np.round(dp(np.stack([x,y],-1),tol)*10).astype(int)
    return np.vstack([q[:1],np.diff(q,axis=0)]).ravel().tolist()
lakes=[];zh={'Poyang Hu':'鄱阳湖','Dongting Hu':'洞庭湖','Tai Hu':'太湖','Qinghai Hu':'青海湖','Hongze Hu':'洪泽湖','Chao Hu':'巢湖','Nam Co':'纳木错','Siling Co':'色林错','Hulun Nuur':'呼伦湖','Bosten Hu':'博斯腾湖'}
for f in rd('ne_10m_lakes')['features']:
    p=f['properties'];g=f['geometry']
    if p['featurecla']=='Reservoir':continue
    for poly in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
        c=np.array(poly[0]);
        if 70<c[:,0].mean()<136 and 12<c[:,1].mean()<56 and len(c)>8:lakes.append([zh.get(p['name'],''),ring(poly[0])])
keep={'滇池','洱海','抚仙湖','泸沽湖','邛海','程海','阳宗海','杞麓湖','星云湖','异龙湖'}
for e in rd('osmlakes')['elements']:
    if e['type']!='relation' or e['tags']['name'] not in keep:continue
    seg=[[(q['lon'],q['lat']) for q in m['geometry']] for m in e['members'] if m.get('role')!='inner' and m.get('geometry')]
    while seg:
        r=seg.pop(0)
        while r[0]!=r[-1]:
            for i,s in enumerate(seg):
                if s[0]==r[-1]:r+=s[1:];seg.pop(i);break
                if s[-1]==r[-1]:r+=s[::-1][1:];seg.pop(i);break
            else:break
        if len(r)>8:lakes.append([e['tags']['name'],ring(r)])
# 山川：名字、类别、位置、倾角、缩放范围（每公里像素）
def pts(c):
    if isinstance(c[0],(int,float)):yield c
    else:
        for k in c:yield from pts(k)
NR={'秦岭':('秦岭',.16,2.5),'大娄山':('大娄山',.55,9),'阴山':('阴山',.2,9),'太行山':('太行山',.2,9),'吕梁山':('吕梁山',.4,9),'黄土高原':('黄土高原',.18,2),'准噶尔盆地':('准噶尔盆地',0,2),'柴达木盆地':('柴达木盆地',.18,2),'河西走廊':('河西走廊',.3,9),'长江三峡':('三峡',.7,9),'祁连山':('祁连山',.16,9),'大别山':('大别山',.3,9),'南岭':('南岭',.2,9),'武夷山脉':('武夷山',.2,9),'云贵高原':('云贵高原',0,1.6),'四川盆地':('四川盆地',0,1.6),'塔里木盆地':('塔里木盆地',0,2),'大兴安岭':('大兴安岭',0,9),'昆仑山脉':('昆仑山',0,9),'东北平原':('东北平原',0,2),'蒙古高原':('蒙古高原',0,2),'天山山脉':('天山',0,9),'喜马拉雅山脉':('喜马拉雅山',0,9),'华北平原':('华北平原',0,2),'青藏高原':('青藏高原',0,1),'塔克拉玛干沙漠':('塔克拉玛干沙漠',.4,9)}
relief=[]
for f in rd('ne_10m_geography_regions_polys')['features']:
    p={k.lower():v for k,v in f['properties'].items()}
    if p.get('name_zh') not in NR:continue
    a=np.array(list(pts(f['geometry']['coordinates'])))[:,:2];x,y=fwd(a[:,0],a[:,1]);q=np.stack([x,y],-1)
    poly=max(([f['geometry']['coordinates']] if f['geometry']['type']=='Polygon' else f['geometry']['coordinates']),key=lambda c:len(c[0]))[0]
    b=np.array(poly);X,Y=fwd(b[:,0],b[:,1]);cr=X[:-1]*Y[1:]-X[1:]*Y[:-1];A=cr.sum()/2
    cx,cy=((X[:-1]+X[1:])*cr).sum()/6/A,((Y[:-1]+Y[1:])*cr).sum()/6/A
    mt=p['featurecla'] in('Range/mtn',);ang=0
    if mt or p['name_zh']=='河西走廊':
        w,v=np.linalg.eigh(np.cov((q-q.mean(0)).T));t=v[:,1];ang=(np.degrees(np.arctan2(t[1],t[0]))+90)%180-90
        if abs(ang)>62:ang=0
    n,k0,k1=NR[p['name_zh']];relief.append([n,'山' if mt else '地',round(float(cx),1),round(float(cy),1),int(round(ang)),k0,k1])
MT={'大巴山':-0,'岷山':0,'邛崃山':0,'哀牢山':0,'乌蒙山':0,'大涼山':0,'米仓山':0,'武陵山脉':0,'高黎贡山':0,'无量山':0,'巫山山脉':0,'峨眉山':0,'横断山脉':0,'贡嘎山':0,'玉龙雪山':0,'剑门关':0}
zoom={'大巴山':.45,'岷山':.5,'横断山脉':.3,'乌蒙山':.5,'武陵山脉':.5,'哀牢山':.5,'大涼山':.65,'邛崃山':.7,'高黎贡山':.6,'巫山山脉':.8,'米仓山':.8,'无量山':1,'峨眉山':1.1,'贡嘎山':1,'玉龙雪山':1,'剑门关':1.1}
for t,i,lo,la in json.load(open(S+'/w/mts.json',encoding='utf8')):
    if t in MT and lo:
        x,y=P(lo,la);relief.append([t.replace('涼','凉').replace('山脉','山'),'峰' if t in('峨眉山','贡嘎山','玉龙雪山') else '关' if t=='剑门关' else '山',x,y,0,zoom[t],9])
CN='Beijing 北京,Tianjin 天津,Shanghai 上海,Chongqing 重庆,Chengdu 成都,Kunming 昆明,Guiyang 贵阳,Xian 西安,Lanzhou 兰州,Xining 西宁,Yinchuan 银川,Taiyuan 太原,Zhengzhou 郑州,Jinan 济南,Wuhan 武汉,Changsha 长沙,Nanchang 南昌,Hefei 合肥,Nanjing 南京,Hangzhou 杭州,Fuzhou 福州,Guangzhou 广州,Nanning 南宁,Haikou 海口,Lhasa 拉萨,Ürümqi 乌鲁木齐,Shenyeng 沈阳,Changchun 长春,Harbin 哈尔滨,Taipei 台北,Hong Kong 香港,Shijianzhuang 石家庄,Hohhot 呼和浩特,Hanoi 河内,Luoyang 洛阳,Mianyang 绵阳,Yibin 宜宾,Luzhou 泸州,Xichang 西昌,Zunyi 遵义,Baoshan 保山,Nanchong 南充,Hanzhong 汉中,Tianshui 天水,Zhaotang 昭通,Wanzhou 万州,Panzhihua 攀枝花,Lijiang 丽江,Bose 百色,Yichang 宜昌,Xiangyang 襄阳,Ankang 安康,Guilin 桂林,Liuzhou 柳州,Leshan 乐山,Guangyuan 广元,Neijiang 内江,Suining 遂宁,Anshun 安顺,Liupanshui 六盘水,Yaan 雅安,Baoji 宝鸡,Zigong 自贡,Deyang 德阳,Langzhong 阆中,Mengzi 蒙自,Tengchong 腾冲,Chuxiong 楚雄,Xingyi 兴义,Tongren 铜仁,Yuxi 玉溪,Fengjie 奉节'
cn=dict(s.rsplit(' ',1) for s in CN.split(','));cities=[];got=set()
for f in sorted(rd('ne_10m_populated_places_simple')['features'],key=lambda f:f['properties']['scalerank']):
    p=f['properties'];n=p['name']
    if n in cn and n not in got and p['adm0name'] in('China','Taiwan','Vietnam','Hong Kong S.A.R.') and not(n=='Fuzhou' and p['latitude']>27) and not (n=='Suining' and p['longitude']>110):
        got.add(n);x,y=P(p['longitude'],p['latitude']);r=p['scalerank'];cities.append([cn[n],x,y,0 if r<=1 else 1 if r<=2 else 2 if r<=4 else 3])
BIG={'徐州','青岛','大连','包头','大同','苏州','宁波','厦门','石家庄','唐山','平壤','敦煌','酒泉','榆林','赣州','荆州','南阳'}
for nm,lo,la in json.load(open(S+'/w/cities.json',encoding='utf8')):
    if nm not in {c[0] for c in cities}:
        x,y=P(lo,la);cities.append([nm,x,y,2 if nm in BIG else 3])
print('no city',set(cn)-got,'| rivers named',len(names),set(RN.values())-set(names),'| lakes',len(lakes),[l[0] for l in lakes if l[0]],'| relief',len(relief))
for n,p in names.items():print(n,' '.join('%.1f,%.1f'%tuple(float(v) for v in inv(a,b)) for a,b,_ in p[::max(1,len(p)//4)]),end=' | ')
j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(OUT,'w',encoding='utf8',newline='\n').write('''// 第三方数据，不在本项目的许可范围内，见 NOTICE.txt。
// 底图数据，都是今天的山川。单位：公里（亚尔勃斯投影，标准纬线 25 和 47，中央经线 105，原点在北纬 30）。
// RIVERS [宽度等级 2-5（最细的 0 和 1 在 map/basemap-near.js）, [起点x, 起点y, dx, dy, …]]，单位 0.1 公里：HydroRIVERS v1.0（HydroSHEDS）
// LAKES [名字, 同上]：Natural Earth（公有领域），云南和四川的湖取自 OpenStreetMap（ODbL）；没有收水库
// RIVER_NAMES {河名: [[x, y, 倾角], …]}、RELIEF [名字, 类别, x, y, 倾角, 最小和最大缩放]、CITIES [名字, x, y, 级别]：Natural Earth 和维基数据（CC0）
'''+'const RIVERS = '+j([r for r in riv if r[0]>1])+';\nconst LAKES = '+j(lakes)+';\nconst RIVER_NAMES = '+j(names)+';\nconst RELIEF = '+j(relief)+';\nconst CITIES = '+j(cities)+';\n')
# 最细的两级河流近看才画，单放一个文件，网页画出第一幅图以后才载入
open(OUT.replace('map/basemap.js','map/basemap-near.js'),'w',encoding='utf8',newline='\n').write('''// 第三方数据，不在本项目的许可范围内，见 NOTICE.txt。
// 最细的两级河流（宽度等级 0 和 1），近看才画，所以在第一幅图画出来以后才载入。格式同 map/basemap.js 的 RIVERS：HydroRIVERS v1.0（HydroSHEDS）
'''+'const RIVERS_NEAR = '+j([r for r in riv if r[0]<2])+';\n')
import os;print(os.path.getsize(OUT)//1024,'KB')
