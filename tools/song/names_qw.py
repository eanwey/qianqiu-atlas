import sys,json,re
from opencc import OpenCC
from pypinyin import lazy_pinyin
cc=OpenCC('t2s')
def ids(rows,pre):
    used=set();out=[]
    for r in rows:
        n=cc.convert(r['name']);b=n[:-1] if re.search('[郡尹]$',n) and len(n)>1 else n
        s=pre+''.join(c for c in ''.join(lazy_pinyin(b)) if c.isascii() and c.isalnum())
        i=s;k=2
        while i in used:i=s+str(k);k+=1
        used.add(i);out.append(i)
    return out
q=json.load(open('qi.json',encoding='utf8'));w=json.load(open('wei.json',encoding='utf8'))
S=set()
for r in q['out']:S|={r['name'],r['zhou'],r['note'],*r['xians']}
for r in w['out']:S|={r['name'],r['zhou'],r['note'],*[x[0] for x in r['xians']]}
for z in q['zs']+w['zs']:S|={z['name']}
json.dump({'s':{k:cc.convert(k) for k in S},'q':ids(q['out'],'qi-'),'w':ids(w['out'],'wei-')},open('sqw.json','w',encoding='utf8'),ensure_ascii=False)
print(len(S))
