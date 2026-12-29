# 从词条里自动找写今地的一句：清 … 治(在)今X → auto.json，供人看
import json,re,sys,os;sys.path.insert(0,'../lib')
from opencc import OpenCC
c=OpenCC('t2s');M=json.load(open('qm.json',encoding='utf8'));A={};no=[]
U=r'(?:自治县|自治縣|市辖区|特别行政区|[^（）()，,。、；：的在为為及与與至]{1,9}?(?:县|縣|市|区|區|旗|城))'
for u in M['U']:
    if u['c']:continue
    n=c.convert(u['name']);b=re.sub('(直隶州|直隶厅|府)$','',n);got=None
    for t in dict.fromkeys([n,b+n[-1]]):
        p=f'../song/wiki/{t}.json'
        if not os.path.exists(p):continue
        j=json.load(open(p,encoding='utf8'));x=re.sub(r"<ref[^>]*/>|<ref[\s\S]*?</ref>|<!--[\s\S]*?-->|'''",'',re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',j['text']))
        S=[]
        for s in re.split(r'[。\n；]',x):
            if re.match(r'\s*[|{]|Category',s) or '今' not in s:continue
            for m in re.finditer(r'(?:今|即)(?:日)?(?:属|屬)?([^（）()，,。、；]{2,30})',s):
                a=m[1];k=[z for z in re.findall(r'[^省市县縣区區州盟]{1,12}?(?:自治县|自治縣|县|縣|市|区|區|旗)',re.sub(r'^.*?(?:省|自治区|自治區)','',a))]
                if not k:continue
                w=3*('清' in s or '光绪' in s or '乾隆' in s or '雍正' in s)+4*bool(re.search('治所|治今|治在|府治|州治|厅治|治',s))-2*bool(re.search('唐|宋|隋|汉|元朝|辽|金',s[:20]))-3*('辖境' in s or '包括' in s)
                q=s[max(0,m.start()-26):m.end()].strip();q=re.sub(r'^[^，（(]*[，（(]','',q) if len(q)>34 else q
                S.append((w,q,k[-1].strip()))
        if S:
            S.sort(key=lambda z:-z[0])
            if not got or S[0][0]>got[0]:got=(S[0][0],t,S[0][1],S[0][2],j['rev'])
    if got and got[0]>=1:A[u['name']]=got
    else:no.append(n)
json.dump(A,open('auto.json','w',encoding='utf8'),ensure_ascii=False);print(len(A),'没有',len(no),' '.join(no))
for k,(w,t,q,p,r) in A.items():print(c.convert(k),w,'|',p,'|',q[-46:])
