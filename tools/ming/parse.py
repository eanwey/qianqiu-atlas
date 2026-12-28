# 《明史·地理志》七卷 → 府、直隶州、军民府、有实土的卫 → mz.json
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
out=[];heads=[]
if __name__!="__main__":raise_=1
for v in (range(40,47) if __name__=="__main__" else []):
    j=json.load(open(f'../song/wiki/明史_卷{v}.json',encoding='utf8'));t=j['text'].split('校勘')[0]
    for _ in range(3):t=re.sub(r'-\{([^{}]*)\}-',r'\1',t)
    t=re.sub(r'<ref[^>]*/>|<ref[\s\S]*?</ref>|<!--[\s\S]*?-->','',t);t=re.sub(r'\{\{YL\|([^{}|]*)(?:\|[^{}]*)?\}\}',r'\1',t);t=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',t);t=re.sub(r'\{\{\*\|([^{}]*)\}\}',r'\1',t)
    sheng='';cur=None
    for x in t.split('\n'):
        h=re.match(r'^(==+)([^=]+)==+\s*$',x);y=re.sub(r'[\s　]','',x)
        if h:
            if len(h[1])==2:sheng=h[2].strip();cur=dict(v=v,rev=j['rev'],sheng=sheng,name='##',p=[]);heads.append(cur)
            else:cur=dict(v=v,rev=j['rev'],sheng=sheng,name=h[2].strip(),p=[]);out.append(cur)
            continue
        if cur and y:cur['p'].append(y)
if __name__=="__main__":json.dump({'heads':heads,'units':out},open('mraw.json','w',encoding='utf8'),ensure_ascii=False)

for o in []:
    f=o['p'][0] if o['p'] else '';l=re.findall(r'領[^。]*',f);hk=re.findall(r'戶[一二三四五六七八九十百千萬]+[^，。]*，口[一二三四五六七八九十百千萬]+',f)
    print(o['v'],o['name'],'|',f[len(o['name']):][:46],'|',l[-1:],hk[-1:],'|',(o['p'][1] if len(o['p'])>1 else '')[:14])
