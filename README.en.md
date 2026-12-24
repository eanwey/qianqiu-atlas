<h1 align="center">Qianqiu Atlas</h1>

<p align="center">
  千秋舆图: a historical map of China for the web.<br>
  Every commandery opens to the sources for its place and date, and disputed ones show every view.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-web-0e4a55" alt="Platform: web">
  <img src="https://img.shields.io/badge/status-trial-orange" alt="Status: trial">
  <img src="https://img.shields.io/badge/dependencies-none-176a72" alt="Dependencies: none">
</p>

<p align="center"><a href="https://eanwey.github.io/qianqiu-atlas/"><b>Open the site</b></a></p>

<p align="center"><a href="README.md">简体中文</a> · <b>English</b></p>

<p align="center">
  <img src="docs/images/china.jpg" width="820" alt="Qianqiu Atlas: the provinces of Eastern Han and the twelve commanderies of Yizhou">
</p>

<table align="center">
  <tr>
    <th>One commandery</th>
    <th>Phone</th>
  </tr>
  <tr>
    <td><img src="docs/images/commandery.jpg" height="340" alt="Ba commandery: seat, population, two views of its location and the original text"></td>
    <td><img src="docs/images/phone.jpg" height="340" alt="Qianqiu Atlas on a phone"></td>
  </tr>
</table>

> **Trial version.** The content was compiled with AI and no person has checked it yet. Quotations were compared with fixed revisions of Wikisource and Wikipedia, not with scans of the old books. Please do not cite it as an authority.

The site itself is in Simplified Chinese only.

## Features

- **Yizhou in Eastern Han**: twelve commanderies around 140 CE, each with its seat, number of cities, households, population, location today and the original text.
- **Sources**: every statement comes with a quotation, a link and a grade (see below).
- **Disputes**: when a seat has several proposed locations, all that can be placed are on the map, and the rest say why not.
- **Terrain and water**: coloured relief, rivers, lakes and mountain names, all as they are today.
- **Territory**: the approximate extent of the Eastern Han provinces, and the lower Yellow River, which ran a different course.
- **Search**: by old or modern name.
- **Layers**: territory, names of rivers and mountains, and modern cities can be switched on and off.
- **Links**: each commandery has its own address; [eanwey.github.io/qianqiu-atlas/#ba](https://eanwey.github.io/qianqiu-atlas/#ba) is Ba commandery.

## Open it

Online: <https://eanwey.github.io/qianqiu-atlas/>

It also runs from your own computer, with nothing to install or build. Download the repository and double-click `index.html`:

```powershell
git clone https://github.com/eanwey/qianqiu-atlas.git
```

All data and images are in the repository, so it works offline. Only the links to sources need a connection.

## How sources are graded

| Grade | Meaning |
| --- | --- |
| **有载** (recorded) | Follows from the quoted sentence of the old book alone |
| **推定** (inferred) | Takes one or more further steps, each of them stated |
| **异说** (disputed) | Two or more sourced views; all are listed and none is chosen for the reader |

"Around 140 CE" is itself inferred: the treatise only says that it runs to the reign of Emperor Shun, and names the year once, beside one population figure.

## Known limits

- The territory, provincial borders and the Han course of the Yellow River were drawn after a modern atlas. They are schematic and may be off by more than ten kilometres. The old histories drew no borders.
- The Western Regions stop at the frame of that atlas map, not at a border.
- Only the commanderies of Yizhou and their seats are included; there are no counties and no commandery borders.
- Apart from the lower Yellow River, the land and water are those of today.

## Files

| File | Contents |
| --- | --- |
| `index.html` | The page, the map and the search |
| `data.js` | The twelve commanderies, quotations and sources |
| `basemap.js`, `terrain/` | Rivers, lakes, mountain names, cities and relief |
| `realm.js` | The Eastern Han territory, provincial borders and lower Yellow River; without it the page leaves the territory out |
| `check.js` | Checks the data |
| `tools/` | Scripts that made the relief and rivers; the steps are at the top of `tools/proj.py` |

## Changing the data

After editing `data.js`, run the checks with Node.js 18 or later:

```powershell
node check.js            # sources present, figures match the original text
node check.js --online   # also: each quotation is in the cited revision, coordinates match Wikidata
```

## Data sources

| Content | Source | Licence |
| --- | --- | --- |
| Texts of the histories | [Chinese Wikisource](https://zh.wikisource.org/) | Texts in the public domain, editing CC BY-SA 4.0 |
| Some quotations on modern locations | [Chinese Wikipedia](https://zh.wikipedia.org/) | CC BY-SA 4.0 |
| Coordinates, some mountain names | [Wikidata](https://www.wikidata.org/) | CC0 |
| Relief | [Mapzen / AWS Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) (SRTM and GMTED2010 courtesy of the U.S. Geological Survey, ETOPO1 from NOAA) | See the link |
| Rivers | [HydroRIVERS v1.0](https://www.hydrosheds.org/products/hydrorivers) (Lehner and Grill, 2013) | HydroSHEDS licence; not to be distributed as a stand-alone data set |
| Lakes, mountain names, cities | [Natural Earth](https://www.naturalearthdata.com/) | Public domain |
| Lakes in Yunnan and Sichuan | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | ODbL |
| Territory, provincial borders, Han Yellow River | Drawn after the map 《東漢疆域圖》 in a modern atlas | Copyright of the atlas remains with its authors |

## Licence

| Covers | Licence |
| --- | --- |
| Code: `index.html`, `check.js`, `tools/` | [MIT](LICENSE) |
| Compiled material and text: `data.js`, README | [CC BY-SA 4.0](LICENSE-DATA); credit "Qianqiu Atlas" with a link to this repository |
| Third-party data: `basemap.js`, `terrain/`, `realm.js`, `docs/images/` | Not covered by either licence, see [NOTICE.txt](NOTICE.txt) |

The territory, provincial borders and Han Yellow River (`realm.js`) were drawn after a modern atlas; this project grants no licence for them.
