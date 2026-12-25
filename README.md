<h1 align="center">千秋舆图</h1>

<p align="center">
  Qianqiu Atlas：网页版中国历史地图。<br>
  每个郡国的位置和年份都能点开看出处，有争议的都列出来。
</p>

<p align="center">
  <img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-%E7%BD%91%E9%A1%B5-0e4a55" alt="平台：网页">
  <img src="https://img.shields.io/badge/%E7%8A%B6%E6%80%81-%E8%AF%95%E5%81%9A%E7%89%88-orange" alt="状态：试做版">
  <img src="https://img.shields.io/badge/%E4%BE%9D%E8%B5%96-%E6%97%A0-176a72" alt="依赖：无">
</p>

<p align="center"><a href="https://eanwey.github.io/qianqiu-atlas/"><b>打开网站</b></a></p>

<p align="center">
  <img src="docs/images/china.jpg" width="820" alt="千秋舆图：西汉十三州和一百零三个郡国">
</p>

<table align="center">
  <tr>
    <th>春秋</th>
    <th>战国</th>
  </tr>
  <tr>
    <td><img src="docs/images/chunqiu.jpg" width="400" alt="春秋二十一国的都城和疆域"></td>
    <td><img src="docs/images/zhanguo.jpg" width="400" alt="战国十六国的都城和疆域"></td>
  </tr>
  <tr>
    <th>秦</th>
    <th>楚汉</th>
  </tr>
  <tr>
    <td><img src="docs/images/qin.jpg" width="400" alt="秦的疆域和各郡"></td>
    <td><img src="docs/images/chuhan.jpg" width="400" alt="项羽和他分封的十八个王，以及各自的都城"></td>
  </tr>
  <tr>
    <th>点开一个州</th>
    <th>点开一个郡国</th>
  </tr>
  <tr>
    <td><img src="docs/images/province.jpg" width="400" alt="西汉扬州：六个郡国的治所和今天的位置"></td>
    <td><img src="docs/images/commandery.jpg" width="400" alt="东汉渔阳郡：户口、今地的两种说法和史书原文"></td>
  </tr>
  <tr>
    <th colspan="2">四种底图：素色、起伏、地形、卫星</th>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="docs/images/bases.jpg" width="800" alt="同一张西汉地图配四种底图"></td>
  </tr>
</table>

> **试做版。** 内容由 AI 整理，还没有人工核对。引文已和维基文库、维基百科的固定版本比对过，没有对过古籍扫描本。请不要当作权威资料引用。

## 功能

- **十二个时期**：
  - 夏、商：史书上先后的都城，各八座。
  - 西周：两座王都和周初分封的三十六国。
  - 春秋：二十一国，约前 580 年。
  - 战国：七雄和九个小国，约前 300 年。
  - 秦：三十六郡，加上后来增设的四郡和今人补出的十三郡，前 214 年以后。
  - 楚汉：项羽和他分封的十八个王，前 206 年。
  - 西汉：十三州，一百零三个郡国，公元 2 年。
  - 新：西汉的一百零三个郡国和王莽改的名字，公元 14 年前后。
  - 东汉：十三州，一百零五个郡国，约公元 140 年。
  - 三国：魏、蜀、吴的十六个州和治所，约公元 225 年。
  - 西晋：十九个州、一百七十二个郡国和每郡的县数、户数，公元 280 年前后。
- **时间轴**：可以拖动，也可以直接输入年份，例如“前206”“140”。每个时期只画一个年份的样子，页面会写明是哪一年。从夏到清都可以选，还没有资料的只显示今天的山川。
- **每个郡国**：治所、县数、户口、今天的位置和史书原文。秦、楚汉和更早的时期没有留下户口。
- **出处**：每条说法都附原文和链接，并标明等级（见下）。
- **争议**：一个治所有几种说法时，平时只画一个橙点，点开后能定位的都画出来；定不了的写明原因。
- **四种底图**：素色（没有地形，默认）、灰白起伏、彩色地形、卫星图。河流、湖泊和山名都是今天的。
- **简体和繁体**：默认简体，右上角可以换成繁体，下次打开会记住。繁体下，古书引文显示原书的字。
- **拼音**：时期、州、郡国、治所和诸侯王的名字上面注了汉语拼音，简体、繁体下都有。古地名的特殊读法有古注可引的，在“全部依据”里列出引文（如允吾读 qiān yá）；读法还没有查实的名字不注音。
- **疆域**：春秋、战国、秦、西汉、东汉、三国、西晋的大致范围，新朝沿用西汉的图，东汉另有和今天走向不同的黄河下游。夏、商、西周和楚汉没有可靠的疆界，所以没有画。
- **搜索**：古名、今名都可以，例如“江州”“昆明”“河南”。只搜正在看的时期。
- **图层**：疆域、山河名、今天的城市可以分别开关。
- **看大图**：左边的资料栏可以收起，也可以全屏；点一个郡国，资料栏会再打开。
- **链接**：每个时期、州和郡国有自己的网址，例如 [#qin](https://eanwey.github.io/qianqiu-atlas/#qin) 是秦，[#ba](https://eanwey.github.io/qianqiu-atlas/#ba) 是东汉巴郡。

## 打开

在线看：<https://eanwey.github.io/qianqiu-atlas/>

也可以下载到电脑上看，不用安装，也不用编译。下载仓库，双击 `index.html`：

```powershell
git clone https://github.com/eanwey/qianqiu-atlas.git
```

所有数据和图片都在仓库里，断网也能用。只有出处链接需要联网。

## 出处怎么分级

| 等级 | 意思 |
| --- | --- |
| **有载** | 单看所引的那句古书就能得出 |
| **推定** | 要多走一步或几步，每一步都写明 |
| **异说** | 有两种以上带出处的说法，都列出来，不替读者选 |

“约公元 140 年”本身也是推定：《续汉书·郡国志》只写到汉顺帝时，“永和五年”只出现在河南尹的户口数上。

## 已知的不足

- 疆域、州界和东汉黄河照一本现代图集描绘，只作示意，误差可能有十几公里。史书没有画过疆界。四周的族名也照图集，只表示大致方位。
- 拼音大多照今天辞书的通行读法，由脚本的词典给出，只有十四个特殊读法引了古注；地图上的名字牌、四周的族名和今地没有注音。
- 每个时期只有一个年份的样子，不会随着年份逐年变化。夏、商画的是整个朝代先后的都城。
- 战国的疆域照图集描，图集把前后几十年拼在一张图上，不是同一年的。
- 秦郡的治所史书没有写，主要靠今人的词条，把握比两汉低。
- 西域只画到图集的边框为止，不是到此为界。
- 只收了郡国和它们的治所，没有收下面的县，也没有画郡界。
- 新朝自己的名册没有留下来：列的是西汉的郡国和《汉书·地理志》记下的新名，不是新朝当时的一百二十五个郡；治所和疆域沿用西汉，县的新名没有收。
- 三国没有留下地理志：只收了十六个州和治所，照清初顾祖禹的《读史方舆纪要》，没有收郡；图上只有三国的国界，没有州界。
- 西晋的一百七十二个郡国里，只有六十九个画了圆点：它们排在第一的县和以前时期核对过的治所同名。其余一百零三个的今地还没有逐个查证，标“不详”。《晋书》说全国一百七十三个郡国，逐州列出来的只数到一百七十二个。
- 西汉有些郡国，原书没有写属于哪个州，照对照图集归类，页面上逐条注明。
- 三个治所查不到今天的确切位置，没有画上图：东汉的日南郡西卷、张掖属国候官，西汉的交趾郡羸𨻻。
- 圆点优先放在遗址上；查不到遗址坐标的，放在今天的市县，和古城会差几公里到几十公里。
- 手机上暂时用和电脑一样的版面，横着看比较合适。
- 除了东汉黄河下游，山川都是今天的样子。

## 文件

| 文件 | 内容 |
| --- | --- |
| `index.html`、`style.css`、`app.js` | 页面结构、样式、地图和搜索 |
| `data/` | 郡国、引文和出处。东汉每州一个文件，其余时期各一个；公用的在 `common.js`，简繁对照在 `fanti.js` |
| `basemap.js`、`terrain/` | 河流、湖泊、山名、城市和地形图；里面的 `flat/`、`plain/`、`sat/` 是素色、起伏、卫星三套 |
| `realm.js`、`realm-*.js` | 东汉和其他时期的疆域；删掉哪个，页面就不显示哪个时期的疆域 |
| `check.js` | 检查数据 |
| `tools/` | 生成底图、水系、简繁对照和拼音的脚本，用法写在各文件开头 |

## 改数据

改完 `data/` 里的文件后运行检查，需要 Node.js 18 或更新的版本：

```powershell
node check.js            # 出处是否齐全，数字是否和原文、和原书总数一致
node check.js --online   # 再联网核对：引文是否真在所注的版本里，坐标是否和维基数据一致
```

## 数据来源

| 内容 | 来源 | 许可 |
| --- | --- | --- |
| 史书原文 | [维基文库](https://zh.wikisource.org/) | 原文是公有领域，整理部分 CC BY-SA 4.0 |
| 今地考证的部分引文 | [维基百科](https://zh.wikipedia.org/) | CC BY-SA 4.0 |
| 坐标、部分山名 | [维基数据](https://www.wikidata.org/) | CC0 |
| 地形 | [Mapzen / AWS Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)（SRTM、GMTED2010 由美国地质调查局提供，ETOPO1 由 NOAA 提供） | 见链接 |
| 卫星图 | NASA Blue Marble，取自 [GIBS](https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api) | 公有领域 |
| 简繁对照 | 用 [OpenCC](https://github.com/BYVoid/OpenCC) 生成后核对 | Apache-2.0 |
| 河流 | [HydroRIVERS v1.0](https://www.hydrosheds.org/products/hydrorivers)（Lehner 和 Grill，2013） | HydroSHEDS 许可，不能当成单独的数据再分发 |
| 湖泊、山名、城市 | [Natural Earth](https://www.naturalearthdata.com/) | 公有领域 |
| 云南和四川的湖 | © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) | ODbL |
| 疆域、州界、东汉黄河、四周族名 | 照现代图集的《春秋列國圖》《戰國七雄圖》《秦代統一圖》《西漢疆域圖》《東漢疆域圖》《三國鼎立圖》《西晉統一圖》描绘 | 图集的版权属于原作者 |

## 许可

| 范围 | 许可 |
| --- | --- |
| 代码：`index.html`、`style.css`、`app.js`、`check.js`、`tools/` | [MIT](LICENSE) |
| 整理的资料和说明：`data/`、README | [CC BY-SA 4.0](LICENSE-DATA)，请署名“千秋舆图”并附本仓库链接 |
| 第三方数据：`basemap.js`、`terrain/`、`realm*.js`、`docs/images/` | 不在上面两种许可之内，见 [NOTICE.txt](NOTICE.txt) |

疆域、州界和东汉黄河（`realm*.js`）照现代图集描绘，本项目不对它授予任何许可。
