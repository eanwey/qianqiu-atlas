# 《清史稿·地理志》卷54—81 → 省 → 府、直隶州、直隶厅 → qz.json
import json,re,os,sys
SH={54:'直隸',55:'奉天',56:'吉林',57:'黑龍江',58:'江蘇',59:'安徽',60:'山西',61:'山東',62:'河南',63:'陝西',64:'甘肅',65:'浙江',66:'江西',67:'湖北',68:'湖南',69:'四川',70:'福建',71:'臺灣',72:'廣東',73:'廣西',74:'雲南',75:'貴州',76:'新疆'}
def text(v):
    j=json.load(open(f'../song/wiki/清史稿_卷{v}.json',encoding='utf8'));t=j['text']
    for _ in range(4):
        t=re.sub(r'-\{([^{}]*)\}-',r'\1',t);t=re.sub(r'<ref[^>]*/>|<ref[\s\S]*?</ref>|<!--[\s\S]*?-->','',t);t=re.sub(r'\{\{(?:YL|\+\+?|專|ul|僻字|!|SKchar)\|([^{}|]*)(?:\|[^{}]*)?\}\}',r'\1',t);t=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',t)
    return j['rev'],t
if __name__=='__main__':
    out=[];
    for v,s in SH.items():
        rev,t=text(v);bare=re.sub(r'[ 　主]+([一-鿿]{2,3}府)[：:]+',r'\n\1：',re.sub(r'\{\{\*\|[^{}]*\}\}','',t));head='';n=0
        for x in bare.split('\n'):
            y=re.sub(r"[\s　=']",'',x)
            if len(y)<14:continue
            m=re.match(r'^([一-鿿]{1,7}?(?:府|直隸州|直隸廳|直隸撫民廳|直隸撫彝廳))[：:（,，。]?',y)
            if not head and re.match('^'+s,y) and not (m and m[1]!=s):head=y;continue
            if m and not re.match(r'^[一-鿿]+府[東西南北]',y) and ('領' in y or '府' not in m[1] or '明' in y or '隸' in y or '年' in y):out.append(dict(v=v,rev=rev,s=s,name=m[1],first=y));n+=1
        print(v,s,n,'缺省头' if not head else '',end='；');out.append(dict(v=v,rev=rev,s=s,name='##',first=head))
    json.dump(out,open('qz.json','w',encoding='utf8'),ensure_ascii=False)
