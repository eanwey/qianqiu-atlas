import json,re,os,sys;sys.path.insert(0,'../lib')
from opencc import OpenCC
s2=OpenCC('t2s');P=[l.split() for l in open('place.txt',encoding='utf8') if l.strip()];A={};no=[]
for full,t in P:
    n=full.split('@')[0];core=re.sub('(直隸州|直隸廳|府)$','',n);suf='府' if n.endswith('府') else n[-1]
    j=json.load(open(f'../song/wiki/{t}.json',encoding='utf8'));x=re.sub(r"<ref[^>]*/>|<ref[\s\S]*?</ref>|<!--[\s\S]*?-->|'''",'',re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',re.sub(r'-\{([^{}|]*)\}-',r'\1',j['text'])))
    x=re.sub(r'\{\{[^{}]*\}\}','',x);c1,c2=core,s2.convert(core);best=None
    for k,w in ((f'(?:{c1}|{c2})(?:直隶|直隸|撫民|抚民)?(?:{suf}|{s2.convert(suf)}|廳|厅)',5),(f'(?:{c1}|{c2})',1)):
        for m in re.finditer(k,x):
            s=x.rfind('\n',0,m.start())+1;a=max(s,m.start()-26);b=min(len(x),m.end()+16);q=x[a:b].split('\n')[0]
            if re.search(r'[|=*{}<>]|Category|http',q):continue
            v=w+2*bool(re.search('清|康熙|雍正|乾隆|嘉庆|嘉慶|道光|光绪|光緒|宣统|1[6-9]\d\d',q))+2*bool(re.search('设|設|置|升|改|治',q))
            if not best or v>best[0]:best=(v,q)
        if best and best[0]>=7:break
    if best and best[0]>=5:
        q=best[1];z=[i for i,c in enumerate(q) if c in '，。；（(、'];l=[i for i in z if i<24 and i<q.find(c2[0]) or i<24 and i<q.find(c1[0])];q=q[l[0]+1:] if l and len(q)-l[0]>16 else q
        A[full]=[t,q.strip(),t]
    else:no.append(full+'/'+t+('' if not best else ':'+best[1]))
json.dump(A,open('pick.json','w',encoding='utf8'),ensure_ascii=False);print(len(A),'没有',len(no),'；'.join(no))
for k,v in A.items():print(k,'|',v[0],'|',v[1])
