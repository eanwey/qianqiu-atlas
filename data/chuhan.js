// 楚汉之际：前 206 年项羽分封的十八个王，加上项羽自己的西楚。改完请运行：node check.js --online
// 许可：CC BY-SA 4.0，见 LICENSE-DATA。
// early 的先写名字：四周太挤，排在后面会写不下
// king 是封王的人；seat.sure 表示都城在原文里直接写明

Object.assign(SOURCES, {
  w96154858: { by: '今人', title: '维基百科“汉中市”', site: WP, rev: 96154858 },
  w95414851: { by: '今人', title: '维基百科“废丘”', site: WP, rev: 95414851 },
  w94905816: { by: '今人', title: '维基百科“栎阳城遗址”', site: WP, rev: 94905816 },
  w83821205: { by: '今人', title: '维基百科“高奴县”', site: WP, rev: 83821205 },
  w95294426: { by: '今人', title: '维基百科“尧都区”', site: WP, rev: 95294426 },
  w96124229: { by: '今人', title: '维基百科“朝歌”', site: WP, rev: 96124229 },
  w96077779: { by: '今人', title: '维基百科“邢台市”', site: WP, rev: 96077779 },
});

addEra('chuhan', {
  name: '楚汉', at: -206, when: '前 206 年', intro: '项羽和他分封的 18 个王，前 206 年',
  top: '楚汉', unit: '王国', seat: '都城', city: '县', flat: true,
  atlas: '没有合适的图。图集的《楚漢紛爭圖》只有西半边，画的是进军路线和诸王都城，没有疆域。',
  around: [['匈奴', 108.8, 42], ['东胡', 118.5, 43.5], ['月氏', 100.9, 38.3], ['羌', 101.7, 35.3]],
  shared: {
    king: {
      grade: '有载', say: '前 206 年，项羽分封 18 个王，自己称西楚霸王。谁封在哪里、都哪座城，《史记》逐个写明；只有代、辽东、胶东三国没有写都城。',
      ev: [['sj7', '項王自立為西楚霸王，王九郡，都彭城。漢之元年四月，諸侯罷戲下，各就國']],
    },
    border: {
      grade: '不详', say: '史书只写了各王管哪些地方，没有画过界线，对照图集也没有，所以这一时期没有画疆域。',
      ev: [['sj7', '王咸陽以西'], ['sj7', '王咸陽以東至河']],
    },
    change: {
      grade: '有载', say: '分封以后马上又打起来，几个月内就有国家被吞并。地图只画刚分封时的样子。',
      ev: [['sj7', '臧荼之國，因逐韓廣之遼東，廣弗聽，荼擊殺廣無終，並王其地']],
    },
  },
  groups: [
    { name: '西楚霸王', id: 'ch-1', count: 1 },
    { name: '十八王', id: 'ch-18', count: 18 },
  ],
  units: [
    {
      id: 'ch-chu', zhou: '西楚霸王', name: '西楚', trad: '西楚', king: '项羽', src: 'sj7', origin: '自立为西楚霸王，管九个郡。', n: [null, null, null, null],
      text: '項王自立為西楚霸王，王九郡，都彭城。',
      seat: { name: '彭城', trad: '彭城', sure: true, ev: [['sj7', '都彭城', '原文直接写明。'], ['sanjia7', '彭城，徐州縣', '张守节《正义》']] },
      now: sameAs('pengcheng', '和东汉彭城国的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '江苏徐州市 项羽',
    },
    {
      id: 'ch-han', zhou: '十八王', name: '汉', trad: '漢', king: '刘邦', src: 'sj7', origin: '管巴、蜀、汉中。刘邦先进关中，本该封在关中，被改封到这里。', n: [null, null, null, null],
      text: '故立沛公為漢王，王巴、蜀、漢中，都南鄭。',
      seat: { name: '南郑', trad: '南鄭', sure: true, ev: [['sj7', '都南鄭', '原文直接写明。']] },
      now: {
        grade: '推定', say: '今陕西汉中市',
        why: '唐代的《括地志》说南郑是南梁州的治所，今人的词条说秦朝的郡治在今汉中市南郑县附近。圆点放在汉中市。',
        atlas: '图集的《楚漢紛爭圖》也标了这座都城。',
        spots: [
          { place: '汉中市', lon: 107.02598, lat: 33.07938, wd: 'Q515573', ev: [['w96154858', '郡治南郑，在今天漢中市南郑县附近'], ['sanjia7', '南梁州所理縣也', '张守节《正义》引《括地志》']] },
        ],
      },
      find: '陕西汉中市 刘邦',
    },
    {
      id: 'ch-yong', zhou: '十八王', name: '雍', trad: '雍', king: '章邯', src: 'sj7', origin: '管咸阳以西。他是投降的秦将，和塞王、翟王一起守关中，挡住刘邦。', n: [null, null, null, null],
      text: '項王乃立章邯為雍王，王咸陽以西，都廢邱。',
      seat: { name: '废丘', trad: '廢邱', sure: true, ev: [['sj7', '都廢邱', '原文直接写明。']] },
      now: {
        grade: '异说', say: '今陕西兴平市东南，还是西安市西的东马坊遗址，有两说',
        why: '古书说废丘就是汉代的槐里，在今兴平市东南；2019 年考古发现的东马坊遗址，今人的词条说就是废丘城。东马坊没有查到坐标，图上只画兴平市。',
        atlas: '图集的《楚漢紛爭圖》也标了这座都城。',
        spots: [
          { place: '兴平市', lon: 108.48158, lat: 34.29987, wd: 'Q1201091', ev: [['sanjia7', '縣名。今槐里是也', '司马贞《索隐》引孟康说'], ['sanjia7', '故城在雍州始平縣東南十里', '张守节《正义》引《括地志》'], ['jijie19', '故城今西安府興平縣東南十里', '引《一统志》']] },
          { place: '东马坊遗址', ev: [['w95414851', '在陕西省西安市西咸新区沣西新城的东马坊村發現廢丘城遺址']] },
        ],
      },
      find: '陕西兴平市 西安 东马坊 章邯',
    },
    {
      id: 'ch-sai', zhou: '十八王', name: '塞', trad: '塞', king: '司马欣', src: 'sj7', origin: '管咸阳以东到黄河。他是投降的秦将。', n: [null, null, null, null],
      text: '故立司馬欣為塞王，王咸陽以東至河，都櫟陽。',
      seat: { name: '栎阳', trad: '櫟陽', sure: true, ev: [['sj7', '都櫟陽', '原文直接写明。']] },
      now: {
        grade: '推定', say: '今陕西西安市阎良区的栎阳城遗址',
        why: '唐代的《括地志》和今人的词条都有记载。圆点放在遗址。',
        atlas: '图集的《楚漢紛爭圖》也标了这座都城。',
        spots: [
          { place: '栎阳城遗址', lon: 109.31332, lat: 34.6425, wd: 'Q11110399', ev: [['w94905816', '中国秦汉时期重要城市遗址。位于陕西省西安市阎良区'], ['sanjia7', '在雍州櫟陽東北二十五里', '张守节《正义》引《括地志》']] },
        ],
      },
      find: '陕西西安市阎良区 司马欣',
    },
    {
      id: 'ch-zhai', zhou: '十八王', name: '翟', trad: '翟', king: '董翳', src: 'sj7', origin: '管上郡。他是投降的秦将。', n: [null, null, null, null],
      text: '立董翳為翟王，王上郡，都高奴。',
      seat: { name: '高奴', trad: '高奴', sure: true, ev: [['sj7', '都高奴', '原文直接写明。']] },
      now: {
        grade: '推定', say: '今陕西延安市东北',
        why: '唐代的《括地志》说就在延州城，今人的词条说在延安市东北，说法相合。圆点放在延安市。',
        atlas: '图集的《楚漢紛爭圖》也标了这座都城。',
        spots: [
          { place: '延安市', lon: 109.48628, lat: 36.59523, wd: 'Q515388', ev: [['w83821205', '治所在今陕西省延安市东北延河北岸'], ['sanjia7', '延州州城即漢高奴縣', '张守节《正义》引《括地志》']] },
        ],
      },
      find: '陕西延安市 董翳',
    },
    {
      id: 'ch-xiwei', zhou: '十八王', name: '西魏', trad: '西魏', king: '魏豹', src: 'sj7', origin: '管河东。他原来是魏王，被改封。', n: [null, null, null, null],
      text: '徙魏王豹為西魏王，王河東，都平陽。',
      seat: { name: '平阳', trad: '平陽', sure: true, ev: [['sj7', '都平陽', '原文直接写明。']] },
      now: {
        grade: '推定', say: '今山西临汾市尧都区金殿镇',
        why: '只有今人的词条作依据。圆点放在尧都区。',
        atlas: '图集里没有画到这里的图。',
        spots: [
          { place: '临汾市尧都区', lon: 111.5143, lat: 36.08055, wd: 'Q1197388', ev: [['w95294426', '今天区内的金殿镇是古代平阳县所在地']] },
        ],
      },
      find: '山西临汾市 魏豹',
    },
    {
      id: 'ch-henan', early: 1, zhou: '十八王', name: '河南', trad: '河南', king: '申阳', src: 'sj7', origin: '他先平定河南，迎接楚军。', n: [null, null, null, null],
      text: '故立申陽為河南王，都雒陽。',
      seat: { name: '雒阳', trad: '雒陽', sure: true, ev: [['sj7', '都雒陽', '原文直接写明。']] },
      now: sameAs('henan', '和东汉河南尹的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '河南洛阳市 申阳',
    },
    {
      id: 'ch-hanguo', zhou: '十八王', name: '韩', trad: '韓', king: '韩成', src: 'sj7', origin: '他是原来的韩王，仍用旧都。', n: [null, null, null, null],
      text: '韓王成因故都，都陽翟。',
      seat: { name: '阳翟', trad: '陽翟', sure: true, ev: [['sj7', '都陽翟', '原文直接写明。']] },
      now: sameAs('yingchuan', '和东汉颍川郡的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '河南禹州市 韩成',
    },
    {
      id: 'ch-yin', zhou: '十八王', name: '殷', trad: '殷', king: '司马卬', src: 'sj7', origin: '管河内。他原是赵国的将领，平定了河内。', n: [null, null, null, null],
      text: '故立卬為殷王，王河內，都朝歌。',
      seat: { name: '朝歌', trad: '朝歌', sure: true, ev: [['sj7', '都朝歌', '原文直接写明。']] },
      now: {
        grade: '推定', say: '今河南淇县',
        why: '只有今人的词条作依据。词条也说，考古还没有在淇县境内找到朝歌确实存在的证据。圆点放在淇县。',
        atlas: '图集里没有画到这里的图。',
        spots: [
          { place: '淇县', lon: 114.19579, lat: 35.60548, wd: 'Q1152555', ev: [['w96124229', '一般认为位于河南省淇县县城内']] },
        ],
      },
      find: '河南淇县 司马卬',
    },
    {
      id: 'ch-dai', zhou: '十八王', name: '代', trad: '代', king: '赵歇', src: 'sj7', origin: '他原来是赵王，被改封。原文没有写都城，国名叫代，取代县。', n: [null, null, null, null],
      text: '徙趙王歇為代王。',
      seat: { name: '代县', trad: '代', sure: false, ev: [['sj7', '為代王', '原文没有写都城，国名叫代。']] },
      now: sameAs('qin-dai', '和秦代郡的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '河北蔚县 赵歇',
    },
    {
      id: 'ch-changshan', zhou: '十八王', name: '常山', trad: '常山', king: '张耳', src: 'sj7', origin: '管赵国的地方。他原是赵国的相，跟着入关。', n: [null, null, null, null],
      text: '故立耳為常山王，王趙地，都襄國。',
      seat: { name: '襄国', trad: '襄國', sure: true, ev: [['sj7', '都襄國', '原文直接写明。']] },
      now: {
        grade: '推定', say: '今河北邢台市',
        why: '唐代的《括地志》说就在邢州城，和今人的词条相合。',
        atlas: '图集里没有画到这里的图。',
        spots: [
          { place: '邢台市', lon: 114.47531, lat: 37.06594, wd: 'Q58576', ev: [['w96077779', '项羽立张耳为常山王，理信都，更名襄国'], ['sanjia7', '邢州城本漢襄國縣', '张守节《正义》引《括地志》']] },
        ],
      },
      find: '河北邢台市 张耳',
    },
    {
      id: 'ch-jiujiang', zhou: '十八王', name: '九江', trad: '九江', king: '英布', src: 'sj7', origin: '他是项羽手下的大将，也叫黥布。', n: [null, null, null, null],
      text: '故立布為九江王，都六。',
      seat: { name: '六县', trad: '六', sure: true, ev: [['sj7', '都六', '原文直接写明。'], ['sanjia7', '故六城在壽州安豐縣南百三十二里', '张守节《正义》引《括地志》']] },
      now: sameAs('xh-liuan', '和西汉六安国的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '安徽六安市 英布',
    },
    {
      id: 'ch-hengshan', zhou: '十八王', name: '衡山', trad: '衡山', king: '吴芮', src: 'sj7', origin: '他带百越人帮助诸侯，跟着入关。', n: [null, null, null, null],
      text: '故立芮為衡山王，都邾。',
      seat: { name: '邾县', trad: '邾', sure: true, ev: [['sj7', '都邾', '原文直接写明。'], ['sanjia7', '故邾城在黃州黃岡縣東南二十里', '张守节《正义》引《括地志》']] },
      now: sameAs('qin-hengshanS', '和秦衡山郡的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '湖北黄冈市 吴芮',
    },
    {
      id: 'ch-linjiang', zhou: '十八王', name: '临江', trad: '臨江', king: '共敖', src: 'sj7', origin: '他攻打南郡，功劳多。', n: [null, null, null, null],
      text: '因立敖為臨江王，都江陵。',
      seat: { name: '江陵', trad: '江陵', sure: true, ev: [['sj7', '都江陵', '原文直接写明。']] },
      now: sameAs('nan', '和东汉南郡的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '湖北荆州市 共敖',
    },
    {
      id: 'ch-liaodong', zhou: '十八王', name: '辽东', trad: '遼東', king: '韩广', src: 'sj7', origin: '他原来是燕王，被改封。原文没有写都城，南朝宋的裴骃引徐广说，都无终。', n: [null, null, null, null],
      text: '徙燕王韓廣為遼東王。',
      seat: { name: '无终', trad: '無終', sure: false, ev: [['sanjia7', '都無終', '裴骃《集解》引徐广说']] },
      now: sameAs('qin-youbeiping', '和秦右北平郡的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '天津蓟州区 韩广',
    },
    {
      id: 'ch-yan', zhou: '十八王', name: '燕', trad: '燕', king: '臧荼', src: 'sj7', origin: '他原是燕国的将领，救赵后跟着入关。', n: [null, null, null, null],
      text: '故立荼為燕王，都薊。',
      seat: { name: '蓟县', trad: '薊', sure: true, ev: [['sj7', '都薊', '原文直接写明。']] },
      now: sameAs('guangyang', '和东汉广阳郡的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '北京市 臧荼',
    },
    {
      id: 'ch-jiaodong', zhou: '十八王', name: '胶东', trad: '膠東', king: '田市', src: 'sj7', origin: '他原来是齐王，被改封。原文没有写都城，裴骃引徐广说，都即墨。', n: [null, null, null, null],
      text: '徙齊王田市為膠東王。',
      seat: { name: '即墨', trad: '即墨', sure: false, ev: [['sanjia7', '都即墨', '裴骃《集解》引徐广说']] },
      now: sameAs('xh-jiaodong', '和西汉胶东国的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '山东平度市 田市',
    },
    {
      id: 'ch-qi', zhou: '十八王', name: '齐', trad: '齊', king: '田都', src: 'sj7', origin: '他原是齐国的将领，救赵后跟着入关。唐代的司马贞认为“臨菑”是“臨濟”的误写。', n: [null, null, null, null],
      text: '故立都為齊王，都臨菑。',
      seat: { name: '临淄', trad: '臨菑', sure: true, ev: [['sj7', '都臨菑', '原文直接写明。'], ['sanjia7', '此言「臨菑」，誤', '司马贞《索隐》']] },
      now: sameAs('qi', '和东汉齐国的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '山东淄博市临淄区 田都',
    },
    {
      id: 'ch-jibei', early: 1, zhou: '十八王', name: '济北', trad: '濟北', king: '田安', src: 'sj7', origin: '他带兵投降项羽。', n: [null, null, null, null],
      text: '故立安為濟北王，都博陽。',
      seat: { name: '博阳', trad: '博陽', sure: true, ev: [['sj7', '都博陽', '原文直接写明。'], ['sanjia7', '在濟北', '张守节《正义》']] },
      now: sameAs('qin-taishan', '和秦泰山郡的治所是同一座城，今地的依据也相同。', '图集里没有画到这里的图。'),
      find: '山东泰安市 田安',
    },
  ],
});
