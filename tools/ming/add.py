# 有实土的卫、宣慰司：正文里顶头的段落
import json,re
from parse import cn
W={'bz':(40,'萬全都指揮使司 大寧衛 全寧衛 會州衛 開平衛'),'ld':(41,'定遼中衛 海州衛 蓋州衛 復州衛 金州衛 廣寧衛 義州衛 廣寧中屯衛 廣寧前屯衛 寧遠衛 瀋陽中衛 鐵嶺衛 三萬衛'),'sx':(41,'大同左衛 陽和衛 天成衛 平虜衛 東勝衛'),'sn':(42,'洮州衛 岷州衛 寧夏衛 寧夏後衛 寧夏中衛 甘州左衛 肅州衛 山丹衛 永昌衛 涼州衛 鎮番衛 莊浪衛 西寧衛 沙州衛'),'sc':(43,'酉陽宣慰司 石砫宣慰司 建昌衛軍民指揮使司 寧番衛軍民指揮使司 越巂衛軍民指揮使司 鹽井衛軍民指揮使司 會川衛軍民指揮使司'),'hg':(44,'永順軍民宣慰使司 保靖州軍民宣慰使司'),'yn':(46,'車裏軍民宣慰使司 緬甸軍民宣慰使司 木邦軍民宣慰使司 八百大甸軍民宣慰使司 孟養軍民宣慰使司 老撾軍民宣慰使司 南甸宣撫司 十崖宣撫司 隴川宣撫司'),'gz':(46,'畢節衛')}
M=json.load(open('mz.json',encoding='utf8'));miss=[]
M['U']=[u for u in M['U'] if u['name'] not in('遼東都指揮使司','山西行都指揮使司')]
for s,(v,ns) in W.items():
    j=json.load(open(f'../song/wiki/明史_卷{v}.json',encoding='utf8'));t=re.sub(r'\{\{YL\|([^{}|]*)[^{}]*\}\}',r'\1',j['text']);t=re.sub(r'-\{([^{}]*)\}-',r'\1',t);L=[re.sub(r'[\s　]','',x) for x in t.split('\n')]
    for n in ns.split():
        h=[x for x in L if x.startswith(n) and len(x)>len(n)+3]
        if n=='開平衛':h=[x for x in h if '元上都路' in x]
        if not h:miss.append(n);continue
        M['U'].append(dict(v=v,rev=j['rev'],sheng='',name=n,first=h[0],kind='衛',s=s,ling='',xian=None,hq='',hu=None,kou=None,hy='',seat='',sq=''))
print('缺',miss);json.dump(M,open('mz.json','w',encoding='utf8'),ensure_ascii=False)
