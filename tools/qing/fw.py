# 重定向过的词条：先问维基百科现在叫什么，再取坐标
import json,urllib.request,urllib.parse
N=json.load(open('need.json',encoding='utf8'));out={}
def get(h,p):return json.load(urllib.request.urlopen(urllib.request.Request(f'https://{h}/w/api.php?'+urllib.parse.urlencode(p),headers={'User-Agent':'atlas-check/0.1'}),timeout=30))
j=get('zh.wikipedia.org',dict(action='query',format='json',formatversion=2,titles='|'.join(N[:50]),redirects=1,converttitles=1,prop='pageprops'));to={}
for r in j['query'].get('converted',[])+j['query'].get('normalized',[])+j['query'].get('redirects',[]):to[r['from']]=r['to']
q={p['title']:p.get('pageprops',{}).get('wikibase_item') for p in j['query']['pages']};ids={}
for n in N[:50]:
    t=n
    for _ in range(4):t=to.get(t,t)
    if q.get(t):ids[q[t]]=n
if ids:
    e=get('www.wikidata.org',dict(action='wbgetentities',format='json',ids='|'.join(ids),props='claims'))['entities']
    for k,x in e.items():
        try:v=x['claims']['P625'][0]['mainsnak']['datavalue']['value'];out[ids[k]]=[round(v['longitude'],5),round(v['latitude'],5),k]
        except Exception:pass
json.dump(out,open('wd2.json','w',encoding='utf8'),ensure_ascii=False)
