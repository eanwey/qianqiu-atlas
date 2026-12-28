元朝的名单（data/periods/yuanzhou.js）和疆域（map/realm/yuan.js）是怎么生成的。脚本在仓库外的临时文件夹里跑过，放在这里是为了说明做法；要重跑，先放在同一个文件夹里。

名单：parse.py 把《元史·地理志》卷58—63 拆成 路、直隶府州、安抚司（户口、县数、第一个县、沿革的原话）；match.cjs 和本站唐到南宋同名同治所的州对今地；
fix.json 是人看过以后改的：用哪一条旧州、哪个词条的哪一句、哪些查不到；gen.mjs 合成文件，坐标取维基数据。
疆域：warp.py 把维基共享 Fazoffic 的图反投到底图上；grid.py 把图集描出来的省界和它拼成 2 公里一格的底稿；dots.py 查每个圆点落在哪一省；
fixg.py 照《元史》改正落错省的地方；vec.py 把底稿描成线；wai.py 描畏兀儿地。
逐年的归属写在 data/holds/yuan.js，范围由 tools/map/gains.py yuan 生成：每一省只用自己的路府州来分。
