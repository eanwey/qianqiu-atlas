// 南北朝（420–589 年）。南方宋、齐、梁、陈四代相接，北方北魏后来分成东魏、西魏，又换成北齐、北周，所以有四张疆域图：471、488、约 540、约 575 年（snaps）。
// 各国的起止年、京城，都照维基百科各国词条开头的表格；先后的都城在 data/shared/moves.js。改完请运行：node check.js --online
// 许可：CC BY-SA 4.0，见 LICENSE-DATA。
Object.assign(SOURCES, {
  w96059388: { by: '今人', title: '维基百科“南北朝”', site: WP, rev: 96059388 },
  w96116832: { by: '今人', title: '维基百科“刘宋”', site: WP, rev: 96116832 },
  w96116866: { by: '今人', title: '维基百科“南齐”', site: WP, rev: 96116866 },
  w96116900: { by: '今人', title: '维基百科“南梁”', site: WP, rev: 96116900 },
  w96118833: { by: '今人', title: '维基百科“南陳”', site: WP, rev: 96118833 },
  w96123184: { by: '今人', title: '维基百科“北魏”', site: WP, rev: 96123184 },
  w95053196: { by: '今人', title: '维基百科“东魏”', site: WP, rev: 95053196 },
  w94972139: { by: '今人', title: '维基百科“西魏”', site: WP, rev: 94972139 },
  w94575604: { by: '今人', title: '维基百科“北齐”', site: WP, rev: 94575604 },
  w95066199: { by: '今人', title: '维基百科“北周”', site: WP, rev: 95066199 },
  w94971984: { by: '今人', title: '维基百科“西梁”', site: WP, rev: 94971984 },
  w86785986: { by: '今人', title: '维基百科“平城遗址”', site: WP, rev: 86785986 },
  w96242503: { by: '今人', title: '维基百科“北齐”（较新的一版）', site: WP, rev: 96242503 },
  w93819042: { by: '今人', title: '维基百科“侯景之乱”', site: WP, rev: 93819042 },
  w83739955: { by: '今人', title: '维基百科“六镇之乱”', site: WP, rev: 83739955 },
  w96124813: { by: '今人', title: '维基百科“河阴之变”', site: WP, rev: 96124813 },
  w96139739: { by: '今人', title: '维基百科“北周滅北齊之戰”', site: WP, rev: 96139739 },
});

{
  const ON = '图集标了这座城。', also = '这里沿用那一条的今地和依据。';
  // 一国一条：编号、哪一组、名字、原文写法、所据词条、表里的几行、说明、都城（简、繁、引文）、今地、搜索用的词
  const guo = (id, zhou, name, trad, src, text, origin, seat, seatTrad, ev, now, find) => ({ id: 'nb-' + id, zhou, name, trad, src, text, origin, seat: { name: seat, trad: seatTrad, ev: ev.map(q => SOURCES[q[0]] ? q : [src, ...[].concat(q)]) }, now, find });
  const plus = (now, ev) => ({ ...now, ev: [...(now.ev || []), ...ev] });
  const jiankang = () => plus(sameAs('sg-wuyang', `建康就是三国时吴国的建业，313 年改的名；${also}`, ON), [['w96108414', '282年（太康三年）改建业为建邺，313年（建兴元年）又改建康']]);
  const changan = () => sameAs('jingzhao', `东汉京兆尹的治所也是长安，${also}`, ON);
  const ye = () => plus(sameAs('wei', `东汉魏郡的治所邺县就是这座城，${also}`, ON), [['w92992880', '东魏建立，迁都于此'], ['w92992880', '为东魏、北齐都城']]);

  // 刘宋的郡（songjun.js，照《宋书·州郡志》）：都记在“宋”下面，按州分开列；471 年那张图放大了才画
  for (const [v, n] of [[35, '一'], [36, '二'], [37, '三'], [38, '四']]) SOURCES['song' + v] = { by: '梁·沈约', title: `《宋書》（维基文库点校本）卷${v}·州郡${n}`, site: WS, rev: SONG_JUN.revs[v] };
  // 名字和第一个县都和西晋对得上、但人看过以后不借的：这几处是侨置的，地方不在原处
  const DROP = { 'so-dunqiu': '《宋书》在这一郡下只写“別見”，它在侨置的冀州名下。', 'so-guangping': '《宋书》在这一郡下只写“別見”，它在侨置于襄阳的雍州名下。', 'so-longxi': '《宋书》说秦州是寄治的，不在陇右原处。' };
  // 借来的位置落在图集所画 471 年北魏的范围里的（在无头浏览器里逐个查的）
  const OUTSIDE = { 北魏: 'so-pengcheng so-xiapi so-dongguan so-taishan so-dongping so-qiao so-liang so-ruyin so-chenliu2 so-qi so-lean so-donglai so-zhangguang qi-qi qi-nanyang qi-xinye qi-congyang', 西魏: 'wei-yiyang wei-beixiang wei-yiyang4 wei-yiyang5 wei-jinmen2', 梁: 'wei-yitang wei-suyu wei-anyuan wei-xiapi wei-wuyuan wei-linqing wei-dongpengcheng wei-langxie2 wei-wuling wei-dongxincai wei-yiyang3 wei-yiyang6 wei-songan wei-ruyin2 wei-guyang wei-wucheng5 wei-chengyang2 wei-huainan2 wei-beichen3 wei-xuyi wei-huaiyin wei-songan2 wei-lu3 wei-guangcheng wei-guangcheng2 wei-jianning wei-qichang wei-guangcheng3 wei-anman wei-guangchang wei-xijinshou wei-xinba wei-songxi wei-baozhong wei-ankang wei-hanzhong wei-ankang2 wei-weiming' };
  // 圆点落在图上另一国颜色里的，写明为什么
  const across = id => { const k = Object.keys(OUTSIDE).find(k => OUTSIDE[k].split(' ').includes(id)); return !k ? '' : id.startsWith('so-') ? '这一处在图集画的 471 年已经在北魏的范围里：志记的是 464 年前后，淮北后来丢了。' : `图上这一处画在${k}的颜色里：志和图说的不是同一年，边境上的地方几次换手。`; };
  // 查词条得来的今地：qiweijun.js 里的一组 → 今地那一栏
  const wikiAt = (a, why, id) => { SOURCES['w' + a[0]] ??= { by: '今人', title: `维基百科“${a[1]}”`, site: WP, rev: a[0] };
    return { grade: '推定', say: `约在今${a[3]}一带`, why: `${why}今人的词条写了它在今天什么地方（原话见出处）；那句话说的不一定正好是这一年。圆点画在今${a[3]}的坐标上，不是古城的确切位置。${across(id)}`, atlas: '治所不从图上读位置，所以没有对照。', spots: [{ place: a[3], lon: a[4], lat: a[5], wd: a[6], ev: [['w' + a[0], a[2]]] }] }; };
  const bare = s => s.replace(/[郡国县尹]$/, ''), key = s => ({ 建邺: '建康' })[bare(s)] || bare(s);
  const songJun = SONG_JUN.rows.map(([id, zhou, name0, trad0, title, v, seat, seatTrad, xian, hu, kou, text, seatQ]) => {
    const end = title === '尹' ? '尹' : name0.endsWith('郡') ? '' : '郡', src = 'song' + v, first = seat ? `《宋书》这一郡排在第一的县是${seat}，这里把它当作治所。` : '《宋书》这一郡下面没有列县。';
    const B = seat && !DROP[id] ? ERAS.xijin.units.find(u => bare(u.name) === bare(name0) && key(u.seat.name) === key(seat)) : null, spot = B?.now.spots.find(s => s.lon);
    return {
      id, zhou: '南朝', of: 'nb-song', sub: zhou, name: name0 + end, trad: trad0 + end, src, text, n: [null, xian, hu, kou],
      origin: `《宋书·州郡志》列在${zhou}名下的郡。${title === '太守' || title === '尹' ? '' : `志里它的长官叫“${title}”，是封给王侯的郡。`}${hu === null ? '志里没有写它的户口。' : '县数和户口是志里记的，大约是大明八年（464 年）的数。'}${/僑|寄治/.test(text) ? '志里说它是侨置的：为北方南迁的人设的郡，名字是北方的，地方在南方。' : ''}`,
      seat: { name: seat || '不详', trad: seatTrad || '不詳', ev: [seat ? [src, seatQ, '郡下面排在第一的县。'] : [src, text.split('……')[0], '这一郡下面没有列县。']] },
      now: spot ? { grade: '推定', say: B.now.spots.length === 1 ? B.now.say : `约在今${spot.place}一带`,
        why: `${first}西晋${B.name}排在第一的县也是它${key(B.seat.name) === bare(B.seat.name) ? '' : `（西晋叫${B.seat.name}）`}，本站把两朝的当作同一处，位置用西晋那一条。从西晋到刘宋有没有迁过，本站没有查到。${across(id)}`,
        atlas: '治所不从图上读位置，所以没有对照。', spots: [{ ...spot, note: `位置用西晋${B.name}那一条。` }] }
        : SONG_AT[id] ? wikiAt(SONG_AT[id], first, id) : { grade: '不详', say: '今地还没有查到', why: `${first}它在今天什么地方，本站还没有找到可以逐字引用的出处，所以没有画圆点。${DROP[id] || ''}`, atlas: '治所不从图上读位置，所以没有对照。', spots: [] },
    };
  });
  // 南齐的郡（《南齐书·州郡志》）：挂在“齐”下面
  for (const [v, n] of [[14, '上'], [15, '下']]) SOURCES['qi' + v] = { by: '梁·萧子显', title: `《南齊書》（维基文库点校本）卷${v}·州郡${n}`, site: WS, rev: QI_JUN.revs[v] };
  const ERAS_NAME = id => Object.values(ERAS).find(e => e.units.some(u => u.id === id)).name;
  const NONE = { grade: '不详', say: '今地还没有查到', atlas: '治所不从图上读位置，所以没有对照。', spots: [] };
  const borrow = (id, why) => { const u = [...songJun, ...Object.values(ERAS).flatMap(e => e.units)].find(u => u.id === id); return { ...u.now, why, atlas: '治所不从图上读位置，所以没有对照。', grade: u.now.spots.length > 1 ? '异说' : '推定' }; };
  const qiJun = QI_JUN.rows.map(([id, zhou, name, trad, v, seat, seatTrad, xian, note, line, at]) => {
    const src = 'qi' + v, first = seat ? `《南齐书》这一郡排在第一的县是${seat}，这里把它当作治所。` : '《南齐书》这一郡下面没有列县。';
    return {
      id, zhou: '南朝', of: 'nb-qi', sub: zhou, subSeat: ZHOU_SEAT[`${src}|${zhou}`], name, trad, src, text: `${trad}${note ? `，${note}` : ''}${line ? `　${line}` : ''}`, n: [null, null, null, null],
      origin: `《南齐书·州郡志》列在${zhou}名下的郡。${xian ? `志里列了 ${xian} 个县；` : '志里没有列县；'}这部志没有写户口。${/皆沒虜|没虜/.test(note) ? '志里说，建武年间（494—498 年）从它往下的几个郡都丢给了北魏。' : ''}${/寄治|僑/.test(note) ? '志里说它是寄治或侨置的：地方不在原处。' : ''}${/無實土/.test(note) ? '志里说从它往下的几个郡没有实际的地方，只有名字。' : ''}`,
      seat: { name: seat || '不详', trad: seatTrad || '不詳', ev: [[src, seat ? `${trad}${note ? `，${note}` : ''}　${line.split(/[　 ]+/)[0]}` : trad, seat ? '郡下面排在第一的县。' : '这一郡下面没有列县。']] },
      now: typeof at === 'string' ? borrow(at, `${first}刘宋同名的郡排在第一的县也是它，位置沿用那一条。${across(id)}`) : at ? wikiAt(at, first, id) : { ...NONE, why: `${first}它在今天什么地方，本站还没有找到可以逐字引用的出处，所以没有画圆点。` },
    };
  });
  // 东魏、西魏的郡（《魏书·地形志》）：上、中两卷记东魏管的州，下卷记西边丢掉的州
  for (const v of ['上', '中', '下']) SOURCES['wei' + v] = { by: '北齐·魏收', title: `《魏書》（维基文库点校本）卷106${v}·地形志`, site: WS, rev: WEI_JUN.revs[v] };
  const weiJun = WEI_JUN.rows.map(([id, zhou, name, trad, v, seat, seatTrad, zi, xian, hu, kou, note, xq, hq, seatNote, at]) => {
    const src = 'wei' + v, west = v === '下', first = !seat ? '《魏书》这一郡下面没有列县。' : zi ? `《魏书》在${seat}县下写明是“郡治”。` : `《魏书》这一郡排在第一的县是${seat}，这里把它当作治所。`;
    return {
      id, zhou: '北朝', of: west ? 'nb-xiwei' : 'nb-dongwei', sub: zhou, subSeat: ZHOU_SEAT[`${src}|${zhou}`], name, trad, src, text: [trad + (note ? `，${note}` : ''), xq, hq].filter(Boolean).join('……'), nText: [xq, hq].filter(Boolean).join('……') || undefined, n: [null, xian, hu, kou],
      origin: `《魏书·地形志》列在${zhou}名下的郡。${west ? '这一卷记的是西边的州，那时已经归西魏，志用的是永熙年间（532—534 年）的簿册。' : '志记的大致是东魏武定年间（543—550 年）的情形。'}${xian ? '' : '志里没有写它有几个县。'}${hu ? '' : '志里没有写它的户口。'}${/寄治/.test(note) ? '志里说它是寄治的：地方不在原处。' : ''}`,
      seat: { name: seat || '不详', trad: seatTrad || '不詳', ev: [[src, seat ? seatTrad + (seatNote ? `，${seatNote}` : '') : trad, seat ? zi ? '志里写明郡治。' : '郡下面排在第一的县。' : '这一郡下面没有列县。']] },
      now: typeof at === 'string' ? borrow(at, `${first}志里说它就是汉朝、晋朝的那个县，本站${ERAS_NAME(at)}正有同名的治所，按同一座城算。${across(id)}`) : at ? wikiAt(at, first, id) : { ...NONE, why: `${first}它在今天什么地方，本站还没有找到可以逐字引用的出处，所以没有画圆点。` },
    };
  });
  const located = l => l.filter(u => u.now.spots.length).length, zhouCount = l => new Set(l.map(u => u.sub)).size;
  addEra('nanbeichao', {
    name: '南北朝', at: 471, when: '471 年', intro: '南朝宋齐梁陈和北朝魏齐周，420—589 年，四张图',
    top: '南北朝', caps: true, unit: '国', seat: '都城', flat: true, sub: '郡',
    // 四张图各画哪一年；拖动时间轴，用年份最近的一张
    snaps: [
      { at: 471, when: '471 年', say: '宋和北魏' },
      { at: 488, when: '488 年', say: '齐和北魏' },
      { at: 540, when: '约 540 年', say: '梁和东魏、西魏' },
      { at: 575, when: '约 575 年', say: '陈和北齐、北周，还有江陵的后梁' },
    ],
    atlas: atlasOf('《南北朝圖（一）宋魏》《南北朝圖（二）齊魏》《南北朝圖（三）梁與東西魏》《南北朝圖（四）陳、齊與周》四张', '第 35—42 页'),
    around: [['高句丽', 127.3, 41.3], ['百济', 127, 36.6], ['新罗', 129, 36], ['吐谷浑', 99.2, 35.6], ['林邑', 108.3, 13.6]],
    shared: {
      snaps: {
        grade: '推定',
        say: '这一百七十年里，南方换了宋、齐、梁、陈四个朝代，北方的北魏后来分成东魏和西魏，又换成北齐和北周，一张图画不下。对照图集有四张图：471 年、488 年、约 540 年、约 575 年。拖动时间轴，地图会换成年份最近的那一张，时间轴上面那行字写明是哪一年的图。图不是每年一张，两张图中间的变化画不出来；这一年已经亡了、或者还没有建立的国，它的地方涂接手的那一国的颜色，出处没有写归了谁的画灰斜线。',
        ev: [['w96116832', '開始年份 = 420年'], ['w96116866', '開始年份 = 479年'], ['w96116900', '開始年份 = 502年'], ['w96118833', '開始年份 = 557年'], ['w96123184', '時期1-事件6 = 分裂為東魏與西魏']],
      },
      years: {
        grade: '推定',
        say: '前两张图，图集在图名下面写了年份：471 年和 488 年。后两张没有写，年份是本站照图上画的内容定的。第三张图上梁、东魏、西魏都在，东魏和西魏并存是 535 到 550 年，取约 540 年。第四张图上陈、北齐、北周都在，陈已经占了淮南：陈在 573 年北伐，两年后收复淮南，北齐 577 年亡，取约 575 年。',
        ev: [['w94972139', '開始年份 = 535年'], ['w95053196', '結束年份 = 550年'], ['w96059388', '於573年派吳明徹北伐，兩年後收復淮南'], ['w94575604', '結束年份 = 577年']],
      },
      song: {
        grade: '有载',
        say: `宋的郡照《宋书·州郡志》列出，共 ${new Set(songJun.map(u => u.sub)).size} 个州、${songJun.length} 个郡，点开“宋”能看到。志自己说大致以大明八年（464 年）为准；宋明帝初年淮北的青、冀、徐、兖和豫州淮西都丢给了北魏，这些州郡志里仍然列着，471 年的图上它们已经在北魏的范围里。北方南迁的人设的侨州、侨郡，名字是北方的，地方在南方。${located(songJun)} 个郡查到今地、画了圆点，其余的写“不详”。`,
        ev: [['song35', '今志大較以大明八年為正，其後分派，隨事記列'], ['song35', '太宗初，索虜南侵，青、冀、徐、兗及豫州淮西，並皆不守，自淮以北，化成虜庭'], ['song35', '遺民南渡，並僑置牧司，非舊土也']],
      },
      jun2: {
        grade: '推定',
        say: `齐的郡照《南齐书·州郡志》：${zhouCount(qiJun)} 个州、${qiJun.length} 个郡，${located(qiJun)} 个有圆点。志没有说是哪一年的情形，里面有建武年间（494—498 年）的事，所以和 488 年的图对不齐。东魏、西魏的郡照《魏书·地形志》：东魏 ${weiJun.filter(u => u.of === 'nb-dongwei').length} 个，西魏 ${weiJun.filter(u => u.of === 'nb-xiwei').length} 个，一共 ${located(weiJun)} 个有圆点。志自己说记的是武定年间（543—550 年）；西边丢掉的州用的是永熙年间的旧簿册。边境上的州，志里归魏，图上有的画在梁的范围里。`,
        ev: [['qi15', '建武中，此以下郡皆沒虜'], ['wei上', '今錄武定之世以為志焉'], ['wei上', '其淪陷諸州戶，據永熙綰籍，無者不錄焉']],
      },
      junno: {
        grade: '推定',
        say: '北魏、梁、陈、北齐、北周没有列州郡。《魏书·地形志》记的是分裂以后的情形，不能当作 471 年、488 年的北魏；梁、陈、北齐、北周的正史没有地理志，后来的《隋书·地理志》只在各郡县的注里零散提到，拼不出一份可靠的名单。',
        ev: [['wei上', '今錄武定之世以為志焉']],
      },
      gap: {
        grade: '推定',
        say: '502 年梁代齐以后，到 534 年北魏分裂以前，图集没有图。这三十多年里，514 年以前用的是 488 年的图，南方的齐已经亡了，那片地方写作梁；515 年以后用的是约 540 年的图，北方的东魏、西魏还没有建立，那片地方写作北魏。这几年真正的边界没有画，图上还是前后两张图的样子。',
        ev: [['w96116866', '結束年份 = 502年'], ['w95053196', '開始年份 = 534年']],
      },
      seats: {
        grade: '推定',
        say: '图上的都城方框跟着年份换：北魏 494 年从平城迁到洛阳；梁在 552 到 554 年以江陵为京城，其余时候在建康。南朝四代的京城都是建康，东魏和北齐都是邺，西魏和北周都是长安，圆点落在同一处。',
        ev: [['w96123184', '時期1-京城2年份 = 398－494'], ['w96123184', '時期1-事件4 = 北魏孝文帝遷都洛陽'], ['w96116900', '時期1-京城2 = 江陵……時期1-京城2年份 = 552年－554年']],
      },
    },
    rank: { words: { 3: '郡（放大才画）' } },
    groups: [
      { name: '南朝', id: 'nb-nan', count: 4 },
      { name: '北朝', id: 'nb-bei', count: 5 },
      { name: '其他', id: 'nb-qita', count: 1 },
    ],
    units: [
      guo('song', '南朝', '宋', '宋', 'w96116832', '開始年份 = 420年……結束年份 = 479年……時期1-京城1 = 建康', '刘裕代晋建立的国家，词条叫它刘宋。词条的表格写 420 年开始、479 年结束，京城建康；刘准被迫让位给萧道成，宋亡。',
        '建康', '建康', ['時期1-京城1 = 建康', '時期1-事件1 = 劉裕篡晉，宋建立', '劉準被迫讓位予蕭道成，宋滅亡'], jiankang(), '江苏南京市 刘宋'),
      guo('qi', '南朝', '齐', '齊', 'w96116866', '開始年份 = 479年……結束年份 = 502年……時期1-京城1 = 建康', '萧道成代宋建立的国家，词条叫它南齐。词条的表格写 479 年开始、502 年结束，京城建康；萧衍代齐，齐亡。',
        '建康', '建康', ['時期1-京城1 = 建康', '劉準被迫讓位予蕭道成，齊建立', '蕭衍篡齊，齊滅亡'], jiankang(), '江苏南京市 南齐 萧齐'),
      guo('liang', '南朝', '梁', '梁', 'w96116900', '開始年份 = 502年……結束年份 = 557年……時期1-京城1 = 建康……時期1-京城2 = 江陵', '萧衍建立的国家，词条叫它南梁。词条的表格写 502 年开始、557 年结束；京城建康，552 到 554 年在江陵。陈霸先称帝，梁亡。',
        '建康', '建康', [['時期1-京城1 = 建康', '表里列了建康和江陵。'], '齊和帝蕭寶融禪讓予蕭衍，南齊滅亡，梁朝建立', '時期1-京城2年份 = 552年－554年', '陳霸先於四日後登基稱帝，陳朝建立，梁朝滅亡'], jiankang(), '江苏南京市 南梁 萧梁 江陵'),
      guo('chen', '南朝', '陈', '陳', 'w96118833', '開始年份 = 557年……結束年份 = 589年……時期1-京城1 = 建康', '陈霸先建立的国家，词条叫它南陈。词条的表格写 557 年开始、589 年结束，京城建康；后主被隋将韩擒虎俘虏，陈亡。',
        '建康', '建康', ['時期1-京城1 = 建康', '梁敬帝蕭方智將帝位禪讓給陳霸先，陳朝建立', '後主為隋將韓擒虎俘虜，陳朝滅亡'], jiankang(), '江苏南京市 南陈'),
      guo('beiwei', '北朝', '北魏', '北魏', 'w96123184', '開始年份 = 386年……結束年份 = 535年……時期1-京城2 = 平城（遗址）……時期1-京城2年份 = 398－494……時期1-京城3 = 洛陽（遗址）……時期1-京城3年份 = 494－534', '拓跋珪建立的国家，北朝的第一个朝代，图集只写一个魏字。词条的表格写 386 年开始、535 年结束；京城先在盛乐，398 到 494 年在平城，以后在洛阳。534 年分裂成东魏和西魏。',
        '平城', '平城', [['時期1-京城2 = 平城（遗址）', '表里列了几座。'], '時期1-事件1 = 拓跋珪重建代国，并改国号为魏', '是南北朝中北朝的第一個朝代', '時期1-京城1 = 盛乐', '時期1-事件6 = 分裂為東魏與西魏……時期1-事件6年份 = 534年11月8日'],
        {
          grade: '推定', say: '今山西大同市的平城遗址',
          why: '今人的词条说平城遗址在山西大同市，是北魏修的城，北魏迁都以前的帝都。圆点放在遗址。', atlas: ON,
          spots: [{ place: '平城遗址', lon: 113.30382, lat: 40.06473, wd: 'Q11060796', ev: [['w86785986', '平城遗址，位于中国山西省大同市，为北魏时期修建的城池'], ['w86785986', '是北魏迁都前的帝都']] }],
        }, '山西大同市 洛阳 盛乐 拓跋魏 元魏'),
      guo('dongwei', '北朝', '东魏', '東魏', 'w95053196', '開始年份 = 534年……結束年份 = 550年……時期1-京城1 = 鄴', '高欢立元善见为帝，就是东魏。词条的表格写 534 年开始、550 年结束，京城邺；元善见被高洋所废。',
        '邺', '鄴', ['時期1-京城1 = 鄴', '時期1-事件1 = 高歡擁立元善見為帝', '元善見為高洋所廢'], ye(), '河北临漳县 邺城'),
      guo('xiwei', '北朝', '西魏', '西魏', 'w94972139', '開始年份 = 535年……結束年份 = 557年……時期1-京城1 = 長安', '宇文泰立元宝炬为帝，就是西魏。词条的表格写 535 年开始、557 年结束，京城长安；拓跋廓被迫让位给宇文觉。',
        '长安', '長安', ['時期1-京城1 = 長安', '宇文泰擁立元宝炬為帝', '拓跋廓被迫禪位於宇文覺'], changan(), '陕西西安市'),
      guo('beiqi', '北朝', '北齐', '北齊', 'w94575604', '開始年份 = 550年……結束年份 = 577年……時期1-京城1 = 鄴城', '高洋夺了东魏的帝位，建立北齐，图集只写一个齐字。词条的表格写 550 年开始、577 年结束，京城邺城；北周统一北方，北齐亡。',
        '邺', '鄴', [['時期1-京城1 = 鄴城', '表里写作邺城。'], '高洋篡奪東魏建立北齐', '北周統一北方，北齊滅亡'], ye(), '河北临漳县 邺城 高齐'),
      guo('beizhou', '北朝', '北周', '北周', 'w95066199', '開始年份 = 557年……結束年份 = 581年……時期1-京城1 = 長安', '宇文护逼西魏恭帝让位给宇文觉，就是北周，图集只写一个周字。词条的表格写 557 年开始、581 年结束，京城长安；杨坚逼周静帝让位，建立隋朝，北周亡。',
        '长安', '長安', ['時期1-京城1 = 長安', '宇文護迫使西魏恭帝拓跋廓讓位予周公宇文覺', '楊堅迫使周靜帝宇文衍讓位予自己，建立隋朝，北周滅亡'], changan(), '陕西西安市 宇文周'),
      guo('houliang', '其他', '后梁', '後梁', 'w94971984', '開始年份 = 555年……結束年份 = 587年……時期1-京城1 = 江陵', '萧詧在西魏支持下称帝建立的小国，后人叫它西梁或后梁，图集写作后梁。词条的表格写 555 年开始、587 年结束，京城江陵；隋文帝废除了它。',
        '江陵', '江陵', ['時期1-京城1 = 江陵', '蕭詧在西魏支持下稱帝，西梁開始', '隋文帝廢除西梁', ['w96116900', '後世史稱西梁或後梁']],
        sameAs('nan', `东汉南郡的治所也是江陵，${also}`, ON), '湖北荆州市 西梁 萧詧'),
      ...songJun,
      ...qiJun,
      ...weiJun,
    ],
  });
}
