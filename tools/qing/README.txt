清朝的名单（data/periods/qingzhou.js）和疆域（map/realm/qing.js）是怎么生成的。脚本在仓库外的临时文件夹里跑过，放在这里是为了说明做法；要重跑，先放在同一个文件夹里，旁边要有元朝、明朝那两份（tools/yuan/、tools/ming/）的底稿。

名单：parse.py、units.py 把《清史稿·地理志》卷54—76 拆成府、直隶州、直隶厅；match.cjs 和本站唐到明已经核对过的地方对今地；auto.py、pick.py 从维基百科词条里找写明今地的一句，place.txt 是人写的今地；gen.mjs 合成文件，坐标取维基数据。黑龙江“附志”的十二个厅只是拟设，没有收。
疆域：grid.py 里的外界和藩部的界用经纬度描，十八省和东三省由 tools/map/split.py 照治所和边境的县推；那些县的坐标是大概的，只用来推界线，不显示。vec.py 描成线。wai.py 圈出逐年要单独换主人的各块。
逐年的归属写在 data/holds/qing.js，范围由 tools/map/gains.py qing 生成。
