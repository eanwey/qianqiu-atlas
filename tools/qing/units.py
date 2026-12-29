# qz.json → 正式名单 qu.json
import json,re

D={c:i for i,c in enumerate('〇一二三四五六七八九')};D['兩']=2
def cn(s):
    n=d=0
    for c in s:
        if c in D:d=D[c]
        elif c=='十':n+=(d or 1)*10;d=0
        elif c=='百':n+=d*100;d=0
    return n+d or None
U=[];H=[];seen=set()
for o in json.load(open('qz.json',encoding='utf8')):
    if o['name']=='##':H.append(o);continue
    if (o['s'],o['name']) in seen:continue
    seen.add((o['s'],o['name']));f=o['first'];l=(re.findall(r'(?:領|轄)[^。]*縣[^。]*',f) or [''])[-1];m=re.search('縣([一二三四五六七八九十]+)',l);o['ling']=l;o['xian']=cn(m[1]) if m else None
    st=[x for x in re.split('。',f[len(o['name']):]) if re.search('明|順治|康熙|雍正|乾隆|嘉慶|道光|咸豐|同治|光緒|宣統|國初|天聰|天命',x) and 3<len(x)<75];o['past']=st[:6];U.append(o)
json.dump({'U':U,'H':H},open('qu.json','w',encoding='utf8'),ensure_ascii=False);print(len(U),'没有沿革',[u['name'] for u in U if not u['past']][:20]);print([ (h['s'],(re.findall(r'[^。]*領府[^。]*',h['first']) or ['?'])[-1][:70]) for h in H])
