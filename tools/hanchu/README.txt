汉初（前 202—前 107 年）的做法。底图是维基共享《汉高帝十二年郡国》（作者 Esiymbro，CC BY-SA 4.0）。
seg.py  照颜色和界线把图分成五十三个郡；warp.py 用四十多座城的位置把它对到底图上；
build.py 描边，写 map/realm/hanchu.js 和 parts.js 里的 hanchu（郡，和后来得到的地方）；
gen.py  各郡每年归谁（照维基百科“西汉行政区划”的年表），写 data/holds/hanchu.js；mkera.py 写 data/periods/hanchu.js。
然后跑 tools/map/gains.py S hanchu。中间文件在临时文件夹里，不在仓库；build.py 要用到 gains.js 里西汉旧的一段，那一段现在已经搬到汉初，重做时从提交 d9a0239 取。
