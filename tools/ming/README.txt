明朝的名单（data/periods/mingzhou.js）和疆域（map/realm/ming.js）是怎么生成的。脚本在仓库外的临时文件夹里跑过，放在这里是为了说明做法；要重跑，先放在同一个文件夹里，旁边要有元朝那一份（tools/yuan/）的底稿。

名单：parse.py 把《明史·地理志》卷40—46 拆开；units.py 挑出府和直隶州，add.py 加上单独占着地方的卫、宣慰司；match.cjs 和本站唐到元已经核对过的地方对今地；fix.json 是人看过以后改的；gen.mjs 合成文件，坐标取维基数据。
疆域：grid.py 里的外圈是用经纬度描的（长城关口、对照图集的外界），省界由 tools/map/split.py 照治所和边境的县推；那些县的坐标是大概的，只用来推界线，不显示。vec.py 描成线。wai.py 画两京十三省以外的十一块。
逐年的归属写在 data/holds/ming.js，范围由 tools/map/gains.py ming 生成。
