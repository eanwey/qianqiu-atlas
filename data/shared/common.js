// 各州公用的资料：繁简对照、出处、全国性的说明、十三州。改完请运行：node check.js --online
// 许可：CC BY-SA 4.0，见 LICENSE-DATA。
// 引文在这里照录固定版本的用字（多为繁体），好让 check.js 核对；页面上用 SIMPLE 转成简体显示。
// 标点为本站所加；“……”表示略去原书夹注。

// 繁体字和简体字成对排列
const SIMPLE = '後后漢汉書书華华陽阳國国縣县圖图讀读輿舆紀纪東东歷历廣广為为屬属順顺萬万鄭郑爲为舊旧時时溫温風风傳传張张儀仪築筑於于髙高來来餘余離离劉刘緊紧蘭兰義义沖冲廢废開开號号雲云韋韦領领陰阴靑青敘叙發发數数與与吳吴滎荥隸隶兗兖揚扬涼凉𠉀候門门臨临黨党長长晉晋膚肤呂吕區区寧宁鎮镇無无樂乐鴈雁館馆鬱郁帶带蒼苍貴贵設设潯浔聞闻龍龙編编黃黄鉅巨間间鄲郸鄴邺見见盧卢復复獻献趙赵隴陇肅肃涇泾衛卫祿禄蠻蛮詳详達达濟济齊齐乗乘宻密膠胶劇剧壽寿萊莱馮冯懷怀慶庆𢎞弘農农陝陕遷迁興兴內内蘇苏會会廬庐㑹会隂阴紹绍陳陈鹽盐鄉乡薊蓟栁柳漁渔剛刚豐丰潤润遼辽慮虑𤣥玄莵菟驪骊鮮鲜別别潁颍碭砀歸归魯鲁綏绥鞏巩淸清錦锦遠远鳳凤寶宝臺台闕阙靈灵橋桥鄕乡畱留㝛宿鎭镇輔辅滿满當当還还陜陕據据佔占階阶烏乌岡冈關关續续罷罢戸户戶户隊队倉仓溼湿韓韩賞赏鳯凤雞鸡澤泽眞真貢贡諸诸節节淩凌營营荊荆陸陆夢梦塡填緜绵導导賓宾禮礼厭厌徳德馬马嶺岭環环壺壶爾尔渾浑溝沟捜搜獲获滄沧調调敗败谿溪訖讫舉举類类滅灭併并給给讓让眾众盡尽莊庄終终錢钱認认際际師师譚谭驤骧鶴鹤統统閩闽嘗尝贅赘賈贾壯壮塵尘恆恒維维證证過过監监項项紛纷爭争現现遺遗櫟栎誤误戲戏聽听擊击殺杀並并記记註注錯错納纳詐诈殘残貲赀將将燒烧戰战虛虚貶贬獨独問问鄒邹鬨哄繹绎蠶蚕濱滨許许葉叶澮浍惡恶宮宫孫孙飲饮圍围媯妫鐸铎鄶郐蓋盖紂纣稱称錫锡廟庙蹟迹鴻鸿緣缘畢毕應应蔣蒋堯尧灃沣鎬镐視视郟郏熒荧處处閒间載载亂乱絕绝個个兒儿聖圣峽峡樓楼羋芈囂嚣盤盘湯汤從从勝胜嚳喾穀谷絳绛辭辞謐谧奪夺';

const WS = 'https://zh.wikisource.org/w/index.php?oldid=';
const WP = 'https://zh.wikipedia.org/w/index.php?oldid=';

const SOURCES = {
  siku29: { by: '晋·司马彪志，梁·刘昭注', title: '《後漢書》（四库全书本）卷二十九·郡国志一', site: WS, rev: 14154434 },
  siku30: { by: '晋·司马彪志，梁·刘昭注', title: '《後漢書》（四库全书本）卷三十·郡国志二', site: WS, rev: 14154436 },
  siku31: { by: '晋·司马彪志，梁·刘昭注', title: '《後漢書》（四库全书本）卷三十一·郡国志三', site: WS, rev: 14154438 },
  siku32: { by: '晋·司马彪志，梁·刘昭注', title: '《後漢書》（四库全书本）卷三十二·郡国志四', site: WS, rev: 14154440 },
  siku33: { by: '晋·司马彪志，梁·刘昭注', title: '《後漢書》（四库全书本）卷三十三·郡国志五', site: WS, rev: 14154442 },
  zhi1: { by: '晋·司马彪', title: '《後漢書》卷109·郡国志一', site: WS, rev: 14157965 },
  zhi5: { by: '晋·司马彪', title: '《後漢書》卷113·郡国志五', site: WS, rev: 14157997 },
  hhs1a: { by: '南朝宋·范晔', title: '《後漢書》卷1上·光武帝紀上', site: WS, rev: 14158070 },
  hhs9: { by: '南朝宋·范晔', title: '《後漢書》卷9·孝獻帝紀', site: WS, rev: 14158299 },
  hhs76: { by: '南朝宋·范晔', title: '《後漢書》卷76·循吏列传（王景传）', site: WS, rev: 14158258 },
  hhs86: { by: '南朝宋·范晔', title: '《後漢書》卷86·南蛮西南夷列传', site: WS, rev: 14158290 },
  jijie19: { by: '清·王先谦', title: '《後漢書集解》續漢志第十九·郡国志一', site: WS, rev: 12867486 },
  jijie20: { by: '清·王先谦', title: '《後漢書集解》續漢志第二十·郡国志二', site: WS, rev: 12867487 },
  jijie21: { by: '清·王先谦', title: '《後漢書集解》續漢志第二十一·郡国志三', site: WS, rev: 12867488 },
  jijie22: { by: '清·王先谦', title: '《後漢書集解》續漢志第二十二·郡国志四', site: WS, rev: 12867489 },
  jijie23: { by: '清·王先谦', title: '《後漢書集解》續漢志第二十三·郡国志五', site: WS, rev: 12867490 },
  han28a: { by: '汉·班固，唐·颜师古注', title: '《前漢書》（四库全书本）卷二十八上·地理志', site: WS, rev: 14155091 },
  han28b: { by: '汉·班固，唐·颜师古注', title: '《前漢書》（四库全书本）卷二十八下·地理志', site: WS, rev: 14155095 },
  han19: { by: '汉·班固', title: '《漢書》（维基文库点校本）卷19·百官公卿表', site: WS, rev: 14153986 },
  sj2: { by: '汉·司马迁', title: '《史記》卷2·夏本纪', site: WS, rev: 13508752 },
  sj3: { by: '汉·司马迁', title: '《史記》卷3·殷本纪', site: WS, rev: 14097074 },
  sj4: { by: '汉·司马迁', title: '《史記》卷4·周本纪', site: WS, rev: 14097075 },
  sj5: { by: '汉·司马迁', title: '《史記》卷5·秦本纪', site: WS, rev: 14097076 },
  sj6: { by: '汉·司马迁', title: '《史記》卷6·秦始皇本纪', site: WS, rev: 14097077 },
  sj8: { by: '汉·司马迁', title: '《史記》卷8·高祖本纪', site: WS, rev: 14097042 },
  js5: { by: '唐·房玄龄等', title: '《晉書》（维基文库点校本）卷5·孝怀帝、孝愍帝纪', site: WS, rev: 14158568 },
  sj7: { by: '汉·司马迁', title: '《史記》卷7·项羽本纪', site: WS, rev: 14097046 },
  sj14: { by: '汉·司马迁', title: '《史記》卷14·十二诸侯年表', site: WS, rev: 14097078 },
  sj31: { by: '汉·司马迁', title: '《史記》卷31·吴太伯世家', site: WS, rev: 14097059 },
  sj32: { by: '汉·司马迁', title: '《史記》卷32·齐太公世家', site: WS, rev: 14097060 },
  sj33: { by: '汉·司马迁', title: '《史記》卷33·鲁周公世家', site: WS, rev: 14097061 },
  sj34: { by: '汉·司马迁', title: '《史記》卷34·燕召公世家', site: WS, rev: 14097062 },
  sj35: { by: '汉·司马迁', title: '《史記》卷35·管蔡世家', site: WS, rev: 14097063 },
  sj36: { by: '汉·司马迁', title: '《史記》卷36·陈杞世家', site: WS, rev: 13509036 },
  sj37: { by: '汉·司马迁', title: '《史記》卷37·卫康叔世家', site: WS, rev: 13509039 },
  sj38: { by: '汉·司马迁', title: '《史記》卷38·宋微子世家', site: WS, rev: 14097064 },
  sj39: { by: '汉·司马迁', title: '《史記》卷39·晋世家', site: WS, rev: 14097065 },
  sj40: { by: '汉·司马迁', title: '《史記》卷40·楚世家', site: WS, rev: 14097066 },
  sj41: { by: '汉·司马迁', title: '《史記》卷41·越王勾践世家', site: WS, rev: 14097067 },
  gy20: { by: '旧题左丘明，三国吴·韦昭注', title: '《國語》卷20·越語上', site: WS, rev: 1968461 },
  sj42: { by: '汉·司马迁', title: '《史記》卷42·郑世家', site: WS, rev: 14097068 },
  sj43: { by: '汉·司马迁', title: '《史記》卷43·赵世家', site: WS, rev: 14097069 },
  sj44: { by: '汉·司马迁', title: '《史記》卷44·魏世家', site: WS, rev: 14097081 },
  sj45: { by: '汉·司马迁', title: '《史記》卷45·韩世家', site: WS, rev: 14097080 },
  sj46: { by: '汉·司马迁', title: '《史記》卷46·田敬仲完世家', site: WS, rev: 14097070 },
  sj110: { by: '汉·司马迁', title: '《史記》卷110·匈奴列传', site: WS, rev: 14097130 },
  sj114: { by: '汉·司马迁', title: '《史記》卷114·东越列传', site: WS, rev: 13509717 },
  zuoYin: { by: '旧题左丘明', title: '《春秋左氏傳》隱公', site: WS, rev: 2675995 },
  zuoXi: { by: '旧题左丘明', title: '《春秋左氏傳》僖公', site: WS, rev: 12913623 },
  zuoWen: { by: '旧题左丘明', title: '《春秋左氏傳》文公', site: WS, rev: 8993813 },
  zuoCheng: { by: '旧题左丘明', title: '《春秋左氏傳》成公', site: WS, rev: 8764928 },
  zuoZhao: { by: '旧题左丘明', title: '《春秋左氏傳》昭公', site: WS, rev: 12657085 },
  zuoDing: { by: '旧题左丘明', title: '《春秋左氏傳》定公', site: WS, rev: 2371915 },
  zuoAi: { by: '旧题左丘明', title: '《春秋左氏傳》哀公', site: WS, rev: 7908334 },
  zuoShu14: { by: '晋·杜预注，唐·孔颖达疏', title: '《春秋左傳正義》卷十四', site: WS, rev: 7910443 },
  zhushu: { by: '战国·魏国史官，清·朱右曾、王国维辑', title: '《古本竹書紀年輯校》', site: WS, rev: 2014139 },
  mengLiang: { by: '战国·孟子', title: '《孟子》梁惠王下', site: WS, rev: 2636980 },
  sanjia2: { by: '汉·司马迁，三家注', title: '《史記三家註》卷2·夏本纪', site: WS, rev: 2533437 },
  sanjia3: { by: '汉·司马迁，三家注', title: '《史記三家註》卷3·殷本纪', site: WS, rev: 2514681 },
  sanjia4: { by: '汉·司马迁，三家注', title: '《史記三家註》卷4·周本纪', site: WS, rev: 2514682 },
  sanjia5: { by: '汉·司马迁，三家注', title: '《史記三家註》卷5·秦本纪', site: WS, rev: 2514683 },
  sanjia6: { by: '汉·司马迁，三家注', title: '《史記三家註》卷6·秦始皇本纪', site: WS, rev: 2514684 },
  sanjia7: { by: '汉·司马迁，三家注', title: '《史記三家註》卷7·项羽本纪', site: WS, rev: 2514685 },
  sanjia31: { by: '汉·司马迁，三家注', title: '《史記三家註》卷31·吴太伯世家', site: WS, rev: 2514700 },
  sanjia32: { by: '汉·司马迁，三家注', title: '《史記三家註》卷32·齐太公世家', site: WS, rev: 2514701 },
  sanjia33: { by: '汉·司马迁，三家注', title: '《史記三家註》卷33·鲁周公世家', site: WS, rev: 13569717 },
  sanjia34: { by: '汉·司马迁，三家注', title: '《史記三家註》卷34·燕召公世家', site: WS, rev: 2514703 },
  sanjia35: { by: '汉·司马迁，三家注', title: '《史記三家註》卷35·管蔡世家', site: WS, rev: 2514704 },
  sanjia36: { by: '汉·司马迁，三家注', title: '《史記三家註》卷36·陈杞世家', site: WS, rev: 2514705 },
  sanjia37: { by: '汉·司马迁，三家注', title: '《史記三家註》卷37·卫康叔世家', site: WS, rev: 2514706 },
  sanjia38: { by: '汉·司马迁，三家注', title: '《史記三家註》卷38·宋微子世家', site: WS, rev: 13569723 },
  sanjia39: { by: '汉·司马迁，三家注', title: '《史記三家註》卷39·晋世家', site: WS, rev: 2514708 },
  sanjia40: { by: '汉·司马迁，三家注', title: '《史記三家註》卷40·楚世家', site: WS, rev: 2514709 },
  sanjia41: { by: '汉·司马迁，三家注', title: '《史記三家註》卷41·越王勾践世家', site: WS, rev: 2514710 },
  sanjia42: { by: '汉·司马迁，三家注', title: '《史記三家註》卷42·郑世家', site: WS, rev: 2514711 },
  hanshu28: { by: '汉·班固', title: '《漢書》（维基文库点校本）卷28·地理志', site: WS, rev: 14154011 },
  hanshu: { by: '汉·班固', title: '《漢書》颜师古注·地理志上', site: WS, rev: 2687363 },
  hy1: { by: '晋·常璩', title: '《華陽國志》卷一', site: WS, rev: 2271910 },
  hy2: { by: '晋·常璩', title: '《華陽國志》卷二', site: WS, rev: 1490707 },
  hy3: { by: '晋·常璩', title: '《華陽國志》卷三', site: WS, rev: 2073584 },
  hy4: { by: '晋·常璩', title: '《華陽國志》卷四', site: WS, rev: 2327414 },
  yh22: { by: '唐·李吉甫', title: '《元和郡縣圖志》卷22', site: WS, rev: 1409531 },
  yh31: { by: '唐·李吉甫', title: '《元和郡縣圖志》卷31', site: WS, rev: 2605055 },
  yh32: { by: '唐·李吉甫', title: '《元和郡縣圖志》卷32', site: WS, rev: 1525985 },
  fy2: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷二', site: WS, rev: 1480786 },
  fy56: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷五十六', site: WS, rev: 8730832 },
  fy59: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷五十九', site: WS, rev: 7902260 },
  fy67: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷六十七', site: WS, rev: 2055889 },
  fy69: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷六十九', site: WS, rev: 2005159 },
  fy70: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷七十', site: WS, rev: 2005020 },
  fy71: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷七十一', site: WS, rev: 2004872 },
  fy72: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷七十二', site: WS, rev: 2004953 },
  fy74: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷七十四', site: WS, rev: 2335710 },
  fy114: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷一百十四', site: WS, rev: 2025305 },
  fy118: { by: '清·顾祖禹', title: '《讀史方輿紀要》卷一百十八', site: WS, rev: 2107771 },
  wHanzhong: { by: '今人', title: '维基百科“汉中府”', site: WP, rev: 93494349 },
  wBaxian: { by: '今人', title: '维基百科“巴县”', site: WP, rev: 95076507 },
  wJiangbei: { by: '今人', title: '维基百科“江北区（重庆市）”', site: WP, rev: 96159799 },
  wGuanghan: { by: '今人', title: '维基百科“广汉市”', site: WP, rev: 94804103 },
  wChengdu: { by: '今人', title: '维基百科“成都府”', site: WP, rev: 95661176 },
  wPengshan: { by: '今人', title: '维基百科“彭山区”', site: WP, rev: 96134859 },
  wQielan: { by: '今人', title: '维基百科“且兰”', site: WP, rev: 92826329 },
  wFuquan: { by: '今人', title: '维基百科“福泉市”', site: WP, rev: 96086025 },
  wZunyi: { by: '今人', title: '维基百科“遵义府”', site: WP, rev: 93493206 },
  wQiongdu: { by: '今人', title: '维基百科“邛都”', site: WP, rev: 81799073 },
  wJinning: { by: '今人', title: '维基百科“晋宁区”', site: WP, rev: 95864622 },
  wDianchi: { by: '今人', title: '维基百科“滇池县”', site: WP, rev: 90895640 },
  wBuwei: { by: '今人', title: '维基百科“不韦县”', site: WP, rev: 89502031 },
  wLongyang: { by: '今人', title: '维基百科“隆阳区”', site: WP, rev: 94315945 },
  wWenxian: { by: '今人', title: '维基百科“文县”', site: WP, rev: 94984490 },
  wHanjia: { by: '今人', title: '维基百科“汉嘉郡”', site: WP, rev: 93486221 },
  wXuzhou: { by: '今人', title: '维基百科“叙州府”', site: WP, rev: 93492066 },
  wXudu: { by: '今人', title: '维基百科“汉魏许都故城”', site: WP, rev: 93685867 },
  wLuoyang: { by: '今人', title: '维基百科“汉魏洛阳故城”', site: WP, rev: 94070069 },
  wDynasty: { by: '今人', title: '维基百科“中国朝代”', site: WP, rev: 95361746 },
  w95490509: { by: '今人', title: '维基百科“中華民國大陸時期”', site: WP, rev: 95490509 },   // 民国的起止年
  wNianhao: { by: '今人', title: '维基百科“中国年号列表”', site: WP, rev: 96211448 },
  wJunzhu: { by: '今人', title: '维基百科“中国君主列表”', site: WP, rev: 96081150 },
  wShiba: { by: '今人', title: '维基百科“项羽十八诸侯列表”', site: WP, rev: 85045378 },
  wZhuhou: { by: '今人', title: '维基百科“周朝诸侯国君主列表”', site: WP, rev: 94366099 },
  wGudiwang: { by: '今人', title: '维基百科“古帝王图”', site: WP, rev: 94074139 },
  wShangchao: { by: '今人', title: '维基百科“商朝”', site: WP, rev: 95883025 },
  wZhouchao: { by: '今人', title: '维基百科“周朝”', site: WP, rev: 94598318 },
  wXixia: { by: '今人', title: '维基百科“西夏”', site: WP, rev: 96126390 },
  wLiaochao: { by: '今人', title: '维基百科“辽朝”', site: WP, rev: 94906359 },
  wJinchao: { by: '今人', title: '维基百科“金朝”', site: WP, rev: 95947955 },
  wYuanchao: { by: '今人', title: '维基百科“元朝”', site: WP, rev: 95407732 },
  wQingchao: { by: '今人', title: '维基百科“清朝”', site: WP, rev: 95838747 },
  wHuanglong: { by: '今人', title: '维基百科“黄龙旗”', site: WP, rev: 95836443 },
  wChunqiu: { by: '今人', title: '维基百科“春秋时期”', site: WP, rev: 96127669 },
  wZhanguo: { by: '今人', title: '维基百科“战国时期”', site: WP, rev: 96024484 },
  wXichu: { by: '今人', title: '维基百科“西楚”', site: WP, rev: 94348939 },
  wZhuti: { by: '今人', title: '维基百科“朱提故城遗址”', site: WP, rev: 95939958 },
};

// 对照用的今人图集：只用文字说明它支持哪一说，不从图上读坐标，不收图像。
const atlasOf = (title, pages, scale = '1∶12,500,000') => `${title}${pages}，比例 ${scale}。很可能出自程光裕、徐圣谟主编《中國歷史地圖》上册（台湾，1980），文件里没有书名页，待确认。`;

// same：和前一条是同一个朝代，时间轴上合成一格；other 是时间轴说明里通到另一张图的话，和指着它时说的原因。
// 时间轴。era 是已经做好的时期，没有 era 的还没做；ev 是出处里的那一行（不写 src 就是 wDynasty），起止年要和它一致。
const PERIODS = [
  { name: '远古', from: -7000, to: -2071, era: 'yuangu', src: 'w89087959', ev: '前7000年－前5000年', open: true },   // open：引文只写了从哪年起；止于夏朝的前一年
  { name: '夏', from: -2070, to: -1600, era: 'xia', ev: '夏朝……公元前2070年……公元前1600年' },
  { name: '商', from: -1600, to: -1046, era: 'shangchao', ev: '商朝，子，華夏，公元前1600年……公元前1046年' },
  { name: '西周', from: -1046, to: -771, era: 'xizhou', ev: '西周與東周統稱為周朝，姬，華夏，公元前1046年……公元前771年' },
  { name: '春秋', from: -770, to: -476, era: 'chunqiu', src: 'wChunqiu', ev: '春秋時期，公元前770年，公元前476年' },
  { name: '战国', from: -475, to: -221, era: 'zhanguo', src: 'wZhanguo', ev: '戰國時期，前475年……前221年' },
  { name: '秦', from: -221, to: -207, era: 'qin', ev: '秦朝……公元前221年，公元前207年' },
  { name: '楚汉', from: -206, to: -202, era: 'chuhan', src: 'wXichu', ev: '西楚（前206年，前202年）為秦朝滅亡至漢朝建立之前的政權' },
  { name: '西汉', from: -202, to: -107, era: 'hanchu', src: 'wXhqh', ev: '高帝五年 || 前202年', open: true, other: ['前 106 年起换图', '前 106 年设了十三州部，从那年起换成按州分的图'] },   // 西汉有两套名册，各算一个时期
  { name: '西汉', from: -106, to: 9, era: 'xihan', src: 'w95600158', ev: '自元封五年（公元前106年）始在郡之上又設了13行部', open: true, same: true, other: ['前 107 年以前另有一图', '前 106 年才设十三州部，以前是郡和诸侯王国并行，画在另一张图上'] },
  { name: '新', from: 9, to: 23, era: 'xin', ev: '新朝，王，漢，公元9年，始建國元年，公元23年' },
  { name: '东汉', from: 25, to: 220, era: 'donghan', ev: '東漢，漢，劉，漢，公元25年，建武元年，公元220年' },
  { name: '三国', from: 220, to: 280, era: 'sanguo', ev: '三國，公元220年，公元280年' },
  { name: '西晋', from: 266, to: 316, era: 'xijin', ev: '司馬，漢，公元266年，泰始元年，公元316年' },
  { name: '东晋', from: 317, to: 420, era: 'dongjin', ev: '東晉，晉，司馬，漢，公元317年，建武元年，公元420年' },
  { name: '南北朝', from: 420, to: 589, era: 'nanbeichao', ev: '南朝，公元420年，公元589年' },
  { name: '隋', from: 581, to: 619, era: 'sui', ev: '復姓楊，漢，公元581年，開皇元年，公元619年' },
  { name: '唐', from: 618, to: 907, era: 'tang', ev: '復姓李，漢，公元618年，武德元年，公元907年' },
  { name: '五代', from: 907, to: 960, era: 'wudai', ev: '五代，公元907年，公元960年' },
  { name: '北宋', from: 960, to: 1127, era: 'beisong', ev: '趙，漢，公元960年，建隆元年，公元1127年' },
  { name: '南宋', from: 1127, to: 1279, era: 'nansong', ev: '南宋，宋，趙，漢，公元1127年，建炎元年，公元1279年' },
  { name: '元', from: 1271, to: 1368, era: 'yuan', ev: '公元1271年，至元八年……公元1368年，至正二十八年' },
  { name: '明', from: 1368, to: 1644, era: 'ming', ev: '明朝，朱，漢，公元1368年，洪武元年，公元1644年' },
  { name: '清', from: 1644, to: 1912, era: 'qing', ev: '公元1644年，順治元年……公元1912年，宣統三年' },
  { name: '民国', from: 1912, to: 1949, era: 'minguo', src: 'w95490509', ev: '1912年—1949年' },
];

// 东汉全国的几条说明
const SHARED = {
  province: {
    grade: '有载',
    say: '全国十三州，一共 105 个郡国。',
    ev: [['zhi5', '至于孝順，凡郡、國百五，縣、邑、道、侯國千一百八十']],
  },
  seat: {
    grade: '推定',
    say: '名册没有直接写郡治在哪。司马彪的凡例说，排在第一的县就是郡治，所以取每郡的第一个县。属国不是郡，照样套用是本站推的。',
    ev: [['zhi1', '凡縣名先書者，郡所治也。']],
  },
  capital: {
    grade: '推定', say: '名册里的里数都是到京城雒阳的距离。雒阳在今河南洛阳市区以东约 15 公里。光武帝建武元年（25 年）十月定都雒阳。汉献帝初平元年（190 年）二月迁都长安；兴平二年（195 年）七月动身东归，建安元年（196 年）七月回到雒阳，八月迁都许，直到 220 年。图上的红色方框跟着年份走：190 年雒阳和长安都标，196 年雒阳和许都标。许的位置取今河南许昌市建安区的汉魏许都故城，是本站推的。',
    spot: { place: '汉魏洛阳故城', lon: 112.6183, lat: 34.71948, wd: 'Q11133430' },
    ev: [['wLuoyang', '位于今中华人民共和国河南省洛阳市市区以东15公里，曾是东汉、曹魏、西晋、北魏的国都所在地'], ['hhs1a', '冬十月癸丑，車駕入洛陽，幸南宮却非殿，遂定都焉。'], ['hhs9', '丁亥，遷都長安。'], ['hhs9', '秋七月甲子，車駕東歸。'], ['hhs9', '秋七月甲子，車駕至洛陽'], ['hhs9', '庚申，遷都許。'], ['wXudu', '位于河南省许昌市中心东南18公里处的建安区古城村旁']],
  },
  river: {
    grade: '推定', say: '东汉的黄河下游和今天不同。汉明帝时王景修渠筑堤，从荥阳往东到千乘的海口入海。史书只写了起点和终点，图上的走向照对照图集描绘。',
    ev: [['hhs76', '遂發卒數十萬，遣景與王吳修渠築堤，自滎陽東至千乘海口千餘里。']],
  },
  year: {
    grade: '推定',
    say: '名册只说写到汉顺帝时（125—144 年在位）。“永和五年”（公元 140 年）只在河南尹的户口数上出现过一次，把它当成全国的年份是推定。',
    ev: [
      ['zhi5', '至于孝順，凡郡、國百五'],
      ['zhi1', '永和五年户二十万八千四百八十六'],
    ],
  },
};

// 东汉十三州。count 和 cheng 是原书每州末尾自己写的郡国数和城数，check.js 用它们核对
const PROVINCES = [
  { name: '司隶', id: 'sili', src: 'siku29', count: 7, cheng: 106, text: '右司隸校尉部，郡七，縣邑侯國百六。' },
  { name: '豫州', id: 'yuzhou', src: 'siku30', count: 6, cheng: 99, text: '右豫州刺史部，郡國六，縣邑侯國九十九。' },
  { name: '冀州', id: 'jizhou', src: 'siku30', count: 9, cheng: 100, text: '右冀州刺史部，郡國九，縣邑侯國百。' },
  { name: '兖州', id: 'yanzhou', src: 'siku31', count: 8, cheng: 80, text: '右兗州刺史部，郡國八，縣邑公侯國八十。' },
  { name: '徐州', id: 'xuzhou', src: 'siku31', count: 5, cheng: 62, text: '右徐州刺史部，郡國五，縣邑侯國六十二。' },
  { name: '青州', id: 'qingzhou', src: 'siku32', count: 6, cheng: 65, text: '右青州刺史部，郡國六，縣六十五。' },
  { name: '荆州', id: 'jingzhou', src: 'siku32', count: 7, cheng: 117, text: '右荆州刺史部，郡七，縣邑侯國百一十七。' },
  { name: '扬州', id: 'yangzhou', src: 'siku32', count: 6, cheng: 92, text: '右揚州刺史部，郡六，縣邑侯國九十二。' },
  { name: '益州', id: 'yizhou', src: 'siku33', count: 12, cheng: 118, text: '右益州刺史部，郡國十二，縣道一百一十八。' },
  { name: '凉州', id: 'liangzhou', src: 'siku33', count: 12, cheng: 98, text: '右涼州刺史部，郡國十二，縣道𠉀官九十八。' },
  { name: '并州', id: 'bingzhou', src: 'siku33', count: 9, cheng: 98, text: '右并州刺史部，郡九，縣邑侯國九十八。' },
  { name: '幽州', id: 'youzhou', src: 'siku33', count: 11, cheng: 90, text: '右幽州刺史部，郡國十一，縣邑侯國九十。' },
  { name: '交州', id: 'jiaozhou', src: 'siku33', count: 7, cheng: 56, text: '右交州刺史部，郡七，縣五十六。' },
];

// 东汉郡国。n: [到雒阳里数, 城, 户, 口]，原书没有写的是 null；dir 是在雒阳的哪个方向，不写就是西
// label: 地图上郡名放在圆点的哪一侧，不写就是右边
const UNITS = [];
const addProvince = (zhou, units) => UNITS.push(...units.map(u => ({ zhou, src: 'siku33', dir: '西', label: 'e', ...u })));

// 各个时期。东汉分州写在 data/periods/donghan/ 的十三个文件里，其余时期各一个文件，用 addEra 加进来
//   at 是地图所画的年份；groups 是名册的上一级（州）；around 是四周的族名 [名, 经度, 纬度]，照对照图集标的大致位置
const ERAS = {
  donghan: {
    name: '东汉', at: 140, when: '约公元 140 年', intro: '东汉十三州，105 个郡国，约公元 140 年',
    top: '十三州', unit: '郡国', city: '城', one: { name: '东汉', color: '#cf6a52', part: '州' }, capital: [{ name: '京城雒阳', lon: 112.6183, lat: 34.71948, on: [[25, 190], [196, 196]] }, { name: '许', lon: 114.019262, lat: 33.989372, on: [[196, 220]] }],   // 长安那几年记在京兆尹上
    atlas: atlasOf('《東漢疆域圖》', '第 21—22 页'), shared: SHARED, groups: PROVINCES, units: UNITS,
    around: [['北匈奴', 104.1, 44], ['鲜卑', 118, 45.5], ['乌桓', 118.2, 41.9], ['夫余', 124.6, 44], ['挹娄', 130.3, 44.5], ['北沃沮', 129.9, 42.5], ['高句丽', 127.8, 41.4], ['东沃沮', 127.9, 40.3], ['濊', 127.3, 39], ['小月氏', 95.8, 38.5], ['羌', 100, 35.8], ['马韩', 127.1, 35.8], ['辰韩', 128.2, 37.6], ['倭', 129.8, 33.2]],
  },
};
// n 不写就是没有留下数字
const addEra = (id, era) => { ERAS[id] = { ...era, units: era.units.map(u => ({ n: [null, null, null, null], ...u })) }; };
// 治所和别的时期是同一座城：沿用那边的今地和依据，只写自己的说明。atlas 是和本时期图集对照的结果
const sameAs = (id, why, atlas) => {
  const { grade, say, spots, ev } = Object.values(ERAS).flatMap(e => e.units).find(u => u.id === id).now;
  return { grade, say, spots, ev, why, atlas };
};
