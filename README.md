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
  <img src="docs/images/china.jpg" width="820" alt="千秋舆图：东汉十三州和一百零五个郡国">
</p>

<table align="center">
  <tr>
    <th>点开一个州</th>
    <th>点开一个郡国</th>
  </tr>
  <tr>
    <td><img src="docs/images/province.jpg" width="400" alt="扬州：六个郡国的治所和今天的位置"></td>
    <td><img src="docs/images/commandery.jpg" width="400" alt="渔阳郡：户口、今地的两种说法和史书原文"></td>
  </tr>
</table>

> **试做版。** 内容由 AI 整理，还没有人工核对。引文已和维基文库、维基百科的固定版本比对过，没有对过古籍扫描本。请不要当作权威资料引用。

## 功能

- **东汉十三州**：一百零五个郡国，约公元 140 年，每个都有治所、城数、户口、今天的位置和史书原文。每州的郡国数和城数，都和原书自己写的总数一致。
- **出处**：每条说法都附原文和链接，并标明等级（见下）。
- **争议**：一个治所有几种说法时，平时只画一个橙点，点开后能定位的都画出来；定不了的写明原因。
- **地形和水系**：彩色地形、河流、湖泊和山名，都是今天的。
- **疆域**：东汉各州的大致范围，以及和今天走向不同的黄河下游。
- **搜索**：古名、今名都可以，例如“江州”“昆明”“河南”。
- **时间轴**：秦到清的朝代已经排好，现在只有东汉有资料，点别的朝代会说明还没有。
- **图层**：疆域、山河名、今天的城市可以分别开关。
- **看大图**：左边的资料栏可以收起，也可以全屏；点一个郡国，资料栏会再打开。
- **链接**：每个州和郡国有自己的网址，例如 [eanwey.github.io/qianqiu-atlas/#ba](https://eanwey.github.io/qianqiu-atlas/#ba) 是巴郡。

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

- 疆域、州界和东汉黄河照一本现代图集描绘，只作示意，误差可能有十几公里。史书没有画过疆界。
- 西域只画到图集的边框为止，不是到此为界。
- 只收了郡国和它们的治所，没有收下面的县，也没有画郡界。
- 两个治所查不到今天的确切位置，没有画上图：日南郡西卷、张掖属国候官。
- 圆点优先放在遗址上；查不到遗址坐标的，放在今天的市县，和古城会差几公里到几十公里。
- 页面先照电脑屏幕做，手机上能看，但没有细调。
- 除了东汉黄河下游，山川都是今天的样子。

## 文件

| 文件 | 内容 |
| --- | --- |
| `index.html`、`style.css`、`app.js` | 页面结构、样式、地图和搜索 |
| `data/` | 郡国、引文和出处，每州一个文件；公用的在 `common.js` |
| `basemap.js`、`terrain/` | 河流、湖泊、山名、城市和地形图 |
| `realm.js` | 东汉疆域、州界和黄河下游；删掉它，页面会自动不显示疆域 |
| `check.js` | 检查数据 |
| `tools/` | 生成地形和水系的脚本，步骤写在 `tools/proj.py` 开头 |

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
| 河流 | [HydroRIVERS v1.0](https://www.hydrosheds.org/products/hydrorivers)（Lehner 和 Grill，2013） | HydroSHEDS 许可，不能当成单独的数据再分发 |
| 湖泊、山名、城市 | [Natural Earth](https://www.naturalearthdata.com/) | 公有领域 |
| 云南和四川的湖 | © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) | ODbL |
| 疆域、州界、东汉黄河 | 照现代图集《東漢疆域圖》描绘 | 图集的版权属于原作者 |

## 许可

| 范围 | 许可 |
| --- | --- |
| 代码：`index.html`、`style.css`、`app.js`、`check.js`、`tools/` | [MIT](LICENSE) |
| 整理的资料和说明：`data/`、README | [CC BY-SA 4.0](LICENSE-DATA)，请署名“千秋舆图”并附本仓库链接 |
| 第三方数据：`basemap.js`、`terrain/`、`realm.js`、`docs/images/` | 不在上面两种许可之内，见 [NOTICE.txt](NOTICE.txt) |

疆域、州界和东汉黄河（`realm.js`）照现代图集描绘，本项目不对它授予任何许可。
