// 南宋（1127–1279 年）和同时的金、西夏、大理。疆域图画的是约 1208 年；别的年份谁占着哪里，见 data/holds/nansong.js。
// 宋的府州照《宋史·地理志》（songzhou.js），金的照《金史·地理志》（jinzhou.js），西夏、大理沿用北宋那一份，所以要先载入北宋（index.html 里的 HEAVY_NEEDS）。
// 改完请运行：node check.js --online。许可：CC BY-SA 4.0，见 LICENSE-DATA。
Object.assign(SOURCES, {
  w96084739: { by: '今人', title: '维基百科“南宋”', site: WP, rev: 96084739 },
  w95890997: { by: '今人', title: '维基百科“刘齐”', site: WP, rev: 95890997 },
  w91134735: { by: '今人', title: '维基百科“金朝行政区划”', site: WP, rev: 91134735 },
});
for (const v in JIN_ZHOU.rev) SOURCES['js' + v] = { by: '元·脱脱等', title: `《金史》（维基文库点校本）卷${v}·地理志${'上中下'[v - 24]}`, site: WS, rev: JIN_ZHOU.rev[v] };
for (const r of JIN_ZHOU.rows) if (r[9] && typeof r[9][0] === 'number') SOURCES['w' + r[9][0]] ||= { by: '今人', title: `维基百科“${r[9][1]}”`, site: WP, rev: r[9][0] };

{
  const D = 'w95175730', NS = 'w96084739', LEAVE = '治所不从图上读位置，所以没有对照。', AT = 1208, END = 1279, B = ERAS.beisong.units, byId = id => B.find(u => u.id === id) || Object.values(ERAS).flatMap(e => e.units).find(u => u.id === id);
  const LIU = '僅餘兩浙東、兩浙西、江南東、江南西、淮南東、淮南西、荊湖南、荊湖北、京西南、成都府、潼川府、夔州、利州、福建、廣南東、廣南西十六路';
  // 宋的十六路：[名字，原文写法，编号，治所]
  const LU = [['两浙西路', '兩浙西路', 'zhexi', '临安府'], ['两浙东路', '兩浙東路', 'zhedong', '绍兴府'], ['江南东路', '江南東路', 'jiangdong', '建康府'], ['江南西路', '江南西路', 'jiangxi', '隆兴府'], ['淮南东路', '淮南東路', 'huaidong', '扬州'], ['淮南西路', '淮南西路', 'huaixi', '庐州'], ['荆湖北路', '荊湖北路', 'hubei', '江陵府'], ['荆湖南路', '荊湖南路', 'hunan', '潭州'], ['京西南路', '京西南路', 'jingxi', '襄阳府'], ['福建路', '福建路', 'fujian', '福州'], ['成都府路', '成都府路', 'chengdu', '成都府'], ['潼川府路', '潼川府路', 'tongchuan', '潼川府'], ['利州路', '利州路', 'lizhou', '兴元府'], ['夔州路', '夔州路', 'kuizhou', '夔州'], ['广南东路', '廣南東路', 'guangdong', '广州'], ['广南西路', '廣南西路', 'guangxi', '静江府']];
  const ZHEDONG = ['紹興府', '慶元府', '里安府', '婺州', '台州', '處州', '衢州'], OUT = ['bz-bo2', 'bz-su2', 'bz-hai', 'bz-si', 'bz-deng2', 'bz-tang', 'bz-shou'];   // 1208 年在金朝手里的
  const luOf = (r, last) => { const [, lu, names] = r, has = n => names.some(x => x[1] === n);
    if (OUT.includes(r[0])) return ''; if (lu === '兩浙路') return ZHEDONG.some(z => names.at(-1)[2] === z || names.some(x => x[2] === z) || z === '里安府' && last === '瑞安府') ? '两浙东路' : '两浙西路';
    if (has('金州')) return '利州路'; if (has('信阳军')) return '荆湖北路'; if (['阶州', '成州', '岷州', '凤州'].some(has) && lu === '秦鳳路') return '利州路'; if (lu === '夔州路' && has('南平军') && !r[14]) return '';
    return LU.find(l => l[1] === lu)?.[0] || ''; };
  // 《宋史》在利州路里另写的后来名字
  const MORE_NAMES = { 成州: [[1225, '同庆府', '同慶府', '同慶府，下。本成州，隸秦鳳路']], 岷州: [[1142, '西和州', '西和州', '']] };
  const yearsOf = open => open.map(([a, b]) => `${a <= 1127 ? '南宋初' : `${a} 年`}${b >= END ? '以后' : `到 ${b} 年`}`).join('、').replace(/^(?=\d)/, ' ');
  const SONG = SONG_ZHOU.rows.map(r => {
    const [id, , names0, v, open00, seat, seatT, xian, hu, kou, when, text, past, sq] = r, last = names0.at(-1)[1], lu = luOf(r, last); if (!lu) return null;
    const open0 = id === 'bz-lianshui' ? [[1087, 1134], [1162, 1164], [1228, 1279]] : open00;   // 《宋史》：绍兴五年废为县，三十二年复为军，绍定元年又有；中间归金的海州
    const extra = MORE_NAMES[names0[0][1]] || [], names = [...names0, ...extra.map(x => x.slice(0, 3))], open = open0 && open0.filter(o => o[1] > 1127).map(([a, b]) => [Math.max(1127, a), b]);
    if (open && !open.length) return null;
    const cur = names.filter(n => n[0] <= 1127).at(-1) || names[0], mine = [[1127, cur[1], cur[2]], ...names.filter(n => n[0] > 1127)], now = mine.filter(n => n[0] <= AT).at(-1), whole = !open || open[0][0] <= 1127 && open[0][1] >= END;
    const L = LU.find(l => l[0] === lu), src = 'ss' + v, b = byId(id), kind = /府$/.test(now[1]) ? '府' : /军$/.test(now[1]) ? '军' : /监$/.test(now[1]) ? '监' : '州', spot = b?.now || null;
    return { id: 'n' + id, zhou: '南宋', of: 'ns-' + L[2], name: now[1], trad: now[2], names: mine.length > 1 ? mine : undefined, open: whole ? undefined : open, src, text: text.join('……'), n: [null, xian, hu, kou],
      origin: `${lu}的${kind}。${mine.length > 1 ? `南宋时先后叫${mine.map(([y, n], i) => i ? `${n}（${y} 年起）` : n).join('、')}。` : ''}${whole ? '' : `设在${yearsOf(open)}，别的年份没有它。`}${when ? `户口是《宋史》记的${when === '崇宁' ? '崇宁年间（1102—1106 年）' : '元丰年间（1078—1085 年）'}的数，是北宋的，南宋的数《宋史》没有写。` : '《宋史》没有写它的户口。'}`,
      founded: past.length ? { grade: '有载', say: '名字和设废的经过，《宋史》是这样写的。', ev: past.map(q => [src, q]) } : undefined,
      seat: seat ? { name: seat, trad: seatT, ev: [[src, sq || text[0], sq ? '府州下面排在第一的县。' : '第一个县的名字写在县数后面。']] } : { name: now[1], trad: now[2], ev: [[src, text[0], '《宋史》没有列它的县。']] },
      now: spot || { grade: '不详', say: '今地还没有查证', why: '它在今天什么地方，本站还没有找到可以逐字引用的出处，所以没有画圆点。', atlas: LEAVE, spots: [] }, find: names.map(n => n[1]).join(' ') };
  }).filter(Boolean);
  const songBy = name => SONG.find(u => u.name === name || u.names?.some(n => n[1] === name)), copy = (u, name) => ({ ...u.now, why: `就是下面的${name}那一条。${u.now.why}` });
  const LUS = LU.map(([name, trad, id, seat]) => { const s = songBy(seat); return { id: 'ns-' + id, zhou: '南宋', name, trad, src: D, text: LIU, origin: '南宋分十六路，利州路有时又分成东、西两路。路是朝廷派转运使等官分管的大区，不止一个衙门；这里的治所照对照图集标的路治。', seat: { name: seat, trad: s.trad, ev: [[s.src, s.text.split('……')[0]]] }, now: copy(s, seat) }; });
  // 金：十九路
  const JLU = [['上京路', 'shangjing'], ['咸平路', 'xianping'], ['東京路', 'dongjing'], ['北京路', 'beijing'], ['西京路', 'xijing'], ['中都路', 'zhongdu'], ['南京路', 'nanjing'], ['河北東路', 'hebeidong'], ['河北西路', 'hebeixi'], ['山東東路', 'shandongdong'], ['山東西路', 'shandongxi'], ['大名府路', 'daming'], ['河東北路', 'hedongbei'], ['河東南路', 'hedongnan'], ['京兆府路', 'jingzhao'], ['鳳翔路', 'fengxiang'], ['鄜延路', 'fuyan'], ['慶原路', 'qingyuan'], ['臨洮路', 'lintao']], SIM = { 東: '东', 鳳: '凤', 慶: '庆', 臨: '临' }, sim = s => [...s].map(c => SIM[c] || c).join('');
  const JIN = JIN_ZHOU.rows.map(([id, lu, name, trad, v, hu, xian, text, past, at]) => {
    const src = 'js' + v, L = JLU.find(l => l[0] === lu), old = at && typeof at[0] === 'string' ? byId(at[0]) : null;
    const now = old ? (n => ({ ...n, grade: n.grade === '有载' ? '推定' : n.grade, why: `和本站北宋时期${at[2] === '辽' ? '辽' : '宋'}的${at[1]}是同一处，今地沿用那一条；中间有没有挪过，本站没有另外核对。`, atlas: LEAVE }))(old.now)
      : at ? { grade: '推定', say: `约在今${at[3]}一带`, why: `今地照维基百科“${at[1]}”词条（原话见出处）。圆点画在今${at[3]}的坐标上（照维基数据），不是古城的确切位置。`, atlas: LEAVE, spots: [{ place: at[3], lon: at[4], lat: at[5], wd: at[6], ev: [['w' + at[0], at[2]]] }] }
      : { grade: '不详', say: '今地还没有查证', why: '它在今天什么地方，本站还没有找到可以逐字引用的出处，所以没有画圆点。', atlas: LEAVE, spots: [] };
    return { id, zhou: '金', of: 'ns-j-' + L[1], name, trad, src, text: text.join('……'), n: [null, xian, hu, null], origin: `金朝${sim(lu)}的${/府$/.test(name) ? '府' : '州'}。${old && at[1] !== name ? `就是${at[2]}朝的${at[1]}。` : ''}户数是《金史》记的，没有写是哪一年；人口没有写。`,
      founded: past.length ? { grade: '有载', say: '沿革《金史》是这样写的。', ev: past.map(q => [src, q]) } : undefined, seat: { name, trad, ev: [[src, text[0], '《金史》先写府州，再写下面的县。']] }, now, find: at && old ? at[1] : '' };
  });
  const JLUS = JLU.map(([lu, id]) => { const s = JIN.find(u => u.of === 'ns-j-' + id && u.name.endsWith('府')); return { id: 'ns-j-' + id, zhou: '金', name: sim(lu), trad: lu, src: 'w91134735', text: '金朝行政区域实行路、府（州）、县三级管理，路为一级行政区，共19个', origin: '金朝分十九路，下面是府、州，再下面是县。圆点画在这一路的首府。', seat: { ...s.seat }, now: copy(s, s.name) }; });
  // 西夏、大理：和北宋时期同一份
  const west = B.filter(u => (u.zhou === '西夏' || u.zhou === '大理') && u.name !== '会州').map(u => ({ ...u, id: 'n' + u.id, of: u.of && 'n' + u.of, open: undefined, shut: undefined }));
  const J = 'wJinchao', du = (id, name, trad, cap, src, text, origin, now, find, ev) => ({ id: 'ns-du-' + id, zhou: '都城', name, trad, cap, open: cap, src, text, origin, seat: { name, trad, ev: ev || [[src, text]] }, now, find }), jin = n => JIN.find(u => u.name === n), wd = id => west.find(u => u.id === id), see = (u, n) => ({ ...u.now, why: `就是${n}那一条。${u.now.why}` });
  const DU = [
    du('yingtian', '应天府', '應天府', [[1127, 1127]], NS, '赵构在南京应天府（又稱歸德軍，金称之为归德府，今河南商丘）正式即位', '北宋的南京。1127 年五月宋高宗在这里即位，十月南下扬州。', see(jin('归德府'), '归德府'), '河南商丘市 南京 归德府'),
    du('yangzhou', '扬州', '揚州', [[1127, 1129]], 'ss88', '二年，髙宗駐蹕', '宋高宗 1127 年冬到 1129 年二月住在这里，金军打来才渡江南逃。', see(songBy('扬州'), '扬州'), '江苏扬州市 行在', [['ss88', '二年，髙宗駐蹕', '建炎二年，1128 年。']]),
    du('linan', '临安', '臨安', [[1129, 1276]], NS, '時期1-京城1 = 建康府（1129年－1138年）临安府（1138年－1276年）', '南宋的都城，就是今天的杭州。宋高宗 1129 年升杭州为临安府，以后在越州、建康、平江之间来回，1138 年定都临安，对外仍叫“行在”，就是临时住的地方。1276 年元军进城，宋恭帝投降。', see(songBy('临安府'), '临安府'), '浙江杭州市 行在 临安府', [[NS, '日后定作朝廷「行在」，并进而充当临时首都'], ['ss88', '臨安府，大都督府，本杭州，餘杭郡']]),
    du('huining', '会宁府', '會寧府', [[1127, 1153]], J, '時期1-京城1 = 上京會寧府', '金朝起初的都城，叫上京。1153 年海陵王迁都燕京。', see(jin('会宁府'), '会宁府'), '黑龙江哈尔滨市阿城区 上京'),
    du('zhongdu', '中都', '中都', [[1153, 1214]], J, '時期1-京城2 = 中都大興府……時期1-京城2年份 = 1153–1214年', '就是燕京，今天的北京。1153 年海陵王迁都到这里，1214 年金宣宗迁往开封，第二年被蒙古军攻下。', see(jin('大兴府'), '大兴府'), '北京市 燕京 大兴府', [[J, '時期1-京城2 = 中都大興府……時期1-京城2年份 = 1153–1214年'], ['jsj5', '四月丙午，詔遷都燕京']]),
    du('bianjing', '开封', '開封', [[1132, 1137], [1214, 1233]], J, '時期1-京城3 = 南京開封府……時期1-京城3年份 = 1214–1233年', '北宋的旧都。1132 到 1137 年是刘豫齐国的都城；1214 年金宣宗从中都迁来，叫南京，1233 年守将献城投降蒙古。', see(jin('开封府'), '开封府'), '河南开封市 南京 汴京', [[J, '時期1-京城3 = 南京開封府……時期1-京城3年份 = 1214–1233年'], ['w95890997', '汴京（今河南省开封市）（1132年—1138年）']]),
    du('daming', '大名', '大名', [[1130, 1132]], 'jsj3', '九月戊申，立劉豫爲大齊皇帝，世修子禮，都大名府', '刘豫齐国的第一座都城，1132 年迁到开封。', see(jin('大名府'), '大名府'), '河北大名县 刘齐 伪齐'),
    du('caizhou', '蔡州', '蔡州', [[1233, 1234]], J, '時期1-京城4 = 蔡州……時期1-京城4年份 = 1233–1234年', '金哀宗 1233 年六月逃到这里，第二年正月城被宋蒙联军攻破，金亡。', see(jin('蔡州'), '蔡州'), '河南汝南县'),
    du('xingqing', '兴庆府', '興慶府', [[1127, 1227]], 'wXixia', '時期1-京城1 = 興慶府（後改中興府，今寧夏銀川興慶區）', '西夏的都城，后来改叫中兴府。1227 年西夏投降蒙古。', see(wd('nxx-xing'), '兴州'), '宁夏银川市 中兴府'),
    du('dali', '羊苴咩城', '羊苴咩城', [[1127, 1253]], 'w95577599', '大理建都於羊苴咩城', '大理国的都城。1253 年底被忽必烈攻下。', see(wd('ndl-dalifu'), '大理府'), '云南大理市 阳苴咩城'),
  ];
  const ABOUT = {
    南宋: { kings: ['南宋'], rows: [
      ['起止', '1127 年北宋亡，宋徽宗的儿子赵构在应天府即位，延续宋朝；1276 年元军进临安，1279 年最后一支宋军在崖山覆灭。时间轴把 1271 年以后算作元。', '推定', [[NS, '南宋（1127年6月12日－1279年3月19日）是宋朝的其中一个時期'], [NS, '直至1279年亡于元朝，共152年']]],
      ['都城', '临安府，今浙江杭州。朝廷始终叫它“行在”，意思是皇帝临时住的地方，名义上的京城仍是开封。', '推定', [[NS, '临安取临时偏安之意，日后定作朝廷「行在」，并进而充当临时首都，然而始终视汴京为正统首都']]],
      ['四边', '1142 年以后和金朝大体以淮河到大散关一线为界。', '推定', [[NS, '绍兴和议后，大部分時間与金朝东沿淮水（今淮河），西以大散关为界']]],
    ] },
    金: { kings: ['金朝'], rows: [
      ['起止', '女真人的国家，1115 年完颜阿骨打建国，1125 年灭辽，1127 年灭北宋；1234 年被蒙古和南宋联合攻灭。', '推定', [[J, '開始年份 = 1115年'], [J, '結束年份 = 1234年'], [J, '於天會三年（1125年）灭辽'], [J, '於天會五年（1127年）灭北宋']]],
      ['都城', '先在上京会宁府，1153 年迁中都（今北京），1214 年迁南京（今开封），最后到蔡州。', '推定', [[J, '時期1-京城1 = 上京會寧府'], [J, '時期1-京城2年份 = 1153–1214年'], [J, '時期1-京城4 = 蔡州……時期1-京城4年份 = 1233–1234年']]],
      ['怎么组织', '分十九路，下面是府、州，再下面是县。', '推定', [['js24', '襲遼制，建五京，置十四總管府，是為十九路']]],
    ] },
    西夏: { kings: ['西夏'], rows: [['起止', '党项人的国家，1038 年李元昊称帝。北宋亡后和金朝为邻，1205 年以后蒙古多次来攻，1227 年投降，西夏亡。', '推定', [['wXixia', '時期1-事件2 = 夏王李元昊稱帝。……時期1-事件2年份 = 1038年11月10日'], ['wXixia', '時期1-事件5 = 李睍开城投降后遇害，西夏滅亡。……時期1-事件5年份 = 1227年']]], ['都城', '兴庆府，今宁夏银川。', '推定', [['wXixia', '時期1-京城1 = 興慶府（後改中興府，今寧夏銀川興慶區）']]]] },
    大理: { kings: ['后大理'], rows: [['起止', '937 年段思平建国；1253 年底被忽必烈率领的蒙古军攻灭，段氏仍被任命为总管，管着这一带。', '推定', [['w95577599', '后晋天福二年（937年），通海節度使段思平联合滇东三十七部推翻大義寧，改國號「大理」'], ['w95577599', '1253年，蒙古帝國的忽必烈奉蒙哥大汗之命滅大理，原王室段氏被任為世襲大理總管']]], ['都城', '羊苴咩城，今云南大理。', '推定', [['w95577599', '大理建都於羊苴咩城']]]] },
  };
  const n = z => [...LUS, ...JLUS, ...west].filter(u => u.zhou === z && !u.of).length;
  addEra('nansong', {
    name: '南宋', at: AT, when: '约 1208 年', intro: '南宋十六路、金十九路和西夏、大理，图画的是约 1208 年', late: true,
    top: '南宋', tint: true, chief: ['南宋'], unit: '路', sub: '府、州、军、监', city: '县', flat: true,
    rank: { words: { 2: '路的治所', 3: '府、州、军、监（放大才画）' } },
    atlas: atlasOf('《南宋金夏疆域圖》', '第 61—62 页'),
    around: [['吐蕃', 91, 31.5], ['高丽', 127.4, 37.6], ['高昌回鹘', 87.5, 43.4], ['蒙古', 107, 45.4, 1206], ['大越', 105.2, 20.6], ['流求', 121, 23.7]],
    shared: {
      year: { grade: '推定', say: '对照图集没有写这张图是哪一年的，图上宋金以淮河、大散关为界，又标着 1206 年北伐的地点，本站按嘉定和议（1208 年）前后算。别的年份，图上按年份一块一块换：1130 到 1137 年的刘齐，1139 年金朝归还又夺回河南、陕西，1214 年以后蒙古一步步灭金，1236 年以后攻四川。', ev: [[NS, '绍兴和议后，大部分時間与金朝东沿淮水（今淮河），西以大散关为界'], ['w96084739', '1130年秋，金專注進攻關中，金國又立劉豫為帝，國號齊']] },
      edge: { grade: '推定', say: '疆域先照图集描，再用史书检验：每个府州的圆点应当落在当年所属那一国的颜色里。《金史·地理志》写了金的四至，西边包括会州、积石州，南边以淮河中流为界；图集描出来兰州、会州、积石州落在金以外的，改归金；西和州改归宋；泗州在淮河北岸，也改归金；金的上京以北图集没有画，照维基共享的《南宋疆域图（简）》描到黑龙江下游。1206 年以后的蒙古画的是辽朝漠北那一片。补画的边是照府州的位置推的，不是界线。', ev: [['js24', '出臨洮府，會州、積石之外，與生羌地相錯'], ['js24', '取淮之中流為界，而與宋為表裏'], ['ss88', '紹興五年，廢爲縣']] },
      lu: { grade: '推定', say: '各路的颜色是照府州的位置推的大概范围，不是界线。宋的十六路照今人的整理，府州照《宋史·地理志》；金的十九路和府州照《金史·地理志》。', ev: [[D, LIU], ['js24', '是為十九路']] },
      names: { grade: '推定', say: '宋的府州名字跟着年份换，《宋史》用的是南宋末年的名字。金的府州只照《金史》写的，没有逐个排年份；《金史》在上京路、东京路列的蒲与路、合懒路、恤品路等只管部族，没有府州，这里没有收。', ev: [['ss88', '臨安府，大都督府，本杭州，餘杭郡'], ['js24', '合懶路，置總管府']] },
      hu: { grade: '推定', say: '宋的户口是《宋史》记的北宋的数，南宋各州的数《宋史》没有写；金的户数《金史》没有写年份。', ev: [['ss88', '紹興三十二年，戸一十一萬八百九十七']] },
      capital: { grade: '推定', say: '方框标的是这一年各国的都城，跟着年份走。蒙古的都城和林在今蒙古国，在图的范围以外，没有画。', ev: [[J, '時期1-京城3 = 南京開封府……時期1-京城3年份 = 1214–1233年'], [NS, '日后定作朝廷「行在」']] },
    },
    groups: [{ name: '都城', id: 'ns-du', count: DU.length, du: true }, { name: '南宋', id: 'ns-song', count: n('南宋'), ...ABOUT.南宋 }, { name: '金', id: 'ns-jin', count: n('金'), ...ABOUT.金 }, { name: '西夏', id: 'ns-xia', count: n('西夏'), ...ABOUT.西夏 }, { name: '大理', id: 'ns-dl', count: n('大理'), ...ABOUT.大理 }],
    units: [...DU, ...LUS, ...JLUS, ...west.filter(u => !u.of), ...SONG, ...JIN, ...west.filter(u => u.of)],
    ofNote: '圆点放大以后才画。名字和数目是这一年的；别的年份有的、这一年没有的，拖时间轴看。',
  });
  (ERAS.nansong.notes ||= []).push({ names: ['西南夷'], rows: ERAS.beisong.notes.find(x => x.names.includes('西南夷')).rows });
}
