# mraw.json → mz.json：正式名单（府、直隶州、军民府、有实土的卫），另存属州（只用来定省界）
import json,re
from parse import cn
r=json.load(open('mraw.json',encoding='utf8'));P={'京師':'bz','南京':'nz','山東':'sd','山西':'sx','河南':'hn','陝西':'sn','四川':'sc','江西':'jx','湖廣':'hg','浙江':'zj','福建':'fj','廣東':'gd','廣西':'gx','雲南':'yn','貴州':'gz'}
pk=lambda s:next(v for k,v in P.items() if s.startswith(k))
ZHI='延慶州 保安州 徐州 滁州 和州 廣德州 澤州 沁州 遼州 汝州 興安州 潼川州 眉州 邛州 嘉定州 瀘州 雅州 郴州 靖州 福寧州 羅定州 歸德州 果化州 忠州 下雷州 上映州 奉議州 北勝州 威遠御夷州 灣甸御夷州 鎮康御夷州 廣邑州'.split()
WEI='遼東都指揮使司 山西行都指揮使司 松潘衛 施州衛軍民指揮使司 永寧宣撫司 天全六番招討司元六番招討司'.split()
U=[];S=[]
for u in r['units']:
    n=u['name'];k='府' if n.endswith('府') else '州' if n in ZHI and not(n=='忠州' and u['v']==43) else '衛' if n in WEI else '屬'
    if n=='靈州':k='屬'
    (S if k=='屬' else U).append(dict(u,kind=k,s=pk(u['sheng'])))
jx=next(h for h in r['heads'] if '江西' in h['sheng']);cur=None
for p in jx['p'][1:]:
    m=re.match(r'^(南昌|瑞州|九江|南康|饒州|廣信|建昌|撫州|吉安|臨江|袁州|贛州|南安)府',p)
    if m and not re.match(m[0]+'[東西南北]',p):cur=dict(v=43,rev=jx['rev'],sheng=jx['sheng'],name=m[0],p=[p],kind='府',s='jx');U.append(cur)
    elif cur:cur['p'].append(p)
for u in U:
    f=u['p'][0];u['first']=f;l=(re.findall(r'領[^。]*縣[^。]*',f) or [''])[-1];u['ling']=l;m=re.search('縣([一二三四五六七八九十]+)',l);u['xian']=cn(m[1]) if m else None
    hk=[m for m in re.finditer(r'戶([一二三四五六七八九十百千萬]+)[有奇零]*，口([一二三四五六七八九十百千萬]+)',f)]
    u['hq']=hk[-1][0] if hk else '';u['hu']=cn(hk[-1][1]) if hk else None;u['kou']=cn(hk[-1][2]) if hk else None
    y=re.findall(r'(洪武二十六年|弘治四年|萬曆六年)[^。]{0,8}戶',f);u['hy']=y[-1] if y else ''
    q=u['p'][1] if len(u['p'])>1 else '';m=re.match('([一-鿿]{1,4})倚',q);u['seat']=m[1] if m else '';u['sq']=m[0] if m else ''
json.dump({'U':U,'S':[dict(name=x['name'],s=x['s'],first=(x['p'] or [''])[0][:80]) for x in S]},open('mz.json','w',encoding='utf8'),ensure_ascii=False)
from collections import Counter
print(len(U),len(S),Counter(u['s'] for u in U));print('没有治所',' '.join(u['name'] for u in U if not u['seat']));print('没有户口',' '.join(u['name'] for u in U if not u['hu']))
