// 新（公元 9–23 年）。王莽改了大多数郡的名字，《汉书·地理志》在每郡下写“莽曰某某”。
// 新朝自己的名册没有留下来：这里列的是西汉的一百零三个郡国，写上记下来的新名；治所、今地沿用西汉那一条。
Object.assign(SOURCES, {
  w96199185: { by: '今人', title: '维基百科“新朝”', site: WP, rev: 96199185 },
  w81795329: { by: '今人', title: '维基百科“昆陽之戰”', site: WP, rev: 81795329 },
  wm99a: { by: '汉·班固', title: '《漢書》（维基文库点校本）卷99上·王莽傳上', site: WS, rev: 14154246 },
  wm99b: { by: '汉·班固', title: '《漢書》（维基文库点校本）卷99中·王莽傳中', site: WS, rev: 14154254 },
  han12: { by: '汉·班固', title: '《漢書》（维基文库点校本）卷12·平帝紀', site: WS, rev: 14153971 },
  han96b: { by: '汉·班固', title: '《漢書》（维基文库点校本）卷96下·西域傳下', site: WS, rev: 14154232 },
});

{
  // 西汉条目的编号（去掉 xh-）：新名的简体、原文的写法。没有列的 28 个，原书没有写“莽曰”
  const NEW = {
    hongnong: ['右队', '右隊'], hedong: ['兆阳', '兆陽'], henei: ['后队', '後隊'], henan: ['保忠信乡', '保忠信鄉'], yingchuan: ['左队', '左隊'],
    runan: ['汝汾', '汝汾'], pei: ['吾符', '吾符'], liang: ['陈定', '陳定'], wei: ['魏城', '魏城'], changshan: ['井关', '井關'],
    qinghe: ['平河', '平河'], zhao: ['桓亭', '桓亭'], guangping: ['富昌', '富昌'], zhongshan: ['常山', '常山'], xindu: ['新博', '新博'],
    hejian: ['朔定', '朔定'], dong: ['治亭', '治亭'], shanyang: ['巨野', '鉅野'], chengyang: ['莒陵', '莒陵'], huaiyang: ['新平', '新平'],
    dongping: ['有盐', '有鹽'], langya: ['填夷', '填夷'], donghai: ['沂平', '沂平'], linhuai: ['淮平', '淮平'], chu: ['和乐', '和樂'],
    sishui: ['水顺', '水順'], guangling: ['江平', '江平'], pingyuan: ['河平', '河平'], qiancheng: ['建信', '建信'], jinan: ['乐安', '樂安'],
    qi: ['济南', '濟南'], jiaodong: ['郁秩', '郁秩'], nanyang: ['前队', '前隊'], nan: ['南顺', '南順'], guiyang: ['南平', '南平'],
    wuling: ['建平', '建平'], lingling: ['九疑', '九疑'], changsha: ['填蛮', '塡蠻'], jiujiang: ['延平', '延平'], yuzhang: ['九江', '九江'],
    liuan: ['安风', '安風'], hanzhong: ['新成', '新成'], guanghan: ['就都', '就都'], shu: ['导江', '導江'], qianwei: ['西顺', '西順'],
    yuexi: ['集嶲', '集嶲'], yizhoujun: ['就新', '就新'], zangke: ['同亭', '同亭'], wudu: ['乐平', '樂平'], longxi: ['厌戎', '厭戎'],
    jincheng: ['西海', '西海'], tianshui: ['填戎', '填戎'], wuwei: ['张掖', '張掖'], zhangye: ['设屏', '設屏'], jiuquan: ['辅平', '輔平'],
    dunhuang: ['敦德', '敦徳'], beidi: ['威成', '威成'], xihe: ['归新', '歸新'], shuofang: ['沟搜', '溝捜'], wuyuan: ['获降', '獲降'],
    yunzhong: ['受降', '受降'], dingxiang: ['得降', '得降'], yanmen: ['填狄', '填狄'], zhuo: ['垣翰', '垣翰'], bohai: ['迎河', '迎河'],
    dai: ['厌狄', '厭狄'], shanggu: ['朔调', '朔調'], yuyang: ['通路', '通路'], youbeiping: ['北顺', '北順'], xuantu: ['下句骊', '下句驪'],
    lelang: ['乐鲜', '樂鮮'], guangyang: ['广有', '廣有'], yulin: ['郁平', '鬱平'], cangwu: ['新广', '新廣'], hepu: ['桓合', '桓合'],
  };
  // 《王莽传》另有记载的几处
  const wei = { grade: '有载', say: '《王莽传》说三辅分成了六个尉郡。', ev: [['wm99b', '分三輔為六尉郡']] };
  const MORE = {
    jingzhao: wei, zuofengyi: wei, youfufeng: wei,
    henan: { grade: '有载', say: '《王莽传》写作“保忠信卿”，和《地理志》差一个字；那里说的是河南长官的名称。', ev: [['wm99b', '更名河南大尹曰保忠信卿']] },
  };
  const han = ERAS.xihan;
  addEra('xin', {
    name: '新', at: 14, when: '公元 14 年前后', intro: '新朝，西汉 103 个郡国和王莽改的名字',
    top: '新朝', unit: '郡', city: '县', one: { name: '新', color: '#8fb86a', alt: [[24, 24, '更始', '#c98b56']] }, capital: [{ ...han.capital[0], name: '京城常安', on: [[9, 23]] }, { ...han.capital[0], name: '京城长安', on: [[24, 24]] }],
    atlas: `新朝没有单独的图，用的是西汉那一幅：${han.atlas}`,
    around: han.around,
    shared: {
      names: {
        grade: '有载', say: '郡的新名照《汉书·地理志》每郡下“莽曰某某”那一句。103 个郡国里，75 个记了新名，28 个没有记；没有记的，这里还写汉朝的名字。',
        ev: [['han28a', '王莽簒位改漢郡縣名普易之也下皆類此', '颜师古的注。'], ['wm99b', '改郡太守曰大尹']],
      },
      count: {
        grade: '推定', say: '新朝天凤元年（公元 14 年）说全国有 125 个郡，比西汉的 103 个多：三辅分成了六个，大郡也拆开了。这 125 个郡的名册没有留下来，所以这里列的还是西汉的郡国，不是新朝当时的全部。',
        ev: [['wm99b', '合百二十有五郡'], ['wm99b', '分三輔為六尉郡，河東、河內、弘農、河南、潁川、南陽為六隊郡'], ['wm99b', '大郡至分為五'], ['han28b', '訖於孝平，凡郡國一百三']],
      },
      again: {
        grade: '有载', say: '名字后来年年在改，一个郡最多改过五次，有的又改回原名。《地理志》每郡只记了一个新名，没有写是哪一年的。',
        ev: [['wm99b', '其後，歲復變更，一郡至五易名，而還復其故']],
      },
      kings: {
        grade: '有载', say: '汉朝的诸侯王先降为公，后来都交出印绶成了平民，王国不再存在。京城长安改叫常安。',
        ev: [['wm99b', '其定諸侯王之號皆稱公'], ['wm99b', '漢諸侯王為公者，悉上璽綬為民'], ['wm99b', '長安曰常安']],
      },
      state: {
        grade: '推定', say: '新朝把州改成九个，哪个郡归哪个州没有记下来。这里照西汉的十三州分组，只为方便查找，图上不画州界。',
        ev: [['wm99b', '州從禹貢為九']],
      },
      seat: {
        grade: '推定', say: '治所沿用西汉那一条的县和位置。新朝有没有迁治所，史书没有记。很多县也改了名，本站没有收县的新名，治所写的还是汉朝的县名。',
        ev: [['han28a', '王莽簒位改漢郡縣名普易之也下皆類此', '颜师古的注。'], ...han.shared.seat.ev],
      },
      realm: {
        grade: '推定', say: '疆域用的是西汉公元 2 年的图。王莽接手的是汉朝原有的土地，所以大体可以沿用；已知的出入有：公元 4 年在西边添了西海郡，图上没有；西域在公元 16 年以后断了联系；西南的句町也反叛了。',
        ev: [['han12', '置西海郡，徙天下犯禁者處之', '汉平帝元始四年。'], ['han96b', '數年莽死，崇遂沒，西域因絕'], ['wm99b', '西域自此絕', '天凤三年。'], ['wm99b', '句町、西域後卒以此皆畔']],
      },
    },
    groups: han.groups.map(g => ({ name: '原' + g.name, id: g.id.replace('xh-', 'xin-'), count: g.count })),
    units: han.units.map(u => {
      const key = u.id.slice(3), [name, trad] = NEW[key] || [], parts = u.text.split('……'), i = parts.findIndex(p => p.includes('莽曰'));
      return {
        id: 'xin-' + key, zhou: '原' + u.zhou, name: name || u.name, trad: trad || u.trad, src: u.src,
        tag: name ? `原${u.name}` : '新名没有记',
        origin: (name ? `原是西汉的${u.name}，王莽改名。` : `西汉的${u.name}。《汉书·地理志》没有记新朝改的名字。`) + (MORE[key]?.say || ''),
        founded: MORE[key],
        text: parts.slice(0, i < 0 ? 1 : i + 1).join('……'),
        seat: u.seat,
        now: sameAs(u.id, `沿用西汉${u.name}的治所。${u.now.why}`, '图集画的是西汉。' + u.now.atlas),
        find: `${u.find || ''} ${u.name}`,
      };
    }),
  });
}
