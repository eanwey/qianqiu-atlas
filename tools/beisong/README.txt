宋、辽的府州（data/periods/songzhou.js）是怎么生成的。脚本在仓库外的临时文件夹里跑过，放在这里是为了说明做法；要重跑，先放在同一个文件夹里。
请求之间隔 7 秒，User-Agent 是 atlas-check/0.1。

1. ws.mjs      取维基文库《宋史》卷85—90、《遼史》卷37—41 的固定版本，存成 wiki/。
2. a.cjs       把《宋史·地理志》拆成 路 → 府州军监：户口、县数、第一个县、沿革的原话。
3. names.txt   人照沿革写的表：每个府州先后的名字、哪几年有。《宋史》的标题多是后来的名字。b.cjs 把它和第 2 步合起来，再和本站唐、五代、隋同名同治所县的州对今地。
4. want.txt    对不上的，先由人说出今地；pg.mjs、pg3.mjs 取词条，loc.cjs 在词条里找写明这一点的一句，列出来给人看；ov.txt 是人看过以后换掉、去掉的。
5. liao.cjs    拆《辽史·地理志》；wantl.txt、pg2.mjs、locl.cjs、ovl.txt 同上。
6. c.cjs、co.mjs  定下今地，取维基数据的坐标。
7. gen.cjs     合成 data/periods/songzhou.js。沿用唐朝今地的，把今地直接抄进来：唐的资料是点开才载入的。
核对过：查到今地的 432 处里，只有 8 处落在图上本国界线 12 公里以外，多是 1083 年以后才得到的地方。
疆域（map/realm/beisong.js）照对照图集《北宋疆域圖》描；各路的范围 tools/map/parts.py，逐年的变化 data/holds/beisong.js 和 tools/map/gains.py。

金的府州（data/periods/jinzhou.js）：jin.cjs 拆《金史·地理志》卷24—26，按人写的表（H）对上本站宋、辽的旧州；genjin.mjs 补上对不上的十几处的今地，合成文件。先要有 songzhou.js。
南宋的府州就用 songzhou.js 里的行，1127 年以后的名字也在里面；归哪一路写在 data/periods/nansong.js。疆域照《南宋金夏疆域圖》描。

fixg.py：照史书改正北宋、南宋疆域底稿里落错国的府州（2 公里一格的底稿在描图时的临时文件夹里，不在仓库）。
