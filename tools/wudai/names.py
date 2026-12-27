import sys,json,re
from opencc import OpenCC
from pypinyin import lazy_pinyin
cc=OpenCC('t2s');rows=json.load(open('wd5.json',encoding='utf8'))['rows'];n={};ids=[];used=set()
for r in rows:
    c=re.sub(r'\{.*','',r[0]);s=cc.convert(c);s={'甯':'宁','㴩':'淄','衞':'卫','乾':'乾'}.get(s,s);n[c]=s
    b=''.join(x for x in ''.join(lazy_pinyin(s)) if x.isascii() and x.isalnum());i=b;k=2
    while i in used:i=b+str(k);k+=1
    used.add(i);ids.append(i)
json.dump(n,open('s5.json','w',encoding='utf8'),ensure_ascii=False);json.dump(ids,open('id5.json','w'));print(' '.join(n.values()))
