# 《元史·地理志》六卷 → 省 → 路、直隶府州、安抚司（顶格的段落）：户口、领几县、第一个县、沿革原话 → yz.json
import json,re
D={c:i for i,c in enumerate('〇一二三四五六七八九')};D['兩']=2
def cn(s):
    n=sec=d=0
    for c in s or '':
        if c in D:d=D[c]
        elif c=='十':sec+=(d or 1)*10;d=0
        elif c=='百':sec+=d*100;d=0
        elif c=='千':sec+=(d or 1)*1000;d=0
        elif c=='萬':n+=(sec+d)*10000;sec=d=0
    return n+sec+d or None
out=[]
for v in range(58,64):
    j=json.load(open(f'../song/wiki/元史_卷0{v}.json',encoding='utf8'));t=j['text'].split('==校勘記==')[0]
    for _ in range(3):t=re.sub(r'-\{([^{}]*)\}-',r'\1',t)
    t=re.sub(r'<ref[^>]*/>|<ref[\s\S]*?</ref>','',t);t=re.sub(r'\{\{YL\|([^{}|]*)(?:\|[^{}]*)?\}\}',r'\1',t);t=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',t);t=re.sub(r'\{\{\*\|([^{}]*)\}\}',r'〈\1〉',t)
    t=re.sub(r'（[^（）]*）〔([^〔〕]*)〕',r'\1',t);t=re.sub(r'〔([^〔〕]*)〕',r'\1',t)   # 校勘：误字换成改正的字
    sheng='';cur=None
    for x in t.split('\n'):
        h=re.match(r'^(==+)([^=]+)==+\s*$',x)
        if h:
            if len(h[1])==2:sheng=h[2].strip()
            if '附錄' in x or '邊氓' in x:sheng=''
            continue
        if not sheng or not x.strip():continue
        y=re.sub(r'[\s　]','',x);bare=re.sub('〈[^〉]*〉','',y)
        m=re.match(r'^([一-鿿]{1,14}?(?:路軍民總管府|路軍民府|路宣撫司|安撫司|宣慰司|軍民總管府|軍民府|總管府|路|府|州|軍|甸|司))(?=[，。]|$)',bare)
        if not x.startswith(':') and m and '行中書省' not in m[1] and not re.search('肅政廉訪|行御史臺|宣慰司|錄事司',m[1]):
            cur=dict(v=v,rev=j['rev'],sheng=sheng,name=m[1],first=y,sub=[]);out.append(cur);continue
        if cur:cur['sub'].append(y)
for o in out:
    f=re.sub('〈[^〉]*〉','',o['first']);g=lambda k,s:cn((re.search(k+'([一二三四五六七八九十百千萬]+)',s) or [0,''])[1])
    o['bare']=f;o['hu']=next((cn(h) for h in reversed(re.findall(r'(?<![千百萬之抄錢粮糧])戶([一二三四五六七八九十百千萬]+)(?=[，。])',f)) if (cn(h) or 0)>200),None);o['kou']=g('口',f);o['xian']=g('縣',(re.findall(r'領[^。]*',f) or [''])[-1])
    L=[s.lstrip(':') for s in o['sub'] if not re.match(r':*(左|右|錄事司|.*警巡院)',s)];o['seat']=o['sq']=''
    i=next((k for k,s in enumerate(L) if re.match('縣[一二三四五六七八九十]+$',s)),None);c=L[i+1] if i is not None and i+1<len(L) else L[0] if L and '縣' in (re.findall(r'領[^。]*',f) or [''])[-1] else ''
    if c:
        cs=[k for k in re.split('　|(?<=〉)(?=[一-鿿])',c)]
        q=re.match(r'([一-鿿]{1,4})[，。〈]',re.sub('^:*','',c));o['seat']=q[1] if q else '';o['sq']=re.sub('〈[^〉]*〉','',c)[:24]
    del o['sub']
DROP='河東山西道宣慰使司 淮東道宣慰使司 福建道宣慰使司都元帥府 廣東道宣慰使司都元帥府 廣西兩江道宣慰使司都元帥府 沿邊溪洞宣慰使司 敍南等處蠻夷宣撫司 鞏昌等處總帥府'.split()
out=[o for o in out if o['name'] not in DROP and o['v']!=63 or o['v']==63 and o['sheng'][:2]=='湖廣' and o['name'] not in DROP]
json.dump(out,open('yz.json','w',encoding='utf8'),ensure_ascii=False)
s=''
for o in out:
    if o['sheng']!=s:s=o['sheng'];print('\n■',o['v'],s,end=' ')
    print(f"{o['name']}({o['seat'] or '?'}{o['hu'] or ''})",end=' ')
print('\n',len(out))
